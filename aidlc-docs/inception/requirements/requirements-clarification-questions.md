# Requirements Clarification Questions

I detected contradictions in your responses that need clarification:

---

## Contradiction 1: No Authentication vs User Registration
You indicated "Sin auth" (Q5) but also "Self-service registration where users choose their role" (Q9:A). These are contradictory because registration and role-based access (Creator, Contributor, Admin) require identifying who the user is.

### Clarification Question 1
How should users be identified in the platform?

A) Simple registration (email/password) with no advanced auth features (no OAuth, no MFA) - minimal auth just to identify users
B) No registration at all - users enter a display name per session, no persistent accounts
C) Seed the database with pre-created users and a login screen to select a user (demo mode)
X) Other (please describe after [Answer]: tag below)

[Answer]: B

---

## Contradiction 2: No Real-Time vs PRD Requirements
You indicated "Sin real time" (Q6) but the PRD requires:
- Dashboard updates without page reload when contributions happen (Section 3.4, Criterion 1)
- Celebration animation visible to all users viewing a campaign when it reaches 100% (Section 3.4, Criterion 2)
- Countdown timer updates in real time (Section 3.1)

### Clarification Question 2
How should we handle the PRD's real-time requirements?

A) Remove real-time from PRD scope - dashboard updates only on manual page refresh, no cross-session animations
B) Keep real-time only for countdown timers (client-side), remove cross-session updates
C) Implement real-time as described in the PRD (requires WebSockets or SSE)
X) Other (please describe after [Answer]: tag below)

[Answer]: A
