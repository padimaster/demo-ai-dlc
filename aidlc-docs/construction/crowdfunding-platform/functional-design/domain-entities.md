# Domain Entities

## Entity Relationship Diagram

```
+------------------+       +--------------------+       +------------------+
| campaigns        |       | contributions      |       | reward_tiers     |
+------------------+       +--------------------+       +------------------+
| id (PK, serial)  |<------| campaign_id (FK)   |   +-->| id (PK, serial)  |
| title            |       | id (PK, serial)    |   |   | campaign_id (FK) |
| description      |       | contributor_name   |   |   | tier_level       |
| image_url        |       | amount_cents       |   |   | description      |
| goal_cents       |       | reward_tier_id(FK)-+---+   | min_amount_cents |
| total_raised_cents|      | status             |       | stock            |
| deadline         |       | created_at         |       | created_at       |
| status           |       +--------------------+       +------------------+
| creator_name     |               ^
| contributor_count|               |
| created_at       |               |
+------------------+               |
        |                          |
        +--------------------------+
        (one-to-many)
```

---

## Entity: Campaign

| Column | Type | Constraints | Description |
|---|---|---|---|
| id | serial | PK, auto-increment | Unique identifier |
| title | varchar(100) | NOT NULL | Campaign title (1-100 chars) |
| description | varchar(2000) | NOT NULL | Campaign description (1-2000 chars) |
| image_url | text | NULLABLE | Image URL, placeholder if null |
| goal_cents | integer | NOT NULL, > 0 | Funding goal in cents |
| total_raised_cents | integer | NOT NULL, DEFAULT 0 | Current total raised in cents |
| deadline | timestamptz | NOT NULL, must be future at creation | Campaign deadline |
| status | varchar(20) | NOT NULL, DEFAULT 'draft' | Enum: draft, active, funded, expired, cancelled, rejected |
| creator_name | varchar(100) | NOT NULL | Display name of creator |
| contributor_count | integer | NOT NULL, DEFAULT 0 | Number of contributions |
| created_at | timestamptz | NOT NULL, DEFAULT now() | Creation timestamp |

**Status Enum Values**: `draft`, `active`, `funded`, `expired`, `cancelled`, `rejected`

**Computed Fields** (derived, not stored):
- `percent_funded`: (total_raised_cents / goal_cents) * 100
- `time_remaining`: deadline - now()

---

## Entity: Contribution

| Column | Type | Constraints | Description |
|---|---|---|---|
| id | serial | PK, auto-increment | Unique identifier |
| campaign_id | integer | NOT NULL, FK -> campaigns.id | Associated campaign |
| contributor_name | varchar(100) | NOT NULL | Display name of contributor |
| amount_cents | integer | NOT NULL, >= 100, <= 1000000 | Amount in cents ($1 - $10,000) |
| reward_tier_id | integer | NULLABLE, FK -> reward_tiers.id | Selected reward tier (optional) |
| status | varchar(20) | NOT NULL, DEFAULT 'confirmed' | Enum: confirmed, refunded |
| created_at | timestamptz | NOT NULL, DEFAULT now() | Contribution timestamp |

**Status Enum Values**: `confirmed`, `refunded`

---

## Entity: RewardTier

| Column | Type | Constraints | Description |
|---|---|---|---|
| id | serial | PK, auto-increment | Unique identifier |
| campaign_id | integer | NOT NULL, FK -> campaigns.id | Associated campaign |
| tier_level | varchar(10) | NOT NULL | Enum: bronze, silver, gold |
| description | varchar(500) | NOT NULL | Reward description |
| min_amount_cents | integer | NOT NULL, > 0 | Minimum contribution for this tier |
| stock | integer | NOT NULL, >= 0 | Available stock (decremented on contribution) |
| created_at | timestamptz | NOT NULL, DEFAULT now() | Creation timestamp |

**Tier Level Enum Values**: `bronze`, `silver`, `gold`

**Constraint**: For a given campaign, if multiple tiers exist: min_amount_cents(bronze) < min_amount_cents(silver) < min_amount_cents(gold)

---

## Indexes

| Table | Index | Columns | Purpose |
|---|---|---|---|
| campaigns | idx_campaigns_status | status | Filter by status (dashboard queries) |
| campaigns | idx_campaigns_deadline | deadline | Expiration job queries |
| campaigns | idx_campaigns_creator | creator_name | "My campaigns" queries |
| contributions | idx_contributions_campaign | campaign_id | List contributions per campaign |
| contributions | idx_contributions_contributor | contributor_name | "My contributions" queries |
| reward_tiers | idx_reward_tiers_campaign | campaign_id | List tiers per campaign |
