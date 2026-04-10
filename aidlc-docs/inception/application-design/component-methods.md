# Component Methods

## Backend API Methods

### campaigns/

| Method | Route | Purpose | Input | Output |
|---|---|---|---|---|
| listCampaigns | GET /api/campaigns | List active/funded campaigns with filters | query: filter (all, closest, expiring), page, limit | Campaign[] with progress data |
| getCampaign | GET /api/campaigns/:id | Get single campaign with rewards and stats | params: id | Campaign with rewards, contributor count, total raised |
| createCampaign | POST /api/campaigns | Create new campaign in borrador state | body: title, description, imageUrl?, goalCents, deadline, creatorName, rewards? | Created campaign |
| cancelCampaign | POST /api/campaigns/:id/cancel | Cancel campaign (< 50% funded) | params: id, body: creatorName | Updated campaign |
| getMyCampaigns | GET /api/campaigns/mine | List campaigns by creator name | query: creatorName | Campaign[] |

### contributions/

| Method | Route | Purpose | Input | Output |
|---|---|---|---|---|
| createContribution | POST /api/campaigns/:id/contributions | Contribute to a campaign | params: campaignId, body: contributorName, amountCents, rewardTierId? | Created contribution, updated campaign progress |
| getMyContributions | GET /api/contributions/mine | List contributions by display name | query: contributorName | Contribution[] with campaign info and status |

### rewards/

Rewards are managed as part of campaign creation and contribution flow. No standalone routes.

| Method | Context | Purpose | Input | Output |
|---|---|---|---|---|
| validateRewardTiers | Internal (campaign creation) | Validate price ordering and stock | RewardTier[] | Validated tiers or error |
| decrementStock | Internal (contribution) | Atomically decrement reward stock | rewardTierId | Success or "out of stock" error |
| restoreStock | Internal (refund) | Restore stock on refund | rewardTierId | Updated stock |

### admin/

| Method | Route | Purpose | Input | Output |
|---|---|---|---|---|
| listPending | GET /api/admin/campaigns | List campaigns in borrador state | none | Campaign[] |
| approveCampaign | POST /api/admin/campaigns/:id/approve | Approve campaign (borrador -> activa) | params: id | Updated campaign |
| rejectCampaign | POST /api/admin/campaigns/:id/reject | Reject campaign (borrador -> rechazada) | params: id | Updated campaign |

### jobs/

| Method | Context | Purpose |
|---|---|---|
| checkExpiredCampaigns | Cron (every minute) | Find active campaigns past deadline, transition to vencida, refund contributions, restore stock |

---

## Frontend Component Methods

### Pages

| Component | Key Methods | Purpose |
|---|---|---|
| DashboardPage | fetchCampaigns(filter), handleFilterChange() | Load and filter campaigns |
| CampaignDetailPage | fetchCampaign(id), handleContribute(amount, rewardId?), showCelebration() | Campaign view and contribute |
| CreateCampaignPage | handleSubmit(formData), validateForm() | Create campaign with rewards |
| ContributionHistoryPage | fetchContributions(name) | Load user's contributions |
| AdminPage | fetchPending(), handleApprove(id), handleReject(id) | Admin moderation |
| IdentityPage | handleSetName(name) | Store display name in localStorage |

### Shared Components

| Component | Props | Purpose |
|---|---|---|
| CampaignCard | campaign: Campaign | Render campaign summary card |
| ProgressBar | currentCents: number, goalCents: number | Visual progress indicator |
| CountdownTimer | deadline: Date | Client-side countdown |
| CelebrationAnimation | visible: boolean | Celebration effect on 100% |
| RewardTierCard | tier: RewardTier, onSelect: fn | Display and select reward tier |
