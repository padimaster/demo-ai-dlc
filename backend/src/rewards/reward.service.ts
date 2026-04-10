import { eq, and, sql } from "drizzle-orm";
import { db } from "../db/connection.js";
import { rewardTiers, contributions } from "../db/schema.js";
import type { PostgresJsTransaction } from "drizzle-orm/postgres-js";

type Tx = PostgresJsTransaction<any, any>;

interface RewardTierInput {
  tierLevel: string;
  description: string;
  minAmountCents: number;
  stock: number;
}

const TIER_ORDER: Record<string, number> = {
  bronze: 1,
  silver: 2,
  gold: 3,
};

export const RewardService = {
  validateTiers(tiers: RewardTierInput[]): void {
    if (tiers.length > 3) {
      throw new Error("Maximum 3 reward tiers allowed");
    }

    const levels = new Set<string>();
    for (const tier of tiers) {
      if (!["bronze", "silver", "gold"].includes(tier.tierLevel)) {
        throw new Error(`Invalid tier level: ${tier.tierLevel}`);
      }
      if (levels.has(tier.tierLevel)) {
        throw new Error("Duplicate tier levels not allowed");
      }
      levels.add(tier.tierLevel);

      if (!tier.description || tier.description.length > 500) {
        throw new Error("Reward description is required (1-500 characters)");
      }
      if (tier.minAmountCents <= 0) {
        throw new Error("Minimum amount must be greater than $0");
      }
      if (tier.stock < 1) {
        throw new Error("Stock must be at least 1");
      }
    }

    const sorted = [...tiers].sort(
      (a, b) => TIER_ORDER[a.tierLevel] - TIER_ORDER[b.tierLevel]
    );
    for (let i = 1; i < sorted.length; i++) {
      if (sorted[i].minAmountCents <= sorted[i - 1].minAmountCents) {
        throw new Error(
          "Reward tiers must be ordered: Bronze < Silver < Gold"
        );
      }
    }
  },

  async decrementStock(rewardTierId: number, tx?: Tx): Promise<void> {
    const executor = tx ?? db;
    const result = await executor
      .update(rewardTiers)
      .set({ stock: sql`${rewardTiers.stock} - 1` })
      .where(
        and(eq(rewardTiers.id, rewardTierId), sql`${rewardTiers.stock} > 0`)
      )
      .returning({ stock: rewardTiers.stock });

    if (result.length === 0) {
      throw new Error("This reward is out of stock");
    }
  },

  async restoreStock(rewardTierId: number, tx?: Tx): Promise<void> {
    const executor = tx ?? db;
    await executor
      .update(rewardTiers)
      .set({ stock: sql`${rewardTiers.stock} + 1` })
      .where(eq(rewardTiers.id, rewardTierId));
  },

  async restoreAllStock(campaignId: number, tx?: Tx): Promise<void> {
    const executor = tx ?? db;
    const refundedContributions = await executor
      .select({ rewardTierId: contributions.rewardTierId })
      .from(contributions)
      .where(
        and(
          eq(contributions.campaignId, campaignId),
          eq(contributions.status, "refunded"),
          sql`${contributions.rewardTierId} IS NOT NULL`
        )
      );

    for (const c of refundedContributions) {
      if (c.rewardTierId) {
        await this.restoreStock(c.rewardTierId, tx);
      }
    }
  },
};
