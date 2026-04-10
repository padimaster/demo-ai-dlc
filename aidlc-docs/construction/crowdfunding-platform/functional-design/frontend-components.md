# Frontend Component Specifications

## Styling: Tailwind CSS

---

## Pages

### IdentityPage (/)

**Purpose**: Landing page to set display name  
**State**: `name: string`  
**Behavior**:
- If display name already in localStorage, redirect to /dashboard
- Text input for display name + "Enter" button
- On submit: store name in localStorage, redirect to /dashboard
- Validation: name cannot be empty, max 100 chars

### DashboardPage (/dashboard)

**Purpose**: Campaign listing with filters  
**State**: `campaigns: Campaign[]`, `filter: 'all' | 'closest' | 'expiring'`, `loading: boolean`  
**Behavior**:
- On mount: fetch GET /api/campaigns?filter={filter}
- Filter tabs: All | Closest to Goal | Expiring Soon
- On filter change: re-fetch with new filter
- Render grid of CampaignCard components
- Link to /campaigns/new for creating a campaign
- Navigation: link to /my-contributions, /admin
**API**: GET /api/campaigns?filter=all|closest|expiring

### CampaignDetailPage (/campaigns/:id)

**Purpose**: Single campaign view with contribution form  
**State**: `campaign: Campaign`, `amount: number`, `selectedReward: string | null`, `showCelebration: boolean`  
**Behavior**:
- On mount: fetch GET /api/campaigns/:id
- Display: title, description, image, ProgressBar, CountdownTimer, creator name
- Display reward tiers (RewardTierCard for each)
- Contribution form: amount input ($), optional reward selection, contributor name (from localStorage)
- On contribute: POST /api/campaigns/:id/contributions
  - If response indicates funded: show CelebrationAnimation
  - On success: refresh campaign data
- Disable contribution if campaign not active or user is creator
**API**: GET /api/campaigns/:id, POST /api/campaigns/:id/contributions

### CreateCampaignPage (/campaigns/new)

**Purpose**: Campaign creation form  
**State**: `form: { title, description, imageUrl, goalDollars, deadline, rewards: RewardTier[] }`  
**Behavior**:
- Form fields: title, description, image URL (optional), goal ($), deadline (date picker)
- Optional rewards section: "Add Reward Tier" button
  - Each tier: level selector (bronze/silver/gold), description, minimum amount ($), stock
  - Validate ordering on the fly (BR-02e)
- On submit: convert goal and reward amounts to cents, POST /api/campaigns
- Creator name from localStorage
- On success: redirect to /dashboard with success message
**Validation** (client-side):
- Title: required, 1-100 chars
- Description: required, 1-2000 chars
- Goal: required, > 0
- Deadline: required, must be future
- Rewards: optional, but if added must follow BR-02 rules
**API**: POST /api/campaigns

### ContributionHistoryPage (/my-contributions)

**Purpose**: User's contribution history  
**State**: `contributions: Contribution[]`, `loading: boolean`  
**Behavior**:
- On mount: fetch GET /api/contributions/mine?contributorName={name}
- Display table/list: campaign title, amount, date, status badge (confirmed/refunded), reward tier
- Name from localStorage
**API**: GET /api/contributions/mine?contributorName=X

### AdminPage (/admin)

**Purpose**: Campaign moderation  
**State**: `pendingCampaigns: Campaign[]`, `loading: boolean`  
**Behavior**:
- On mount: fetch GET /api/admin/campaigns
- List pending campaigns with: title, creator, goal, deadline, description preview
- Approve button: POST /api/admin/campaigns/:id/approve -> remove from list
- Reject button: POST /api/admin/campaigns/:id/reject -> remove from list
- Confirmation dialog before approve/reject
**API**: GET /api/admin/campaigns, POST /api/admin/campaigns/:id/approve, POST /api/admin/campaigns/:id/reject

---

## Shared Components

### CampaignCard

**Props**: `campaign: { id, title, imageUrl, goalCents, totalRaisedCents, contributorCount, deadline, status }`  
**Renders**: Card with image, title, ProgressBar, "$X of $Y raised", "N contributors", CountdownTimer  
**Behavior**: Entire card is clickable, links to /campaigns/:id  
**Status badge**: "Funded" badge if status = funded

### ProgressBar

**Props**: `currentCents: number`, `goalCents: number`  
**Renders**: Horizontal bar with fill percentage, percentage label  
**Computation**: `Math.min(Math.floor(currentCents * 100 / goalCents), 100)` for display, actual can exceed 100% for overfunded  
**Styling**: Green fill, gray background, percentage text

### CountdownTimer

**Props**: `deadline: string (ISO date)`  
**Renders**: "Xd Xh Xm Xs" remaining  
**Behavior**: Client-side interval (every second), updates countdown. Shows "Expired" if deadline passed.  
**Cleanup**: Clear interval on unmount

### CelebrationAnimation

**Props**: `visible: boolean`  
**Renders**: Confetti animation overlay (CSS-based or lightweight library)  
**Behavior**: Plays for ~3 seconds then auto-hides

### RewardTierCard

**Props**: `tier: { id, tierLevel, description, minAmountCents, stock }`, `onSelect: (id) => void`, `selected: boolean`, `disabled: boolean`  
**Renders**: Card with tier name (Bronze/Silver/Gold), description, "Min: $X", "N remaining"  
**Behavior**: Clickable to select. Disabled if stock = 0. Shows "Out of stock" badge when stock = 0.

---

## Routing (React Router)

| Path | Component | Access |
|---|---|---|
| / | IdentityPage | Public |
| /dashboard | DashboardPage | Requires display name |
| /campaigns/new | CreateCampaignPage | Requires display name |
| /campaigns/:id | CampaignDetailPage | Requires display name |
| /my-contributions | ContributionHistoryPage | Requires display name |
| /admin | AdminPage | Public (no auth) |

**Route Guard**: If no display name in localStorage and path != /, redirect to /.

## API Client (lib/api.ts)

Single module exporting typed functions for each API call:
- `getCampaigns(filter): Promise<Campaign[]>`
- `getCampaign(id): Promise<Campaign>`
- `createCampaign(data): Promise<Campaign>`
- `cancelCampaign(id, creatorName): Promise<Campaign>`
- `createContribution(campaignId, data): Promise<Contribution>`
- `getMyContributions(name): Promise<Contribution[]>`
- `getMyCampaigns(name): Promise<Campaign[]>`
- `getPendingCampaigns(): Promise<Campaign[]>`
- `approveCampaign(id): Promise<Campaign>`
- `rejectCampaign(id): Promise<Campaign>`

Base URL configurable via environment variable (VITE_API_URL).
