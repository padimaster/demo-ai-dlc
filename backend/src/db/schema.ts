import {
  pgTable,
  serial,
  varchar,
  text,
  integer,
  timestamp,
  index,
} from "drizzle-orm/pg-core";

export const campaigns = pgTable(
  "campaigns",
  {
    id: serial("id").primaryKey(),
    title: varchar("title", { length: 100 }).notNull(),
    description: varchar("description", { length: 2000 }).notNull(),
    imageUrl: text("image_url"),
    goalCents: integer("goal_cents").notNull(),
    totalRaisedCents: integer("total_raised_cents").notNull().default(0),
    deadline: timestamp("deadline", { withTimezone: true }).notNull(),
    status: varchar("status", { length: 20 }).notNull().default("draft"),
    creatorName: varchar("creator_name", { length: 100 }).notNull(),
    contributorCount: integer("contributor_count").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("idx_campaigns_status").on(table.status),
    index("idx_campaigns_deadline").on(table.deadline),
    index("idx_campaigns_creator").on(table.creatorName),
  ]
);

export const contributions = pgTable(
  "contributions",
  {
    id: serial("id").primaryKey(),
    campaignId: integer("campaign_id")
      .notNull()
      .references(() => campaigns.id),
    contributorName: varchar("contributor_name", { length: 100 }).notNull(),
    amountCents: integer("amount_cents").notNull(),
    rewardTierId: integer("reward_tier_id"),
    status: varchar("status", { length: 20 }).notNull().default("confirmed"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("idx_contributions_campaign").on(table.campaignId),
    index("idx_contributions_contributor").on(table.contributorName),
  ]
);

export const rewardTiers = pgTable(
  "reward_tiers",
  {
    id: serial("id").primaryKey(),
    campaignId: integer("campaign_id")
      .notNull()
      .references(() => campaigns.id),
    tierLevel: varchar("tier_level", { length: 10 }).notNull(),
    description: varchar("description", { length: 500 }).notNull(),
    minAmountCents: integer("min_amount_cents").notNull(),
    stock: integer("stock").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("idx_reward_tiers_campaign").on(table.campaignId)]
);

export type Campaign = typeof campaigns.$inferSelect;
export type NewCampaign = typeof campaigns.$inferInsert;
export type Contribution = typeof contributions.$inferSelect;
export type NewContribution = typeof contributions.$inferInsert;
export type RewardTier = typeof rewardTiers.$inferSelect;
export type NewRewardTier = typeof rewardTiers.$inferInsert;
