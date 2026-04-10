# Requirements Verification Questions

Please answer the following questions to clarify the technical and non-functional aspects of the Crowdfunding Platform. Fill in the letter choice after each `[Answer]:` tag. If none of the options match, choose the last option (Other) and describe your preference.

---

## Question 1
What is the target deployment environment for this platform?

A) Cloud provider (AWS, Azure, GCP) - containerized deployment
B) Self-hosted / VPS (DigitalOcean, Linode, etc.)
C) Platform-as-a-Service (Railway, Render, Fly.io, Heroku)
D) Local development only (no production deployment planned)
X) Other (please describe after [Answer]: tag below)

[Answer]: Railway

## Question 2
What backend language/framework do you prefer?

A) Python with FastAPI
B) Node.js with Express or NestJS
C) Go with standard library or Gin
D) Java/Kotlin with Spring Boot
X) Other (please describe after [Answer]: tag below)

[Answer]: Hono

## Question 3
What frontend framework do you prefer?

A) React (with Next.js or Vite)
B) Vue.js (with Nuxt or Vite)
C) Angular
D) Server-side rendered templates (Jinja2, EJS, etc.)
X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 4
What database technology should be used?

A) PostgreSQL
B) MySQL/MariaDB
C) MongoDB
D) SQLite (development/prototyping only)
X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 5
What authentication mechanism do you prefer?

A) Email/password with JWT tokens
B) Email/password with session-based authentication
C) OAuth2/Social login (Google, GitHub, etc.)
D) A combination of email/password + OAuth2
X) Other (please describe after [Answer]: tag below)

[Answer]: Sin auth

## Question 6
What real-time technology should be used for the dashboard live updates and celebration animations?

A) WebSockets (bidirectional, persistent connection)
B) Server-Sent Events (SSE) (unidirectional, simpler)
C) Polling (periodic HTTP requests - simplest but less real-time)
X) Other (please describe after [Answer]: tag below)

[Answer]: Sin real time

## Question 7
What is the expected scale for this platform?

A) Small - up to 100 concurrent users, hundreds of campaigns
B) Medium - up to 1,000 concurrent users, thousands of campaigns
C) Large - 10,000+ concurrent users, high availability required
D) This is a demo/prototype - scale is not a concern
X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 8
How should the scheduled task for checking expired campaigns (deadline reached) be handled?

A) Background job/cron task that runs periodically (e.g., every minute)
B) Event-driven - check on each request to the campaign
C) Combination - periodic check + on-access check for immediate accuracy
X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 9
Should the platform support user registration (self-service) or will users be pre-created?

A) Self-service registration - anyone can sign up and choose their role (Creator or Contributor)
B) Self-service registration - all users start as Contributors, Creators must be approved
C) Admin creates all users manually
X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 10: Security Extensions
Should security extension rules be enforced for this project?

A) Yes - enforce all SECURITY rules as blocking constraints (recommended for production-grade applications)
B) No - skip all SECURITY rules (suitable for PoCs, prototypes, and experimental projects)
X) Other (please describe after [Answer]: tag below)

[Answer]: N
