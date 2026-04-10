# Component Dependencies

## Backend Dependency Matrix

```
+------------------+-------------------+---------------------+----------------+
| Component        | Depends On        | Depended By         | Communication  |
+------------------+-------------------+---------------------+----------------+
| campaigns/       | db/, rewards/,    | admin/, frontend    | Direct import  |
|   routes         | contributions/    |                     |                |
|   service        |                   |                     |                |
+------------------+-------------------+---------------------+----------------+
| contributions/   | db/, rewards/,    | campaigns/,         | Direct import  |
|   routes         | campaigns/        | frontend            |                |
|   service        |                   |                     |                |
+------------------+-------------------+---------------------+----------------+
| rewards/         | db/               | campaigns/,         | Direct import  |
|   service        |                   | contributions/      |                |
+------------------+-------------------+---------------------+----------------+
| admin/           | campaigns/        | frontend            | Direct import  |
|   routes         |                   |                     |                |
|   service        |                   |                     |                |
+------------------+-------------------+---------------------+----------------+
| db/              | drizzle, pg       | All features        | Direct import  |
|   schema         |                   |                     |                |
|   connection     |                   |                     |                |
+------------------+-------------------+---------------------+----------------+
| jobs/            | campaigns/        | App entry point     | Cron schedule  |
|   expiration     |                   |                     |                |
+------------------+-------------------+---------------------+----------------+
```

## Service Call Graph

```
ExpirationJob
  |
  +---> CampaignService.checkExpired()
           |
           +---> ContributionService.refundAll()
           +---> RewardService.restoreAllStock()

Route Handler (POST /api/campaigns/:id/contributions)
  |
  +---> ContributionService.create()
           |
           +---> RewardService.decrementStock()
           +---> CampaignService.transitionToFunded()

Route Handler (POST /api/campaigns/:id/cancel)
  |
  +---> CampaignService.cancel()
           |
           +---> ContributionService.refundAll()
           +---> RewardService.restoreAllStock()

Route Handler (POST /api/campaigns)
  |
  +---> CampaignService.create()
           |
           +---> RewardService.validateTiers()
```

## Frontend -> Backend Data Flow

```
+---------------------+          +---------------------------+
| React SPA           |   HTTP   | Hono API                  |
|                     |   REST   |                           |
| DashboardPage ------+--------> | GET /api/campaigns        |
| CampaignDetailPage -+--------> | GET /api/campaigns/:id    |
| CreateCampaignPage --+--------> | POST /api/campaigns       |
| ContributionForm ----+--------> | POST /api/campaigns/:id/  |
|                     |          |   contributions            |
| ContribHistoryPage --+--------> | GET /api/contributions/   |
|                     |          |   mine?contributorName=X   |
| AdminPage -----------+--------> | GET /api/admin/campaigns  |
|                     |          | POST /api/admin/           |
|                     |          |   campaigns/:id/approve    |
|                     |          | POST /api/admin/           |
|                     |          |   campaigns/:id/reject     |
+---------------------+          +---------------------------+
                                          |
                                          v
                                 +------------------+
                                 | PostgreSQL       |
                                 | (via Drizzle)    |
                                 +------------------+
```

## Project Structure

```
demo-ai-dlc/
+-- backend/
|   +-- src/
|   |   +-- campaigns/
|   |   |   +-- campaign.routes.ts
|   |   |   +-- campaign.service.ts
|   |   +-- contributions/
|   |   |   +-- contribution.routes.ts
|   |   |   +-- contribution.service.ts
|   |   +-- rewards/
|   |   |   +-- reward.service.ts
|   |   +-- admin/
|   |   |   +-- admin.routes.ts
|   |   |   +-- admin.service.ts
|   |   +-- db/
|   |   |   +-- schema.ts
|   |   |   +-- connection.ts
|   |   |   +-- migrations/
|   |   +-- jobs/
|   |   |   +-- expiration.job.ts
|   |   +-- index.ts
|   +-- drizzle.config.ts
|   +-- package.json
|   +-- tsconfig.json
+-- frontend/
|   +-- src/
|   |   +-- pages/
|   |   |   +-- DashboardPage.tsx
|   |   |   +-- CampaignDetailPage.tsx
|   |   |   +-- CreateCampaignPage.tsx
|   |   |   +-- ContributionHistoryPage.tsx
|   |   |   +-- AdminPage.tsx
|   |   |   +-- IdentityPage.tsx
|   |   +-- components/
|   |   |   +-- CampaignCard.tsx
|   |   |   +-- ProgressBar.tsx
|   |   |   +-- CountdownTimer.tsx
|   |   |   +-- CelebrationAnimation.tsx
|   |   |   +-- RewardTierCard.tsx
|   |   +-- lib/
|   |   |   +-- api.ts
|   |   +-- App.tsx
|   |   +-- main.tsx
|   +-- package.json
|   +-- vite.config.ts
|   +-- tsconfig.json
+-- aidlc-docs/
```
