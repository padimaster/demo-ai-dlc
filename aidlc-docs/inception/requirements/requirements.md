# Requirements Document - Plataforma de Crowdfunding

## Intent Analysis
- **User Request**: Build a crowdfunding platform where users create campaigns with funding goals and deadlines, and others contribute simulated money
- **Request Type**: New Project (Greenfield)
- **Scope**: System-wide - campaigns, contributions, rewards, dashboard, admin moderation
- **Complexity**: Moderate (simplified from PRD - no auth, no real-time)

---

## Tech Stack Decisions
| Component | Choice | Notes |
|---|---|---|
| Backend | Hono (Node.js) | Lightweight, fast web framework |
| Frontend | React (with Vite) | SPA with client-side routing |
| Database | PostgreSQL | Relational, deployed on Railway |
| Deployment | Railway | PaaS deployment |
| Authentication | None | Session-based display names only |
| Real-time | None | Manual page refresh |

---

## PRD Deviations

The following PRD requirements have been explicitly excluded or modified by the user:

| PRD Requirement | Deviation | Reason |
|---|---|---|
| Real-time dashboard updates (Section 3.4, Criterion 1) | Removed - manual page refresh | User decision: "Sin real time" |
| Cross-session celebration animation (Section 3.4, Criterion 2) | Removed - celebration shown only to user who triggers the funding | User decision |
| Countdown timer in real-time (Section 3.1) | Client-side countdown only (no server push) | User decision |
| User authentication (Sections 2, 3.2) | No persistent accounts - display name per session | User decision: "Sin auth" |
| Role-based access control (Section 2) | Simplified - anyone can act as any role within a session | No auth means no enforced role separation |

---

## Functional Requirements

### FR-01: User Identification
- Users enter a display name when accessing the platform (no registration, no passwords)
- Display name is stored in the browser session (cookie or localStorage)
- No persistent user accounts
- Users can act as Creator, Contributor, or access Admin panel freely
- Admin access via a dedicated route (e.g., `/admin`)

### FR-02: Campaign Management
- **Create**: Any user can create a campaign with:
  - Title (required, 1-100 characters)
  - Description (required, 1-2,000 characters)
  - Image URL (optional, placeholder if not provided)
  - Funding goal in USD (required, > $0)
  - Deadline (required, must be in the future)
  - Creator identified by display name
- **State Machine**: Borrador -> Activa (admin approval) / Rechazada
  - Activa -> Financiada (goal reached) / Vencida (deadline passed) / Cancelada (creator cancels, < 50% funded)
  - All terminal states are irreversible
- **Cancellation**: Creator can cancel only if < 50% funded
- **No editing** once campaign is created

### FR-03: Contributions (Aportes)
- Any user can contribute $1 - $10,000 to active campaigns
- A user cannot contribute to a campaign they created (matched by display name)
- Multiple contributions to the same campaign are allowed
- Each contribution records: contributor display name, amount, timestamp
- All amounts stored in cents (integers) to avoid floating-point errors
- If campaign is cancelled or expires, all contributions are marked as "refunded"
- Contributions that push total beyond the goal are accepted (can exceed goal)

### FR-04: Reward Tiers (Recompensas)
- Creator can define up to 3 reward tiers: Bronze, Silver, Gold
- Each tier has: description, minimum contribution amount, stock quantity
- Price ordering enforced: Bronze < Silver < Gold
- Stock decremented atomically on contribution
- Stock restored on refund (campaign cancellation or expiration)
- Contributor can contribute without selecting a reward tier
- Out-of-stock rewards cannot be selected

### FR-05: Public Dashboard
- Displays all campaigns in "Activa" and "Financiada" states
- Each campaign card shows: title, image, progress bar (%), amount raised, goal, contributor count, time remaining
- **Filters**:
  - All (chronological, newest first)
  - Closest to goal (highest % first)
  - Expiring soon (least time remaining first)
- Countdown timer calculated client-side from deadline
- Celebration animation shown locally when a contribution triggers funding (100%)
- **No cross-session updates** - users refresh page to see latest data

### FR-06: Admin Panel
- Accessible via dedicated route (e.g., `/admin`)
- Lists all campaigns in "Borrador" (pending approval) state
- Admin can approve (Borrador -> Activa) or reject (Borrador -> Rechazada) campaigns
- Admin cannot create campaigns or contribute

### FR-07: Campaign Expiration
- Background job/cron checks for expired campaigns periodically
- Campaigns past their deadline that haven't reached 100% are marked "Vencida"
- All contributions for expired campaigns are marked "refunded"
- Reward stock restored for refunded contributions

### FR-08: Contribution History
- Users can view contributions made under their display name
- Shows: campaign title, amount, date, status (confirmed/refunded), reward tier (if any)

---

## Non-Functional Requirements

### NFR-01: Scale
- Small scale: up to 100 concurrent users, hundreds of campaigns
- Single instance deployment sufficient

### NFR-02: Performance
- Page load time < 3 seconds
- API response time < 500ms for standard operations

### NFR-03: Data Integrity
- Monetary amounts stored as integers (cents)
- Reward stock decremented atomically (prevent overselling)
- Campaign state transitions enforced at database level

### NFR-04: Security Extensions
- **Disabled** - Security extension rules are not enforced for this project (demo/prototype)

---

## Architectural Considerations
- **Monorepo**: Single repository with backend and frontend
- **API-first**: Backend exposes REST API, frontend consumes it
- **No authentication middleware**: Display name stored client-side
- **No WebSocket/SSE infrastructure**: Simpler deployment, manual refresh
- **Background job**: Periodic task to expire campaigns (cron or in-process scheduler)
