# Functional Design Plan - Crowdfunding Platform

## Plan Overview
Design detailed business logic, domain entities, and business rules for the crowdfunding platform.

## Design Questions

### Question 1
The PRD uses Spanish for campaign statuses (borrador, activa, financiada, vencida, cancelada, rechazada). What language should be used in the code and database?

A) English statuses (draft, active, funded, expired, cancelled, rejected)
B) Spanish statuses as in the PRD (borrador, activa, financiada, vencida, cancelada, rechazada)
X) Other (please describe after [Answer]: tag below)

[Answer]: A

### Question 2
How should self-contribution prevention work with display names (no auth)?

A) Exact match - "Juan" and "juan" are different users (can contribute to each other's campaigns)
B) Case-insensitive match - "Juan" and "juan" are the same user (cannot contribute to each other)
X) Other (please describe after [Answer]: tag below)

[Answer]: A

### Question 3
What UI styling approach do you prefer for the frontend?

A) Tailwind CSS (utility-first)
B) CSS Modules (scoped styles)
C) A component library (shadcn/ui, MUI, Ant Design)
X) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Execution Plan

- [x] **Step 1**: Define domain entities with attributes and relationships
- [x] **Step 2**: Define business rules and validation logic
- [x] **Step 3**: Define business logic model (state machine, workflows, algorithms)
- [x] **Step 4**: Define frontend component specifications (props, state, interactions)
- [x] **Step 5**: Validate design completeness against PRD acceptance criteria

### Artifacts to Produce
- [x] `domain-entities.md` - Entity definitions, relationships, database schema
- [x] `business-rules.md` - Validation rules, constraints, business policies
- [x] `business-logic-model.md` - State machine, workflows, algorithms
- [x] `frontend-components.md` - Component specs, state, interactions, forms
