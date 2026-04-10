import { eq, and, sql, desc, asc, inArray, lt } from "drizzle-orm";
import { db } from "../db/connection.js";
import { campaigns, rewardTiers, contributions } from "../db/schema.js";
import { RewardService } from "../rewards/reward.service.js";

interface CreateCampaignInput {
  title: string;
  description: string;
  imageUrl?: string | null;
  goalCents: number;
  deadline: Date;
  creatorName: string;
  rewards?: {
    tierLevel: string;
    description: string;
    minAmountCents: number;
    stock: number;
  }[];
}

export const CampaignService = {
  async create(data: CreateCampaignInput) {
    if (!data.title || data.title.length > 100) {
      throw new Error("Title is required (1-100 characters)");
    }
    if (!data.description || data.description.length > 2000) {
      throw new Error("Description is required (1-2000 characters)");
    }
    if (data.goalCents <= 0) {
      throw new Error("Goal must be greater than $0");
    }
    if (new Date(data.deadline) <= new Date()) {
      throw new Error("Deadline must be a future date");
    }
    if (!data.creatorName) {
      throw new Error("Creator name is required");
    }

    if (data.rewards && data.rewards.length > 0) {
      RewardService.validateTiers(data.rewards);
    }

    return await db.transaction(async (tx) => {
      const [campaign] = await tx
        .insert(campaigns)
        .values({
          title: data.title,
          description: data.description,
          imageUrl: data.imageUrl ?? null,
          goalCents: data.goalCents,
          deadline: new Date(data.deadline),
          creatorName: data.creatorName,
          status: "draft",
        })
        .returning();

      if (data.rewards && data.rewards.length > 0) {
        await tx.insert(rewardTiers).values(
          data.rewards.map((r) => ({
            campaignId: campaign.id,
            tierLevel: r.tierLevel,
            description: r.description,
            minAmountCents: r.minAmountCents,
            stock: r.stock,
          }))
        );
      }

      const rewards = await tx
        .select()
        .from(rewardTiers)
        .where(eq(rewardTiers.campaignId, campaign.id));

      return { ...campaign, rewards };
    });
  },

  async getById(id: number) {
    const [campaign] = await db
      .select()
      .from(campaigns)
      .where(eq(campaigns.id, id));

    if (!campaign) {
      throw new Error("Campaign not found");
    }

    const rewards = await db
      .select()
      .from(rewardTiers)
      .where(eq(rewardTiers.campaignId, id));

    return {
      ...campaign,
      rewards,
      percentFunded: Math.floor(
        (campaign.totalRaisedCents * 100) / campaign.goalCents
      ),
    };
  },

  async list(filter: string = "all", page: number = 1, limit: number = 20) {
    const offset = (page - 1) * limit;

    let query = db
      .select()
      .from(campaigns)
      .where(inArray(campaigns.status, ["active", "funded"]));

    let results;
    if (filter === "closest") {
      results = await query
        .orderBy(
          desc(
            sql`${campaigns.totalRaisedCents}::float / ${campaigns.goalCents}`
          )
        )
        .limit(limit)
        .offset(offset);
    } else if (filter === "expiring") {
      results = await db
        .select()
        .from(campaigns)
        .where(eq(campaigns.status, "active"))
        .orderBy(asc(campaigns.deadline))
        .limit(limit)
        .offset(offset);
    } else {
      results = await query
        .orderBy(desc(campaigns.createdAt))
        .limit(limit)
        .offset(offset);
    }

    return results.map((c) => ({
      ...c,
      percentFunded: Math.floor((c.totalRaisedCents * 100) / c.goalCents),
    }));
  },

  async listByCreator(creatorName: string) {
    const results = await db
      .select()
      .from(campaigns)
      .where(eq(campaigns.creatorName, creatorName))
      .orderBy(desc(campaigns.createdAt));

    return results.map((c) => ({
      ...c,
      percentFunded: Math.floor((c.totalRaisedCents * 100) / c.goalCents),
    }));
  },

  async cancel(id: number, creatorName: string) {
    return await db.transaction(async (tx) => {
      const [campaign] = await tx
        .select()
        .from(campaigns)
        .where(eq(campaigns.id, id));

      if (!campaign) {
        throw new Error("Campaign not found");
      }
      if (campaign.status !== "active") {
        throw new Error("Only active campaigns can be cancelled");
      }
      if (campaign.creatorName !== creatorName) {
        throw new Error("Only the campaign creator can cancel");
      }
      if (campaign.totalRaisedCents >= campaign.goalCents * 0.5) {
        throw new Error("Cannot cancel a campaign with 50% or more funded");
      }

      const [updated] = await tx
        .update(campaigns)
        .set({ status: "cancelled" })
        .where(eq(campaigns.id, id))
        .returning();

      await tx
        .update(contributions)
        .set({ status: "refunded" })
        .where(eq(contributions.campaignId, id));

      await RewardService.restoreAllStock(id, tx);

      return updated;
    });
  },

  async checkExpired() {
    const now = new Date();
    const expiredCampaigns = await db
      .select()
      .from(campaigns)
      .where(
        and(eq(campaigns.status, "active"), lt(campaigns.deadline, now))
      );

    let count = 0;
    for (const campaign of expiredCampaigns) {
      await db.transaction(async (tx) => {
        await tx
          .update(campaigns)
          .set({ status: "expired" })
          .where(eq(campaigns.id, campaign.id));

        await tx
          .update(contributions)
          .set({ status: "refunded" })
          .where(eq(contributions.campaignId, campaign.id));

        await RewardService.restoreAllStock(campaign.id, tx);
      });
      count++;
    }

    return count;
  },

  async transitionToFunded(id: number, tx?: any) {
    const executor = tx ?? db;
    await executor
      .update(campaigns)
      .set({ status: "funded" })
      .where(eq(campaigns.id, id));
  },
};
