## ADDED Requirements

### Requirement: System manages projects with normalized personnel assignments
The system SHALL manage projects as first-class records and SHALL store personnel relationships through normalized role assignments instead of denormalized text fields.

#### Scenario: Project stores assignment roles separately from project fields
- **WHEN** a project is created or updated
- **THEN** project personnel data is persisted as structured role assignments linked to the project

### Requirement: Project CRUD supports required business fields
The system SHALL support create, read, update, and soft delete operations for projects with the following fields: project group, project name, responsible team, project manager, software owner, software participants, software managers, priority, release version, current status, current progress, planned start date, planned end date, actual start date, actual end date, and remark.

#### Scenario: Create project with valid required fields
- **WHEN** the client submits a valid project creation request
- **THEN** the system creates the project and returns its persisted representation

#### Scenario: Read project detail
- **WHEN** the client requests an existing non-deleted project by ID
- **THEN** the system returns all project fields and structured personnel assignments

#### Scenario: Update project
- **WHEN** the client submits a valid update for an existing non-deleted project
- **THEN** the system persists the changes and returns the updated representation

#### Scenario: Soft delete project
- **WHEN** the client deletes an existing project
- **THEN** the system soft deletes the project and hides it from default list, detail, and dashboard queries

### Requirement: Project persistence model uses canonical entities and fields
The system SHALL persist project management data through canonical entities named `Project`, `ProjectAssignment`, `ProjectGroup`, `Team`, and `User`. `Project` SHALL contain `id`, `projectGroupId`, `responsibleTeamId`, `projectName`, `releaseVersion`, `priority`, `status`, `progress`, `plannedStartDate`, `plannedEndDate`, `actualStartDate`, `actualEndDate`, `remark`, `rowVersion`, `createdAt`, `updatedAt`, and `deletedAt`. `ProjectAssignment` SHALL contain `id`, `projectId`, `userId`, `role`, and `createdAt`. `ProjectGroup` SHALL contain `id`, `name`, `createdAt`, and `updatedAt`. `Team` SHALL contain `id`, `name`, `createdAt`, and `updatedAt`. `User` SHALL contain `id`, `displayName`, `createdAt`, and `updatedAt`.

#### Scenario: Project persistence fields are stable
- **WHEN** implementation defines the canonical persistence model for project records
- **THEN** `Project` uses the approved scalar fields, reference foreign keys, timestamps, soft-delete field, and concurrency field without renaming or splitting those concepts across multiple writable entities

#### Scenario: Reference-data models stay minimal in v1
- **WHEN** implementation defines `ProjectGroup`, `Team`, and `User`
- **THEN** each reference-data model stays limited to the approved minimal identity and label-bearing fields required for lookup and relation integrity in v1

### Requirement: Project uniqueness uses business composite key
The system SHALL enforce project uniqueness by the combination of project group, project name, and release version.

#### Scenario: Reject duplicate business key
- **WHEN** the client creates or updates a project to a combination of project group, project name, and release version that already exists on another non-deleted project
- **THEN** the system rejects the request with a validation error

### Requirement: Project persistence enforces canonical uniqueness and indexing
The system SHALL enforce project business-key uniqueness only across non-deleted rows, SHALL enforce assignment uniqueness on `(projectId, userId, role)`, and SHALL index `updatedAt` plus high-frequency project filter fields used by project list and dashboard queries.

#### Scenario: Soft-deleted project does not block canonical business-key reuse
- **WHEN** a previously deleted project has the same project group, project name, and release version as a new project submission
- **THEN** the persistence layer allows the new non-deleted project to be stored because business-key uniqueness applies only to active rows

#### Scenario: Duplicate project assignment tuple is rejected by persistence constraints
- **WHEN** implementation attempts to store two assignments with the same `projectId`, `userId`, and `role`
- **THEN** the persistence layer rejects the duplicate tuple under the canonical assignment uniqueness rule

#### Scenario: Canonical query fields are indexed
- **WHEN** implementation creates the persistence schema
- **THEN** it includes indexes that support canonical sorting by `updatedAt` and high-frequency filtering by project group, responsible team, status, and priority

### Requirement: Personnel roles enforce cardinality and uniqueness
The system SHALL enforce exactly one project manager and exactly one software owner for each project, while allowing multiple software participants and multiple software managers. The same user MAY hold multiple roles on the same project, but the tuple of project, user, and role MUST be unique.

#### Scenario: Accept valid mixed assignment set
- **WHEN** a project contains exactly one project manager, exactly one software owner, and zero or more participants and software managers without duplicate project-user-role tuples
- **THEN** the system accepts the assignment set

#### Scenario: Reject duplicate assignment role tuple
- **WHEN** the client submits duplicate assignments with the same project, user, and role
- **THEN** the system rejects the request with a validation error

#### Scenario: Reject missing singleton role
- **WHEN** the client submits a project without a project manager or without a software owner
- **THEN** the system rejects the request with a validation error

### Requirement: Project status, progress, and actual dates remain consistent
The system SHALL enforce the following lifecycle rules: `not_started` requires progress 0; `in_progress` requires progress between 1 and 99 inclusive; `completed` requires progress 100. `in_progress` and `completed` require actual start date. `completed` also requires actual end date.

#### Scenario: Valid not-started project
- **WHEN** a project is submitted with status `not_started`
- **THEN** the system accepts it only if progress is 0

#### Scenario: Valid in-progress project
- **WHEN** a project is submitted with status `in_progress`
- **THEN** the system accepts it only if progress is between 1 and 99 inclusive and actual start date is present

#### Scenario: Valid completed project
- **WHEN** a project is submitted with status `completed`
- **THEN** the system accepts it only if progress is 100 and both actual start date and actual end date are present

#### Scenario: Reject inconsistent lifecycle state
- **WHEN** a project is submitted with status, progress, or actual dates that violate lifecycle rules
- **THEN** the system rejects the request with a validation error

### Requirement: Project date fields use local date semantics
The system SHALL represent planned and actual dates as local dates in `YYYY-MM-DD` format under the Asia/Shanghai business timezone semantics.

#### Scenario: Accept ordered planned dates
- **WHEN** planned start date is earlier than or equal to planned end date
- **THEN** the system accepts the planned date range

#### Scenario: Reject reversed actual dates
- **WHEN** actual start date is later than actual end date
- **THEN** the system rejects the request with a validation error

### Requirement: Project list supports service-side query controls
The system SHALL support service-side pagination, sorting, keyword search, and structured filters for project group, team, project manager, software owner, status, and priority.

#### Scenario: Default project list query
- **WHEN** the client requests the project list without explicit query parameters
- **THEN** the system returns page size 20 sorted by `updatedAt` descending

#### Scenario: Filtered project list query
- **WHEN** the client requests the project list with supported filters
- **THEN** the system returns only matching non-deleted projects with correct total count metadata

### Requirement: Project updates are concurrency-safe
The system SHALL protect project updates with optimistic concurrency control using a dedicated `rowVersion` field.

#### Scenario: Accept update with current row version
- **WHEN** the client updates a project using the latest rowVersion
- **THEN** the system persists the changes and advances the stored rowVersion

#### Scenario: Reject stale concurrent update
- **WHEN** two conflicting updates are attempted using the same stale rowVersion
- **THEN** the system allows at most one update to succeed and rejects the stale request with a concurrency error

### Requirement: Project concurrency uses canonical row-version semantics
The system SHALL store `rowVersion` as an integer field on `Project`. New projects SHALL start with `rowVersion = 1`, and each successful update SHALL increment `rowVersion` by exactly 1.

#### Scenario: New project starts with canonical row version
- **WHEN** a project is created successfully
- **THEN** its stored `rowVersion` is initialized to `1`

#### Scenario: Successful update increments row version by one
- **WHEN** a project update succeeds under the canonical concurrency contract
- **THEN** the stored `rowVersion` advances by exactly `1` from the previous persisted value

### Requirement: Reference data is available for project editing
The system SHALL provide lookup data for project groups, teams, and users so the client can populate project create and edit forms.

#### Scenario: Load reference data for form selection
- **WHEN** the client opens project creation or editing flows
- **THEN** the system can return selectable project groups, teams, and users for the form

### Requirement: Project management APIs use canonical REST routes
The system SHALL expose project management capabilities through stable REST routes: `GET /projects`, `POST /projects`, `GET /projects/{projectId}`, `PATCH /projects/{projectId}`, `DELETE /projects/{projectId}`, `GET /project-groups`, `GET /teams`, and `GET /users`.

#### Scenario: Project collection route is stable
- **WHEN** a client needs list or create behavior for projects
- **THEN** it uses `GET /projects` for list queries and `POST /projects` for creation

#### Scenario: Project item route is stable
- **WHEN** a client needs detail, update, or delete behavior for one project
- **THEN** it uses `GET /projects/{projectId}`, `PATCH /projects/{projectId}`, and `DELETE /projects/{projectId}`

#### Scenario: Reference lookup routes are stable
- **WHEN** a client needs project group, team, or user lookup data
- **THEN** it uses `GET /project-groups`, `GET /teams`, and `GET /users` instead of relying on embedded lookup payloads from unrelated project mutation endpoints

### Requirement: Project queries use a canonical single-value filter and paging contract
The system SHALL expose project list queries through a canonical query contract using `page`, `pageSize`, `sortBy`, `sortOrder`, `keyword`, `projectGroupId`, `responsibleTeamId`, `projectManagerUserId`, `softwareOwnerUserId`, `status`, and `priority`. Defaults SHALL be `page=1`, `pageSize=20`, `sortBy=updatedAt`, and `sortOrder=desc`. All filters in this contract SHALL be single-value filters in v1. Supported `sortBy` values SHALL be `updatedAt`, `projectName`, `releaseVersion`, `priority`, `status`, `plannedStartDate`, and `plannedEndDate`. Empty-string query values SHALL be treated as omitted.

#### Scenario: Canonical query defaults are applied
- **WHEN** the client omits paging and sorting parameters on `GET /projects`
- **THEN** the service applies `page=1`, `pageSize=20`, `sortBy=updatedAt`, and `sortOrder=desc`

#### Scenario: Keyword search scope is stable
- **WHEN** the client provides `keyword` on `GET /projects`
- **THEN** the service matches the keyword against project name, release version, and remark fields using the same semantics for every project list request

#### Scenario: Empty-string filters are ignored deterministically
- **WHEN** the client sends an empty string for a supported canonical filter
- **THEN** the service treats that filter as omitted instead of filtering by an empty value

#### Scenario: Unsupported query controls are rejected with bad-request semantics
- **WHEN** the client provides unsupported sort fields or unknown filter keys
- **THEN** the service rejects the request with a `400 Bad Request` validation error instead of silently ignoring the unsupported query controls

### Requirement: Project write and read DTOs use canonical shapes
The system SHALL use canonical request and response shapes for project create, update, detail, and list flows. Create requests SHALL include `projectGroupId`, `responsibleTeamId`, `projectName`, `releaseVersion`, `priority`, `status`, `progress`, `plannedStartDate`, `plannedEndDate`, `actualStartDate`, `actualEndDate`, `remark`, and an `assignments` object containing `projectManagerUserId`, `softwareOwnerUserId`, `softwareParticipantUserIds`, and `softwareManagerUserIds`. Update requests SHALL use `PATCH /projects/{projectId}` with a complete editable payload, SHALL include `rowVersion`, and SHALL reuse the same canonical business fields as create requests. Project detail responses SHALL include stable `id` and `rowVersion` values, canonical scalar fields, `projectGroup` and `responsibleTeam` objects shaped as `{ id, label }`, structured assignments with display-friendly user objects shaped as `{ id, label }`, and `createdAt` plus `updatedAt`. Project list responses SHALL use `{ page, pageSize, total, items }`, and each row SHALL be flattened for table rendering with `id`, `rowVersion`, `projectName`, `releaseVersion`, `projectGroupLabel`, `responsibleTeamLabel`, `projectManagerLabel`, `softwareOwnerLabel`, `priority`, `status`, `progress`, planned and actual dates, and `updatedAt`.

#### Scenario: Create payload uses grouped assignment fields
- **WHEN** the client creates a project
- **THEN** the request payload groups personnel inputs under `assignments.projectManagerUserId`, `assignments.softwareOwnerUserId`, `assignments.softwareParticipantUserIds`, and `assignments.softwareManagerUserIds`

#### Scenario: Update payload uses complete editable semantics
- **WHEN** the client updates an existing project through `PATCH /projects/{projectId}`
- **THEN** the request payload includes the current `rowVersion` together with the full canonical editable field set instead of a sparse partial patch document

#### Scenario: Detail response shape is stable and display-friendly
- **WHEN** the client reads one project through `GET /projects/{projectId}`
- **THEN** the response contains stable `id`, `rowVersion`, canonical scalar fields, `{ id, label }` reference objects, structured assignment objects, and timestamp metadata required for detail rendering

#### Scenario: List response shape is stable and flattened
- **WHEN** the client reads `GET /projects`
- **THEN** the response uses `{ page, pageSize, total, items }` and each item contains the canonical flattened row projection required for project list tables and row actions

### Requirement: Project dates are serialized as local-date strings
The system SHALL serialize all planned and actual project dates as `YYYY-MM-DD` strings or `null` in API requests and responses, without timestamps or timezone offsets.

#### Scenario: API accepts canonical local-date strings
- **WHEN** the client submits planned or actual dates in `YYYY-MM-DD` format
- **THEN** the service accepts them as local-date values under the project date contract

#### Scenario: Timestamp date payloads are rejected
- **WHEN** the client submits project dates with time-of-day or timezone information
- **THEN** the service rejects the request with a validation error because project dates use local-date semantics only

### Requirement: Project mutations return structured domain errors with canonical status tiers
The system SHALL return structured project-domain errors using a stable error envelope with `code`, `message`, and optional `fieldErrors` or `details`. Validation failures SHALL use field-level entries shaped as `{ field, message }`, where `field` uses dot-path notation. Query or payload shape errors SHALL use `400 Bad Request`. Missing or soft-deleted resources SHALL use `404 Not Found`. Duplicate business key conflicts and stale `rowVersion` conflicts SHALL use `409 Conflict`. Lifecycle, cardinality, and date-ordering business validation failures SHALL use `422 Unprocessable Entity`. Concurrency failures SHALL include the latest `currentRowVersion` in `details`.

#### Scenario: Duplicate business key returns conflict status and field-level details
- **WHEN** the client submits a project whose business key collides with another non-deleted project
- **THEN** the service returns `409 Conflict` with a stable error `code`, a human-readable `message`, and field-level entries that point to the conflicting business-key fields

#### Scenario: Lifecycle validation returns unprocessable-entity status and field-level details
- **WHEN** the client submits status, progress, or date values that violate lifecycle rules
- **THEN** the service returns `422 Unprocessable Entity` with field-level entries for the offending fields instead of a generic unstructured failure

#### Scenario: Stale update returns recoverable concurrency details
- **WHEN** the client submits an update with a stale `rowVersion`
- **THEN** the service returns `409 Conflict` with a stable `code`, a human-readable `message`, and `details.currentRowVersion` so the client can refresh and retry deliberately

#### Scenario: Soft-deleted resources are hidden as not-found
- **WHEN** the client requests a project that has been soft deleted
- **THEN** the service returns `404 Not Found` instead of exposing deleted data through the canonical project routes

### Requirement: Reference lookup APIs use canonical option DTOs
The system SHALL expose project group, team, and user lookups through collection responses shaped as `{ page, pageSize, total, items }`, where each item uses the minimal canonical option DTO `{ id, label }`. Lookup endpoints SHALL accept `page` and `pageSize`, and MAY accept `keyword` for searchable selectors.

#### Scenario: Lookup responses use canonical option items
- **WHEN** the client reads `GET /project-groups`, `GET /teams`, or `GET /users`
- **THEN** each response item exposes stable `id` and `label` fields suitable for form selectors

#### Scenario: Lookup search semantics are stable
- **WHEN** the client provides `keyword`, `page`, or `pageSize` to a lookup endpoint
- **THEN** the service applies the same canonical lookup query semantics and returns deterministic paging metadata
