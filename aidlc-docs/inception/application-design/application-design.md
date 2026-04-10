# Application Design - Crowdfunding Platform

## Architecture Overview

**Pattern**: Feature-oriented architecture  
**Organization**: Monorepo (`backend/` + `frontend/`)  
**Backend**: Hono (TypeScript) with Drizzle ORM  
**Frontend**: React with Vite (TypeScript)  
**Database**: PostgreSQL  
**Deployment**: Railway  

## Backend Architecture

Feature-oriented structure where each domain feature is a self-contained module with its own routes and service:

| Feature Module | Files | Purpose |
|---|---|---|
| campaigns/ | routes, service | Campaign CRUD, state machine, listing with filters |
| contributions/ | routes, service | Contribution processing, history, refunds |
| rewards/ | service | Reward tier validation, atomic stock management |
| admin/ | routes, service | Campaign moderation (approve/reject) |
| db/ | schema, connection, migrations | Drizzle schema and PostgreSQL connection |
| jobs/ | expiration job | Cron-based campaign expiration checker |

## API Endpoints

| Method | Route | Purpose |
|---|---|---|
| GET | /api/campaigns | List active/funded campaigns (filters: all, closest, expiring) |
| GET | /api/campaigns/:id | Get campaign with rewards and stats |
| GET | /api/campaigns/mine?creatorName=X | List campaigns by creator |
| POST | /api/campaigns | Create campaign (borrador state) |
| POST | /api/campaigns/:id/cancel | Cancel campaign (< 50% funded) |
| POST | /api/campaigns/:id/contributions | Create contribution |
| GET | /api/contributions/mine?contributorName=X | Contribution history |
| GET | /api/admin/campaigns | List pending campaigns |
| POST | /api/admin/campaigns/:id/approve | Approve campaign |
| POST | /api/admin/campaigns/:id/reject | Reject campaign |

## Frontend Pages

| Page | Route | Purpose |
|---|---|---|
| IdentityPage | / | Display name entry (landing) |
| DashboardPage | /dashboard | Campaign grid with filters |
| CampaignDetailPage | /campaigns/:id | Campaign details + contribute |
| CreateCampaignPage | /campaigns/new | Campaign creation form |
| ContributionHistoryPage | /my-contributions | User's contribution history |
| AdminPage | /admin | Campaign moderation panel |

## Key Design Decisions

1. **Amounts in cents**: All monetary values stored as integers to avoid floating-point errors
2. **Atomic stock**: Reward stock decremented at database level to prevent overselling
3. **Feature modules**: Each feature owns its routes and business logic, reducing coupling
4. **No auth middleware**: Display name passed as request parameter, stored in localStorage
5. **Cron in-process**: Campaign expiration runs via `node-cron` inside the Hono process
6. **No real-time**: Dashboard data refreshes on page load/manual refresh only

## Service Orchestration

Key cross-service flows:

- **Contribute**: ContributionService -> RewardService (stock) -> CampaignService (check funded)
- **Cancel**: CampaignService -> ContributionService (refund) -> RewardService (restore stock)
- **Expire**: ExpirationJob -> CampaignService -> ContributionService (refund) -> RewardService (restore stock)

## Database Tables

| Table | Key Columns |
|---|---|
| campaigns | id, title, description, imageUrl, goalCents, totalRaisedCents, deadline, status, creatorName, createdAt |
| contributions | id, campaignId, contributorName, amountCents, rewardTierId?, status, createdAt |
| reward_tiers | id, campaignId, tierLevel (bronze/silver/gold), description, minAmountCents, stock, createdAt |
