# Integration Test Instructions

## Purpose
Test the full API workflow with a real database to verify service interactions, transactional behavior, and business rule enforcement end-to-end.

## Prerequisites
- PostgreSQL running with a test database
- Backend dependencies installed
- DATABASE_URL pointing to test database

## Setup Integration Test Environment

### 1. Create Test Database

```bash
createdb crowdfunding_test
```

### 2. Configure Environment

```bash
cd backend
export DATABASE_URL=postgresql://user:password@localhost:5432/crowdfunding_test
npm run db:migrate
```

### 3. Start Backend

```bash
npm run dev
```

## Integration Test Scenarios

### Scenario 1: Full Campaign Lifecycle

**Test Steps**:
```bash
# 1. Create campaign (returns status=draft)
curl -X POST http://localhost:3000/api/campaigns \
  -H "Content-Type: application/json" \
  -d '{"title":"Test Campaign","description":"Integration test campaign","goalCents":100000,"deadline":"2026-12-31T23:59:59Z","creatorName":"Alice"}'

# 2. Verify campaign is in admin pending list
curl http://localhost:3000/api/admin/campaigns

# 3. Approve campaign (draft -> active)
curl -X POST http://localhost:3000/api/admin/campaigns/1/approve

# 4. Verify campaign appears in dashboard
curl "http://localhost:3000/api/campaigns?filter=all"

# 5. Get campaign detail
curl http://localhost:3000/api/campaigns/1
```

**Expected**: Campaign transitions draft -> active, appears in dashboard listing.

### Scenario 2: Contribution Flow with Funding

**Test Steps**:
```bash
# 1. Contribute to active campaign
curl -X POST http://localhost:3000/api/campaigns/1/contributions \
  -H "Content-Type: application/json" \
  -d '{"contributorName":"Bob","amountCents":50000}'

# 2. Verify campaign totals updated
curl http://localhost:3000/api/campaigns/1
# Expect: totalRaisedCents=50000, contributorCount=1

# 3. Contribute enough to fund
curl -X POST http://localhost:3000/api/campaigns/1/contributions \
  -H "Content-Type: application/json" \
  -d '{"contributorName":"Charlie","amountCents":50000}'

# 4. Verify campaign is now funded
curl http://localhost:3000/api/campaigns/1
# Expect: status="funded", totalRaisedCents=100000

# 5. Verify contribution returns funded=true
# Check response from step 3
```

**Expected**: Campaign transitions active -> funded when totalRaisedCents >= goalCents.

### Scenario 3: Self-Contribution Prevention (BR-03d)

```bash
# Creator tries to contribute to own campaign
curl -X POST http://localhost:3000/api/campaigns/1/contributions \
  -H "Content-Type: application/json" \
  -d '{"contributorName":"Alice","amountCents":5000}'
# Expect: 400 error "You cannot contribute to your own campaign"
```

### Scenario 4: Reward Tier with Stock Management (BR-07)

```bash
# 1. Create campaign with rewards
curl -X POST http://localhost:3000/api/campaigns \
  -H "Content-Type: application/json" \
  -d '{"title":"Reward Test","description":"Test rewards","goalCents":500000,"deadline":"2026-12-31T23:59:59Z","creatorName":"Alice","rewards":[{"tierLevel":"bronze","description":"Bronze reward","minAmountCents":1000,"stock":1}]}'

# 2. Approve campaign
curl -X POST http://localhost:3000/api/admin/campaigns/2/approve

# 3. Contribute with reward tier (stock decrements to 0)
curl -X POST http://localhost:3000/api/campaigns/2/contributions \
  -H "Content-Type: application/json" \
  -d '{"contributorName":"Bob","amountCents":1000,"rewardTierId":1}'

# 4. Try again (should fail - out of stock)
curl -X POST http://localhost:3000/api/campaigns/2/contributions \
  -H "Content-Type: application/json" \
  -d '{"contributorName":"Charlie","amountCents":1000,"rewardTierId":1}'
# Expect: 400 error "This reward is out of stock"
```

### Scenario 5: Campaign Cancellation with Refund (BR-04, BR-06)

```bash
# 1. Create and approve a new campaign
# 2. Contribute less than 50% of goal
# 3. Cancel campaign
curl -X POST http://localhost:3000/api/campaigns/3/cancel \
  -H "Content-Type: application/json" \
  -d '{"creatorName":"Alice"}'

# 4. Verify contributions are refunded
curl "http://localhost:3000/api/contributions/mine?contributorName=Bob"
# Expect: status="refunded" for contributions to this campaign

# 5. Verify reward stock restored
curl http://localhost:3000/api/campaigns/3
# Expect: status="cancelled"
```

### Scenario 6: Dashboard Filters (BR-09)

```bash
# Test each filter
curl "http://localhost:3000/api/campaigns?filter=all"
curl "http://localhost:3000/api/campaigns?filter=closest"
curl "http://localhost:3000/api/campaigns?filter=expiring"
```

**Expected**: Each filter returns campaigns in correct ordering.

### Scenario 7: Contribution History (FR-08)

```bash
curl "http://localhost:3000/api/contributions/mine?contributorName=Bob"
# Expect: list of contributions with campaign titles, amounts, statuses
```

## Cleanup

```bash
dropdb crowdfunding_test
```
