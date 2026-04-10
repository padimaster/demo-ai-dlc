# Component Definitions

## Backend Components (Hono + Drizzle + PostgreSQL)

### Feature Modules

#### campaigns/
- **Purpose**: Campaign lifecycle management (CRUD, state transitions, expiration)
- **Responsibilities**:
  - Create campaigns in "borrador" state
  - List/get campaigns with filtering
  - Cancel campaigns (< 50% funded only)
  - State transitions (approve, reject, fund, expire)
  - Campaign expiration background job

#### contributions/
- **Purpose**: Contribution processing and history
- **Responsibilities**:
  - Create contributions with validation ($1-$10,000, no self-contribution)
  - List contribution history by display name
  - Mark contributions as refunded (on cancel/expire)
  - Update campaign totals on contribution

#### rewards/
- **Purpose**: Reward tier management and stock control
- **Responsibilities**:
  - Define reward tiers per campaign (Bronze, Silver, Gold)
  - Validate price ordering (Bronze < Silver < Gold)
  - Atomic stock decrement on contribution
  - Stock restoration on refund

#### admin/
- **Purpose**: Admin moderation panel
- **Responsibilities**:
  - List campaigns pending approval (state = borrador)
  - Approve campaigns (borrador -> activa)
  - Reject campaigns (borrador -> rechazada)

### Shared Backend

#### db/
- **Purpose**: Database connection and schema definitions
- **Responsibilities**:
  - Drizzle schema definitions (campaigns, contributions, rewards)
  - Database connection pool management
  - Migration files

#### jobs/
- **Purpose**: Background tasks
- **Responsibilities**:
  - Campaign expiration checker (periodic cron)
  - Refund processing on expiration

---

## Frontend Components (React + Vite)

### Pages

#### DashboardPage
- **Purpose**: Public campaign listing with filters
- **Responsibilities**: Display active/funded campaigns, filter controls, campaign cards with progress

#### CampaignDetailPage
- **Purpose**: Single campaign view with contribution form
- **Responsibilities**: Campaign details, progress bar, countdown, reward tiers, contribution form

#### CreateCampaignPage
- **Purpose**: Campaign creation form
- **Responsibilities**: Form with validation (title, description, image URL, goal, deadline, optional rewards)

#### ContributionHistoryPage
- **Purpose**: Display user's contribution history
- **Responsibilities**: List contributions with status, amounts, dates, reward tiers

#### AdminPage
- **Purpose**: Admin moderation panel
- **Responsibilities**: List pending campaigns, approve/reject actions

#### IdentityPage
- **Purpose**: Display name entry (landing)
- **Responsibilities**: Prompt for display name, store in localStorage

### Shared UI Components

#### CampaignCard
- **Purpose**: Campaign summary card for dashboard grid
- **Shows**: Title, image, progress bar, amount/goal, contributor count, time remaining

#### ProgressBar
- **Purpose**: Visual funding progress indicator
- **Shows**: Percentage filled, amount raised vs goal

#### CountdownTimer
- **Purpose**: Client-side countdown to campaign deadline
- **Shows**: Days, hours, minutes, seconds remaining

#### CelebrationAnimation
- **Purpose**: Animation triggered when campaign reaches 100%
- **Shows**: Confetti or similar celebration effect (local only)

#### RewardTierCard
- **Purpose**: Display reward tier details
- **Shows**: Tier name, description, minimum amount, stock remaining
