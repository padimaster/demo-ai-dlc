# Business Rules

## BR-01: Campaign Creation Validation

| Rule | Constraint | Error Message |
|---|---|---|
| BR-01a | Title is required, 1-100 characters | "Title is required (1-100 characters)" |
| BR-01b | Description is required, 1-2000 characters | "Description is required (1-2000 characters)" |
| BR-01c | Goal must be > $0 (> 0 cents) | "Goal must be greater than $0" |
| BR-01d | Deadline must be in the future | "Deadline must be a future date" |
| BR-01e | Image URL is optional; if provided, must be a valid URL | "Invalid image URL" |
| BR-01f | Creator name is required | "Creator name is required" |

## BR-02: Reward Tier Validation

| Rule | Constraint | Error Message |
|---|---|---|
| BR-02a | Maximum 3 tiers per campaign | "Maximum 3 reward tiers allowed" |
| BR-02b | Each tier needs description (1-500 chars) | "Reward description is required" |
| BR-02c | min_amount_cents must be > 0 | "Minimum amount must be greater than $0" |
| BR-02d | stock must be >= 1 at creation | "Stock must be at least 1" |
| BR-02e | Price ordering: bronze < silver < gold | "Reward tiers must be ordered: Bronze < Silver < Gold" |
| BR-02f | Partial tiers allowed (1 or 2 tiers OK) but ordering must hold among defined tiers | "Defined tiers must maintain price ordering" |
| BR-02g | Tier levels must be unique per campaign | "Duplicate tier levels not allowed" |

## BR-03: Contribution Validation

| Rule | Constraint | Error Message |
|---|---|---|
| BR-03a | Amount minimum: $1 (100 cents) | "Minimum contribution is $1" |
| BR-03b | Amount maximum: $10,000 (1,000,000 cents) | "Maximum contribution is $10,000" |
| BR-03c | Campaign must be in "active" status | "Campaign is not accepting contributions" |
| BR-03d | Contributor cannot be campaign creator (exact name match) | "You cannot contribute to your own campaign" |
| BR-03e | If reward tier selected, amount >= tier min_amount_cents | "Amount does not meet the minimum for this reward tier" |
| BR-03f | If reward tier selected, stock must be > 0 | "This reward is out of stock" |

## BR-04: Campaign Cancellation

| Rule | Constraint | Error Message |
|---|---|---|
| BR-04a | Only the creator can cancel (exact name match) | "Only the campaign creator can cancel" |
| BR-04b | Campaign must be in "active" status | "Only active campaigns can be cancelled" |
| BR-04c | total_raised_cents must be < 50% of goal_cents | "Cannot cancel a campaign with 50% or more funded" |

## BR-05: Campaign State Transitions

| Rule | Constraint |
|---|---|
| BR-05a | draft -> active: Admin approval only |
| BR-05b | draft -> rejected: Admin rejection only |
| BR-05c | active -> funded: System triggers when total_raised_cents >= goal_cents |
| BR-05d | active -> expired: System triggers when deadline passed and not funded |
| BR-05e | active -> cancelled: Creator triggers when < 50% funded |
| BR-05f | All terminal states (funded, expired, cancelled, rejected) are irreversible |
| BR-05g | No transitions allowed from terminal states |

## BR-06: Refund Processing

| Rule | Constraint |
|---|---|
| BR-06a | On cancel or expire: ALL contributions for the campaign change to "refunded" |
| BR-06b | On refund: reward tier stock is restored (+1 per refunded contribution with a reward) |
| BR-06c | Refund is automatic and immediate upon state transition |

## BR-07: Stock Atomicity

| Rule | Constraint |
|---|---|
| BR-07a | Stock decrement must be atomic (database-level) to prevent overselling |
| BR-07b | Use `UPDATE ... SET stock = stock - 1 WHERE stock > 0 RETURNING stock` pattern |
| BR-07c | If atomic update affects 0 rows, the reward is out of stock |

## BR-08: Monetary Amounts

| Rule | Constraint |
|---|---|
| BR-08a | All amounts stored as integers (cents) in the database |
| BR-08b | Frontend converts dollars to cents for API calls |
| BR-08c | Frontend converts cents to dollars for display (amount / 100) |
| BR-08d | No floating-point arithmetic on monetary values |

## BR-09: Dashboard Filtering

| Rule | Constraint |
|---|---|
| BR-09a | Dashboard shows only "active" and "funded" campaigns |
| BR-09b | Filter "all": ORDER BY created_at DESC |
| BR-09c | Filter "closest": ORDER BY (total_raised_cents::float / goal_cents) DESC |
| BR-09d | Filter "expiring": ORDER BY deadline ASC (only active campaigns) |

## BR-10: Campaign Funding

| Rule | Constraint |
|---|---|
| BR-10a | Campaign is funded when total_raised_cents >= goal_cents |
| BR-10b | Contributions that exceed the goal are accepted (can overfund) |
| BR-10c | If deadline expires at the same moment as funding: funded status wins |
| BR-10d | Celebration animation triggers locally for the contributor who causes funding |
