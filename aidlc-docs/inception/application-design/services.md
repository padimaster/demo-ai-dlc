# Service Definitions

## Feature-Oriented Service Layer

Each feature module contains its own service that encapsulates business logic. Services are called by route handlers and interact with the database through Drizzle ORM.

---

### CampaignService (campaigns/campaign.service.ts)

**Purpose**: Campaign lifecycle business logic

| Method | Responsibility |
|---|---|
| create(data) | Validate fields, create campaign in "borrador" state with optional rewards |
| getById(id) | Fetch campaign with computed fields (totalRaised, contributorCount, percentFunded) |
| list(filter, page, limit) | List active/funded campaigns with filter ordering |
| listByCreator(creatorName) | List campaigns created by a display name |
| cancel(id, creatorName) | Validate creator ownership, check < 50% funded, transition to "cancelada", trigger refunds |
| checkExpired() | Find active campaigns past deadline, transition to "vencida", trigger refunds |
| transitionToFunded(id) | Transition campaign to "financiada" when goal reached |

**Orchestration**:
- `cancel()` calls `ContributionService.refundAll(campaignId)` and `RewardService.restoreAllStock(campaignId)`
- `checkExpired()` calls same refund/restore flow for each expired campaign
- `create()` calls `RewardService.validateTiers()` if rewards provided

---

### ContributionService (contributions/contribution.service.ts)

**Purpose**: Contribution processing and refund logic

| Method | Responsibility |
|---|---|
| create(campaignId, contributorName, amountCents, rewardTierId?) | Validate amount, check no self-contribution, check campaign active, create contribution, update campaign total, check if funded |
| listByContributor(contributorName) | Fetch contributions with campaign info and status |
| refundAll(campaignId) | Mark all contributions for a campaign as "refunded" |

**Orchestration**:
- `create()` calls `RewardService.decrementStock()` if reward selected
- `create()` calls `CampaignService.transitionToFunded()` if total reaches goal
- Contribution amount validation: $1 (100 cents) to $10,000 (1,000,000 cents)

---

### RewardService (rewards/reward.service.ts)

**Purpose**: Reward tier stock management

| Method | Responsibility |
|---|---|
| validateTiers(tiers) | Validate price ordering (Bronze < Silver < Gold), stock >= 1 |
| decrementStock(rewardTierId) | Atomically decrement stock, reject if stock = 0 |
| restoreStock(rewardTierId) | Increment stock by 1 (on refund) |
| restoreAllStock(campaignId) | Restore stock for all rewards associated with refunded contributions |

**Orchestration**:
- Called by ContributionService and CampaignService
- Stock operations must be atomic (database-level)

---

### AdminService (admin/admin.service.ts)

**Purpose**: Campaign moderation

| Method | Responsibility |
|---|---|
| listPending() | Fetch campaigns in "borrador" state |
| approve(id) | Transition campaign borrador -> activa |
| reject(id) | Transition campaign borrador -> rechazada |

**Orchestration**:
- Simple state transitions, no cross-service calls

---

## Background Job

### ExpirationJob (jobs/expiration.job.ts)

**Purpose**: Periodic campaign expiration check

| Method | Responsibility |
|---|---|
| run() | Called on cron schedule (every minute). Calls `CampaignService.checkExpired()` |

**Implementation**: Use `node-cron` or `setInterval` within the Hono process.
