import { eq, and, sql } from "drizzle-orm";
import { db } from "../db/connection.js";
import { campaigns, contributions, rewardTiers } from "../db/schema.js";
import { RewardService } from "../rewards/reward.service.js";
import { CampaignService } from "../campaigns/campaign.service.js";

interface CreateContributionInput {
  contributorName: string;
  amountCents: number;
  rewardTierId?: number | null;
}

export const ContributionService = {
  async create(campaignId: number, data: CreateContributionInput) {
    return await db.transaction(async (tx) => {
      const [campaign] = await tx
        .select()
        .from(campaigns)
        .where(eq(campaigns.id, campaignId));

      if (!campaign) {
        throw new Error("Campaign not found");
      }
      if (campaign.status !== "active") {
        throw new Error("Campaign is not accepting contributions");
      }
      if (campaign.creatorName === data.contributorName) {
        throw new Error("You cannot contribute to your own campaign");
      }
      if (data.amountCents < 100) {
        throw new Error("Minimum contribution is $1");
      }
      if (data.amountCents > 1_000_000) {
        throw new Error("Maximum contribution is $10,000");
      }

      if (data.rewardTierId) {
        const [tier] = await tx
          .select()
          .from(rewardTiers)
          .where(
            and(
              eq(rewardTiers.id, data.rewardTierId),
              eq(rewardTiers.campaignId, campaignId)
            )
          );

        if (!tier) {
          throw new Error("Reward tier not found");
        }
        if (data.amountCents < tier.minAmountCents) {
          throw new Error(
            "Amount does not meet the minimum for this reward tier"
          );
        }

        await RewardService.decrementStock(data.rewardTierId, tx);
      }

      const [contribution] = await tx
        .insert(contributions)
        .values({
          campaignId,
          contributorName: data.contributorName,
          amountCents: data.amountCents,
          rewardTierId: data.rewardTierId ?? null,
          status: "confirmed",
        })
        .returning();

      const [updated] = await tx
        .update(campaigns)
        .set({
          totalRaisedCents: sql`${campaigns.totalRaisedCents} + ${data.amountCents}`,
          contributorCount: sql`${campaigns.contributorCount} + 1`,
        })
        .where(eq(campaigns.id, campaignId))
        .returning();

      let funded = false;
      if (updated.totalRaisedCents >= updated.goalCents) {
        await CampaignService.transitionToFunded(campaignId, tx);
        funded = true;
      }

      return { contribution, funded };
    });
  },

  async listByContributor(contributorName: string) {
    const results = await db
      .select({
        id: contributions.id,
        campaignId: contributions.campaignId,
        campaignTitle: campaigns.title,
        contributorName: contributions.contributorName,
        amountCents: contributions.amountCents,
        rewardTierId: contributions.rewardTierId,
        rewardTierLevel: rewardTiers.tierLevel,
        status: contributions.status,
        createdAt: contributions.createdAt,
      })
      .from(contributions)
      .leftJoin(campaigns, eq(contributions.campaignId, campaigns.id))
      .leftJoin(rewardTiers, eq(contributions.rewardTierId, rewardTiers.id))
      .where(eq(contributions.contributorName, contributorName))
      .orderBy(sql`${contributions.createdAt} DESC`);

    return results;
  },

  async refundAll(campaignId: number, tx?: any) {
    const executor = tx ?? db;
    await executor
      .update(contributions)
      .set({ status: "refunded" })
      .where(eq(contributions.campaignId, campaignId));
  },
};
