# Business Logic Model

## Campaign State Machine

```
                    +----------+
                    |  DRAFT   |
                    +----+-----+
                         |
              +----------+----------+
              v                     v
        +----------+         +----------+
        |  ACTIVE  |         | REJECTED |
        +--+---+---+         +----------+
           |   |           (terminal)
     +-----+   +------+
     v                 v
+----------+    +-----------+
|  FUNDED  |    | CANCELLED |
+----------+    +-----------+
(terminal)      (terminal)
     ^
     | (or if expires without reaching goal)
     |
+----------+
| EXPIRED  |
+----------+
(terminal)
```

### Transition Table

| From | To | Trigger | Condition | Side Effects |
|---|---|---|---|---|
| draft | active | Admin.approve(id) | Campaign exists, status = draft | None |
| draft | rejected | Admin.reject(id) | Campaign exists, status = draft | None |
| active | funded | System (on contribution) | total_raised_cents >= goal_cents | None |
| active | expired | System (cron job) | now() > deadline AND total_raised_cents < goal_cents | Refund all contributions, restore reward stock |
| active | cancelled | Creator.cancel(id) | total_raised_cents < 50% of goal_cents | Refund all contributions, restore reward stock |

---

## Workflow: Create Campaign

```
1. Validate input (BR-01)
2. IF rewards provided:
   a. Validate reward tiers (BR-02)
3. Insert campaign with status = "draft"
4. IF rewards provided:
   a. Insert reward tiers linked to campaign
5. Return created campaign
```

## Workflow: Create Contribution

```
1. Fetch campaign by ID
2. Validate campaign status = "active" (BR-03c)
3. Validate contributor != creator (exact match) (BR-03d)
4. Validate amount: 100 <= amount_cents <= 1000000 (BR-03a, BR-03b)
5. IF reward tier selected:
   a. Validate amount >= tier.min_amount_cents (BR-03e)
   b. Atomically decrement stock (BR-07)
   c. IF stock update affected 0 rows -> reject "out of stock" (BR-03f)
6. Insert contribution with status = "confirmed"
7. Update campaign: total_raised_cents += amount_cents, contributor_count += 1
8. IF total_raised_cents >= goal_cents:
   a. Update campaign status = "funded" (BR-05c)
   b. Return { funded: true } to trigger celebration
9. Return created contribution
```

**Atomicity**: Steps 6-8 should execute within a database transaction to ensure consistency.

## Workflow: Cancel Campaign

```
1. Fetch campaign by ID
2. Validate status = "active" (BR-04b)
3. Validate creator_name matches request (BR-04a)
4. Validate total_raised_cents < (goal_cents * 0.5) (BR-04c)
5. Update campaign status = "cancelled"
6. Refund all contributions (BR-06):
   a. UPDATE contributions SET status = 'refunded' WHERE campaign_id = id
   b. For each refunded contribution with reward_tier_id:
      - UPDATE reward_tiers SET stock = stock + 1 WHERE id = reward_tier_id
7. Return updated campaign
```

## Workflow: Expire Campaigns (Cron Job)

```
1. Find all campaigns WHERE status = 'active' AND deadline < now()
2. For each expired campaign:
   a. Update campaign status = "expired"
   b. Refund all contributions (same as cancel step 6)
3. Log number of campaigns expired
```

**Schedule**: Runs every 60 seconds via node-cron.

## Workflow: Admin Approve/Reject

```
Approve:
1. Fetch campaign by ID
2. Validate status = "draft"
3. Update status = "active"

Reject:
1. Fetch campaign by ID
2. Validate status = "draft"
3. Update status = "rejected"
```

## Workflow: Dashboard Listing

```
1. Fetch campaigns WHERE status IN ('active', 'funded')
2. Apply filter ordering:
   - "all": ORDER BY created_at DESC
   - "closest": ORDER BY (total_raised_cents::float / goal_cents) DESC
   - "expiring": WHERE status = 'active' ORDER BY deadline ASC
3. Apply pagination (page, limit)
4. For each campaign, compute:
   - percent_funded = floor(total_raised_cents * 100 / goal_cents)
   - time_remaining = deadline - now() (computed client-side)
5. Return campaigns with computed fields
```
