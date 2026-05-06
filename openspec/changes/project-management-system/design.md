## Context

This change defines v1 of a project management personnel assignment system. The approved scope is a Vue 3 + TypeScript + Element Plus frontend and a NestJS + Prisma + PostgreSQL backend. The system is not a calendar-based scheduling engine in v1; it is a project registry plus personnel assignment system with dashboard analytics.

The dashboard must include overview cards, status distribution, priority distribution, a project-name-to-progress line chart, and a project list. The project management module must support full CRUD. Dashboard analytics and list data must stay consistent under the same filters.

Key business constraints already frozen for this change:
- Project manager: exactly one user.
- Software owner: exactly one user.
- Software participants: multiple users.
- Software managers: multiple users.
- The same user may hold multiple roles on the same project.
- Unique business key: project group + project name + release version.
- Status enum: not_started, in_progress, completed.
- Priority enum: high, medium, low.
- Progress: integer 0..100.
- Dates use local date format YYYY-MM-DD in Asia/Shanghai.
- Delete is soft delete; deleted projects are hidden by default.

## Goals / Non-Goals

**Goals:**
- Define a normalized domain model for projects and personnel assignments.
- Define APIs and frontend boundaries for dashboard analytics and project CRUD.
- Guarantee lifecycle consistency across status, progress, and date fields.
- Guarantee filter parity between dashboard widgets and project list.
- Keep v1 implementation simple with a modular monolith architecture.

**Non-Goals:**
- Calendar scheduling, utilization planning, conflict detection, or optimization.
- Authentication, authorization, and role-based access control in this change.
- Real-time updates via WebSocket/SSE.
- Independent management CRUD for users, teams, or project groups.
- Historical analytics beyond current-state dashboard metrics.

## Decisions

### 1. Use a TypeScript modular monolith with REST
**Decision:** Use Vue 3 + TypeScript on the frontend and NestJS + Prisma + PostgreSQL on the backend, exposed through REST APIs.

**Rationale:**
- CRUD-heavy scope with moderate analytics does not justify microservices.
- A relational database fits the entity integrity rules and reporting queries.
- TypeScript on both sides reduces schema drift and implementation friction.

**Alternatives considered:**
- Microservices: rejected as unnecessary complexity for v1.
- GraphQL BFF: rejected because current data shapes are stable and REST is sufficient.
- CQRS/read models: deferred until data volume proves the need.

### 2. Normalize personnel relationships with ProjectAssignment
**Decision:** Store project-person-role relationships in a dedicated assignment model instead of denormalized string fields.

**Rationale:**
- Enables filtering, validation, and reporting by role.
- Supports exact-one and multi-value role semantics.
- Allows the same user to hold multiple roles while enforcing uniqueness on project + user + role.

**Alternatives considered:**
- Store names directly on Project: rejected because it breaks integrity and filtering.
- Separate tables per role: rejected because it increases schema complexity without benefit in v1.

### 3. Use a composite dashboard endpoint
**Decision:** Expose one dashboard summary endpoint that returns overview cards, status distribution, priority distribution, and progress series together.

**Rationale:**
- The dashboard loads all widgets together.
- Reduces frontend request orchestration and simplifies cache invalidation.
- Makes filter parity easier to guarantee because all widgets are derived from one request context.

**Alternatives considered:**
- Separate endpoints per widget: possible, but increases drift risk and request overhead.

### 4. Shared filter semantics across dashboard and list
**Decision:** Dashboard widgets and the project list SHALL use the same filter model.

**Rationale:**
- Prevents users from seeing card counts that do not match the visible list.
- Makes analytics behavior predictable and testable.

**Alternatives considered:**
- Global dashboard with independent list filters: rejected because it causes visible inconsistency.

### 5. Lifecycle rules are enforced server-side
**Decision:** Enforce status/progress/date invariants in backend validation and persistence logic, with frontend validation as convenience only.

**Rationale:**
- Prevents invalid data from API clients or bypassed UI flows.
- Keeps dashboard analytics trustworthy.

**Alternatives considered:**
- Frontend-only validation: rejected as insufficient.

### 6. Use optimistic concurrency control
**Decision:** Use a dedicated `rowVersion` field for concurrency checks and keep business release version in `releaseVersion`.

**Rationale:**
- Prevents silent overwrite during concurrent edits.
- Avoids semantic collision between business versioning and technical locking.

**Alternatives considered:**
- Last-write-wins: rejected because it risks data loss for assignment and progress edits.

## Risks / Trade-offs

- [Progress line chart by project name may become unreadable with many projects] → Limit the default series to 20 projects sorted by updated time, and disambiguate duplicate names with release version.
- [Soft delete hides data from analytics by default] → Keep explicit include-deleted behavior out of v1 and document hidden-by-default semantics clearly.
- [Reference data is required but not managed in this change] → Define lookup-only dependency and keep the interfaces stable for future dedicated management modules.
- [No auth in v1 leaves access control unspecified] → Keep auth out of this change and avoid embedding any permission-specific behavior in the current specs.
- [Large joined list queries may degrade] → Use service-side pagination, targeted indexes, and optimized read DTOs; postpone heavier read-model patterns.

## Migration Plan

- No live migration is required because the workspace does not contain an existing implementation.
- Create schema from scratch for projects, assignments, users, teams, and project groups.
- Seed or integrate reference data only as needed for local development and testing.
- If rollback is needed during implementation, revert the new modules and schema migration as a unit.

## Open Questions

- None for this planning phase. All decision points required for v1 implementation have been frozen for this change.
