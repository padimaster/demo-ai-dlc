# Unit Test Execution

## Backend Unit Tests

### 1. Execute All Backend Tests

```bash
cd backend
npm test
```

### 2. Expected Results

| Test Suite | Tests | Coverage |
|---|---|---|
| reward.service.test.ts | 9 tests | BR-02 (tier validation, ordering, stock, duplicates) |
| campaign.service.test.ts | 7 tests | BR-01 (creation validation: title, description, goal, deadline, creator, rewards) |
| contribution.service.test.ts | 9 tests | BR-03, BR-04, BR-10 (contribution limits, self-contribution, cancellation threshold, funding) |
| admin.service.test.ts | 3 tests | BR-05 (state transitions, terminal states) |

**Total**: 28 tests, 0 failures expected

### 3. Test Coverage Details

**RewardService** (pure validation, no DB):
- Valid single tier, valid multiple tiers, partial tiers
- Reject: >3 tiers, duplicates, wrong ordering, zero stock, zero amount, empty description, invalid level

**CampaignService** (validation only, DB calls will fail without connection):
- Reject: empty title, long title, empty description, zero goal, negative goal, past deadline, empty creator
- Reject: invalid reward ordering

**ContributionService** (business rule assertions):
- Min/max contribution amounts
- Self-contribution detection
- Cancellation threshold (50%)
- Funding detection and overfunding

**AdminService** (state transition rules):
- Valid transitions from draft
- Terminal state immutability

## Frontend Unit Tests

### 1. Execute All Frontend Tests

```bash
cd frontend
npm test
```

### 2. Expected Results

| Test Suite | Tests | Coverage |
|---|---|---|
| ProgressBar.test.tsx | 4 tests | Percentage calculation, dollar display, overfunding cap |
| CountdownTimer.test.tsx | 2 tests | Expired display, future countdown |
| CampaignCard.test.tsx | 4 tests | Title render, contributor count, funded badge, link |
| api.test.ts | 3 tests | Fetch URLs, error handling, POST body |

**Total**: 13 tests, 0 failures expected

### 3. Fix Failing Tests

If tests fail:
1. Review test output in terminal
2. Check if it's a test environment issue (missing jsdom, setup file)
3. Run individual test: `npx vitest run src/__tests__/ProgressBar.test.tsx`
4. Fix and rerun until all pass
