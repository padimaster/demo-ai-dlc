# Application Design Plan

## Plan Overview
Design the component architecture for the Crowdfunding Platform (Hono + React + PostgreSQL).

## Design Questions

Before generating artifacts, please answer these architecture questions:

### Question 1
What backend architecture pattern do you prefer?

A) Layered (Controller -> Service -> Repository) - clear separation of concerns
B) Flat handlers - route handlers directly access the database (simpler, fewer files)
X) Other (please describe after [Answer]: tag below)

[Answer]: feature oriented

### Question 2
How should the project be organized?

A) Monorepo with separate `backend/` and `frontend/` directories
B) Single directory with Hono serving the React build as static files
X) Other (please describe after [Answer]: tag below)

[Answer]: A

### Question 3
What ORM or database access layer do you prefer for PostgreSQL?

A) Drizzle ORM (lightweight, TypeScript-first, SQL-like)
B) Prisma (schema-first, auto-generated client)
C) Raw SQL with a query builder (e.g., Kysely)
D) Raw SQL with pg driver directly
X) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Design Execution Plan

After questions are answered, the following artifacts will be generated:

- [x] **Step 1**: Define backend components (controllers/handlers, services, repositories)
- [x] **Step 2**: Define frontend components (pages, shared components)
- [x] **Step 3**: Define component methods and interfaces
- [x] **Step 4**: Define service layer orchestration
- [x] **Step 5**: Map component dependencies and data flow
- [x] **Step 6**: Generate consolidated application design document

### Artifacts to Produce
- [x] `components.md` - Component definitions and responsibilities
- [x] `component-methods.md` - Method signatures and interfaces
- [x] `services.md` - Service definitions and orchestration
- [x] `component-dependency.md` - Dependencies and data flow
- [x] `application-design.md` - Consolidated design document
