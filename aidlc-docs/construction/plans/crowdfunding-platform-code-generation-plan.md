# Code Generation Plan - Crowdfunding Platform

**Unit**: crowdfunding-platform (Single Unit)
**Type**: Greenfield
**Workspace Root**: /Users/alexpadilla/projects/demo-ai-dlc

This plan is the **single source of truth** for Code Generation. All steps execute in sequence.

---

## Project Structure

```
/Users/alexpadilla/projects/demo-ai-dlc/
├── backend/
│   ├── src/
│   │   ├── db/
│   │   │   ├── schema.ts          (Drizzle schema: campaigns, contributions, reward_tiers)
│   │   │   ├── connection.ts      (PostgreSQL connection via Drizzle)
│   │   │   └── migrate.ts         (Migration runner)
│   │   ├── campaigns/
│   │   │   ├── campaign.routes.ts (Hono routes)
│   │   │   └── campaign.service.ts(Business logic)
│   │   ├── contributions/
│   │   │   ├── contribution.routes.ts
│   │   │   └── contribution.service.ts
│   │   ├── rewards/
│   │   │   └── reward.service.ts  (Internal service, no routes)
│   │   ├── admin/
│   │   │   ├── admin.routes.ts
│   │   │   └── admin.service.ts
│   │   ├── jobs/
│   │   │   └── expiration.job.ts  (node-cron expiration checker)
│   │   └── index.ts               (Hono app entry point)
│   ├── drizzle/
│   │   └── 0000_initial.sql       (Generated migration SQL)
│   ├── drizzle.config.ts          (Drizzle Kit config)
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── lib/
│   │   │   └── api.ts             (API client)
│   │   ├── components/
│   │   │   ├── CampaignCard.tsx
│   │   │   ├── ProgressBar.tsx
│   │   │   ├── CountdownTimer.tsx
│   │   │   ├── CelebrationAnimation.tsx
│   │   │   └── RewardTierCard.tsx
│   │   ├── pages/
│   │   │   ├── IdentityPage.tsx
│   │   │   ├── DashboardPage.tsx
│   │   │   ├── CampaignDetailPage.tsx
│   │   │   ├── CreateCampaignPage.tsx
│   │   │   ├── ContributionHistoryPage.tsx
│   │   │   └── AdminPage.tsx
│   │   ├── App.tsx                (Router setup)
│   │   ├── main.tsx               (Entry point)
│   │   └── index.css              (Tailwind imports)
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   └── postcss.config.js
└── README.md (only if needed for build instructions)
```

---

## Step-by-Step Plan

### Step 1: Backend Project Setup
- [x] Create `backend/package.json` with dependencies: hono, @hono/node-server, drizzle-orm, drizzle-kit, postgres, node-cron, zod, dotenv
- [x] Create `backend/tsconfig.json`
- [x] Create `backend/drizzle.config.ts`

### Step 2: Database Schema (Drizzle)
- [x] Create `backend/src/db/schema.ts` — Define campaigns, contributions, reward_tiers tables per domain-entities.md
- [x] Create `backend/src/db/connection.ts` — PostgreSQL connection pool
- [x] Create `backend/src/db/migrate.ts` — Migration runner script

### Step 3: Reward Service (Business Logic)
- [x] Create `backend/src/rewards/reward.service.ts`
  - `validateTiers(tiers)` — BR-02 rules (max 3, price ordering, stock >= 1)
  - `decrementStock(rewardTierId, tx)` — Atomic stock decrement (BR-07)
  - `restoreStock(rewardTierId, tx)` — Stock restoration on refund
  - `restoreAllStock(campaignId, tx)` — Bulk restore for cancel/expire (BR-06b)

### Step 4: Campaign Service (Business Logic)
- [x] Create `backend/src/campaigns/campaign.service.ts`
  - `create(data)` — Validate (BR-01), create with status=draft, insert rewards (BR-02)
  - `getById(id)` — Fetch campaign with rewards and computed fields
  - `list(filter, page, limit)` — Dashboard listing with filter ordering (BR-09)
  - `listByCreator(creatorName)` — Creator's campaigns
  - `cancel(id, creatorName)` — Validate (BR-04), transition to cancelled, refund all (BR-06)
  - `checkExpired()` — Find expired active campaigns, transition to expired, refund all
  - `transitionToFunded(id)` — Set status=funded when goal reached (BR-05c, BR-10)

### Step 5: Contribution Service (Business Logic)
- [x] Create `backend/src/contributions/contribution.service.ts`
  - `create(campaignId, contributorName, amountCents, rewardTierId?)` — Full workflow per business-logic-model.md (BR-03, BR-07, BR-05c, BR-10)
  - `listByContributor(contributorName)` — History with campaign info
  - `refundAll(campaignId, tx)` — Mark all contributions as refunded (BR-06a)

### Step 6: Admin Service (Business Logic)
- [x] Create `backend/src/admin/admin.service.ts`
  - `listPending()` — Fetch draft campaigns
  - `approve(id)` — draft -> active (BR-05a)
  - `reject(id)` — draft -> rejected (BR-05b)

### Step 7: Campaign Routes (API Layer)
- [x] Create `backend/src/campaigns/campaign.routes.ts`
  - GET /api/campaigns — list with filters
  - GET /api/campaigns/:id — single campaign
  - GET /api/campaigns/mine — creator's campaigns
  - POST /api/campaigns — create campaign
  - POST /api/campaigns/:id/cancel — cancel campaign
  - Input validation with Zod schemas

### Step 8: Contribution Routes (API Layer)
- [x] Create `backend/src/contributions/contribution.routes.ts`
  - POST /api/campaigns/:id/contributions — create contribution
  - GET /api/contributions/mine — contribution history
  - Input validation with Zod schemas

### Step 9: Admin Routes (API Layer)
- [x] Create `backend/src/admin/admin.routes.ts`
  - GET /api/admin/campaigns — list pending
  - POST /api/admin/campaigns/:id/approve — approve
  - POST /api/admin/campaigns/:id/reject — reject

### Step 10: Expiration Job
- [x] Create `backend/src/jobs/expiration.job.ts`
  - node-cron schedule (every 60 seconds)
  - Calls CampaignService.checkExpired()
  - Logs expired campaign count

### Step 11: Backend Entry Point
- [x] Create `backend/src/index.ts`
  - Hono app setup
  - Mount all route modules
  - CORS middleware (for frontend)
  - Start expiration cron job
  - Server startup on configurable port

### Step 12: Backend Unit Tests
- [x] Create `backend/src/campaigns/__tests__/campaign.service.test.ts`
- [x] Create `backend/src/contributions/__tests__/contribution.service.test.ts`
- [x] Create `backend/src/rewards/__tests__/reward.service.test.ts`
- [x] Create `backend/src/admin/__tests__/admin.service.test.ts`
- [x] Test coverage: BR-01 through BR-10, state transitions, atomic stock, refund flow
- [x] Add vitest to backend/package.json devDependencies

### Step 13: Frontend Project Setup
- [x] Create `frontend/package.json` with dependencies: react, react-dom, react-router-dom, tailwindcss, postcss, autoprefixer, vite, @vitejs/plugin-react, typescript
- [x] Create `frontend/tsconfig.json`
- [x] Create `frontend/vite.config.ts`
- [x] Create `frontend/tailwind.config.js`
- [x] Create `frontend/postcss.config.js`
- [x] Create `frontend/index.html`
- [x] Create `frontend/src/main.tsx`
- [x] Create `frontend/src/index.css` (Tailwind directives)

### Step 14: API Client
- [x] Create `frontend/src/lib/api.ts`
  - Typed functions for all API calls per frontend-components.md
  - Base URL from VITE_API_URL env var
  - Error handling

### Step 15: Shared UI Components
- [x] Create `frontend/src/components/CampaignCard.tsx` — data-testid attributes
- [x] Create `frontend/src/components/ProgressBar.tsx` — data-testid attributes
- [x] Create `frontend/src/components/CountdownTimer.tsx` — client-side interval, cleanup
- [x] Create `frontend/src/components/CelebrationAnimation.tsx` — CSS confetti, auto-hide
- [x] Create `frontend/src/components/RewardTierCard.tsx` — data-testid attributes

### Step 16: Frontend Pages
- [x] Create `frontend/src/pages/IdentityPage.tsx` — display name entry, localStorage
- [x] Create `frontend/src/pages/DashboardPage.tsx` — campaign grid, filters, CampaignCard
- [x] Create `frontend/src/pages/CampaignDetailPage.tsx` — campaign detail, contribution form, celebration
- [x] Create `frontend/src/pages/CreateCampaignPage.tsx` — campaign form with rewards, validation
- [x] Create `frontend/src/pages/ContributionHistoryPage.tsx` — contribution list with status
- [x] Create `frontend/src/pages/AdminPage.tsx` — pending campaigns, approve/reject

### Step 17: App Router
- [x] Create `frontend/src/App.tsx` — React Router setup with route guard (redirect to / if no display name)

### Step 18: Frontend Unit Tests
- [x] Add vitest + @testing-library/react to frontend/package.json devDependencies
- [x] Create tests for key components: ProgressBar, CountdownTimer, CampaignCard
- [x] Create tests for API client (mock fetch)
- [x] Create tests for pages (render, form validation)

### Step 19: Database Migration
- [x] Generate initial migration SQL file `backend/drizzle/0000_initial.sql`
- [x] Include all tables, indexes, constraints per domain-entities.md

### Step 20: Deployment Configuration
- [x] Create `.env.example` with required environment variables (DATABASE_URL, PORT, VITE_API_URL)
- [x] Ensure backend serves on PORT env var
- [x] Ensure frontend reads VITE_API_URL for API base

### Step 21: Code Summary Documentation
- [x] Create `aidlc-docs/construction/crowdfunding-platform/code/code-generation-summary.md`
  - List all created files with paths
  - Story traceability (FR-01 through FR-08)
  - Architecture decisions implemented
  - Test coverage summary

---

## Dependencies and Interfaces

- **Reward Service** must be created before Campaign/Contribution services (they call it)
- **All services** must be created before routes (routes call services)
- **Database schema** must be created before services (services use Drizzle queries)
- **API client** must be created before frontend pages (pages use API client)
- **Shared components** must be created before pages (pages compose them)

## Traceability

| Requirement | Steps Implementing |
|---|---|
| FR-01 (Identification) | 16 (IdentityPage), 17 (route guard) |
| FR-02 (Campaigns) | 2, 4, 7, 16 (CreateCampaignPage, DashboardPage) |
| FR-03 (Contributions) | 2, 5, 8, 16 (CampaignDetailPage) |
| FR-04 (Rewards) | 2, 3, 15 (RewardTierCard), 16 (CreateCampaignPage, CampaignDetailPage) |
| FR-05 (Dashboard) | 4, 7, 15 (CampaignCard, ProgressBar, CountdownTimer), 16 (DashboardPage) |
| FR-06 (Admin) | 6, 9, 16 (AdminPage) |
| FR-07 (Expiration) | 4, 10 |
| FR-08 (History) | 5, 8, 16 (ContributionHistoryPage) |
