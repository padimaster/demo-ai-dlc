CREATE TABLE IF NOT EXISTS "campaigns" (
  "id" serial PRIMARY KEY NOT NULL,
  "title" varchar(100) NOT NULL,
  "description" varchar(2000) NOT NULL,
  "image_url" text,
  "goal_cents" integer NOT NULL,
  "total_raised_cents" integer NOT NULL DEFAULT 0,
  "deadline" timestamp with time zone NOT NULL,
  "status" varchar(20) NOT NULL DEFAULT 'draft',
  "creator_name" varchar(100) NOT NULL,
  "contributor_count" integer NOT NULL DEFAULT 0,
  "created_at" timestamp with time zone NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "reward_tiers" (
  "id" serial PRIMARY KEY NOT NULL,
  "campaign_id" integer NOT NULL REFERENCES "campaigns"("id"),
  "tier_level" varchar(10) NOT NULL,
  "description" varchar(500) NOT NULL,
  "min_amount_cents" integer NOT NULL,
  "stock" integer NOT NULL,
  "created_at" timestamp with time zone NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "contributions" (
  "id" serial PRIMARY KEY NOT NULL,
  "campaign_id" integer NOT NULL REFERENCES "campaigns"("id"),
  "contributor_name" varchar(100) NOT NULL,
  "amount_cents" integer NOT NULL,
  "reward_tier_id" integer REFERENCES "reward_tiers"("id"),
  "status" varchar(20) NOT NULL DEFAULT 'confirmed',
  "created_at" timestamp with time zone NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS "idx_campaigns_status" ON "campaigns" ("status");
CREATE INDEX IF NOT EXISTS "idx_campaigns_deadline" ON "campaigns" ("deadline");
CREATE INDEX IF NOT EXISTS "idx_campaigns_creator" ON "campaigns" ("creator_name");
CREATE INDEX IF NOT EXISTS "idx_contributions_campaign" ON "contributions" ("campaign_id");
CREATE INDEX IF NOT EXISTS "idx_contributions_contributor" ON "contributions" ("contributor_name");
CREATE INDEX IF NOT EXISTS "idx_reward_tiers_campaign" ON "reward_tiers" ("campaign_id");
