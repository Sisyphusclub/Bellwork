## ADDED Requirements

### Requirement: Dashboard summary uses shared project filters
The system SHALL provide a dashboard summary view and API that use the same filter model as the project list. The dashboard summary SHALL be calculated only from non-deleted projects visible under the active filter set.

#### Scenario: Unfiltered dashboard summary
- **WHEN** the user opens the dashboard without any filter
- **THEN** the system returns summary data calculated from all non-deleted projects

#### Scenario: Filtered dashboard summary matches filtered list scope
- **WHEN** the user applies the same filter set to dashboard widgets and the project list
- **THEN** the dashboard summary is calculated from exactly the same visible project scope as the list

### Requirement: Dashboard overview provides four project metrics
The system SHALL provide four overview metrics on the dashboard: total projects, in-progress projects, completed projects, and high-priority projects.

#### Scenario: Overview metrics are returned successfully
- **WHEN** the dashboard summary is requested
- **THEN** the response includes totalProjects, inProgressProjects, completedProjects, and highPriorityProjects

#### Scenario: Empty dataset overview
- **WHEN** there are no non-deleted projects in the current filter scope
- **THEN** all four overview metrics are returned as 0

### Requirement: Dashboard provides project status distribution
The system SHALL provide a status distribution dataset grouped by `not_started`, `in_progress`, and `completed`.

#### Scenario: Status distribution uses exhaustive status buckets
- **WHEN** the dashboard summary is requested
- **THEN** the response includes counts for `not_started`, `in_progress`, and `completed`

#### Scenario: Status distribution conserves visible project count
- **WHEN** the dashboard summary is returned
- **THEN** the sum of all status bucket counts equals totalProjects for the same filter scope

### Requirement: Dashboard provides project priority distribution
The system SHALL provide a priority distribution dataset grouped by `high`, `medium`, and `low`.

#### Scenario: Priority distribution uses exhaustive priority buckets
- **WHEN** the dashboard summary is requested
- **THEN** the response includes counts for `high`, `medium`, and `low`

#### Scenario: Priority distribution conserves visible project count
- **WHEN** the dashboard summary is returned
- **THEN** the sum of all priority bucket counts equals totalProjects for the same filter scope

### Requirement: Dashboard provides project progress series
The system SHALL provide a progress series for at most 20 projects, where the X-axis label represents the project and the Y-axis value represents current project progress.

#### Scenario: Progress series default ordering
- **WHEN** the dashboard summary is requested
- **THEN** the progress series contains at most 20 projects sorted by `updatedAt` descending

#### Scenario: Duplicate project names are disambiguated
- **WHEN** multiple visible projects share the same project name
- **THEN** the returned progress labels disambiguate them with release version while preserving stable project IDs in the response

### Requirement: Dashboard includes project list projection
The dashboard SHALL include a project list view that supports service-side pagination, sorting, filtering, and row actions for view, edit, and delete.

#### Scenario: Dashboard list default behavior
- **WHEN** the dashboard project list is loaded without explicit parameters
- **THEN** the system uses page size 20 and sorts by `updatedAt` descending

#### Scenario: Dashboard list row actions are available
- **WHEN** a project row is displayed in the dashboard list
- **THEN** the row exposes actions for view, edit, and delete

### Requirement: Dashboard summary uses a canonical endpoint contract
The system SHALL expose dashboard summary data through `GET /project-dashboard/summary` and SHALL return overview metrics, distributions, progress series, and dashboard project list data from that single endpoint.

#### Scenario: Dashboard summary route is stable
- **WHEN** a client needs dashboard summary data
- **THEN** it reads `GET /project-dashboard/summary` instead of orchestrating multiple widget-specific endpoints

#### Scenario: Dashboard summary response is single-payload
- **WHEN** the client calls `GET /project-dashboard/summary`
- **THEN** the response contains all dashboard sections required to render the overview cards, chart widgets, and project list

### Requirement: Dashboard queries reuse the canonical project query contract
The system SHALL accept the same canonical query controls used by the project list on `GET /project-dashboard/summary`: `page`, `pageSize`, `sortBy`, `sortOrder`, `keyword`, `projectGroupId`, `responsibleTeamId`, `projectManagerUserId`, `softwareOwnerUserId`, `status`, and `priority`. The dashboard SHALL use the same default values of `page=1`, `pageSize=20`, `sortBy=updatedAt`, and `sortOrder=desc`. All filters in this shared contract SHALL be single-value filters in v1. Empty-string query values SHALL be treated as omitted.

#### Scenario: Dashboard accepts the same filters as project list
- **WHEN** a client reuses the current project list query state for `GET /project-dashboard/summary`
- **THEN** the dashboard summary request accepts the same parameter names and semantics without requiring a separate dashboard-only filter model

#### Scenario: Unsupported dashboard query controls are rejected predictably
- **WHEN** a client sends unsupported sort fields or unknown filter keys to `GET /project-dashboard/summary`
- **THEN** the service rejects the request with `400 Bad Request` semantics matching the canonical project list query contract

### Requirement: Dashboard summary response uses a canonical payload shape
The system SHALL return dashboard summary responses with stable top-level sections: `overview`, `statusDistribution`, `priorityDistribution`, `progressSeries`, and `projectList`. `overview` SHALL be an object containing `totalProjects`, `inProgressProjects`, `completedProjects`, and `highPriorityProjects`. `statusDistribution` SHALL be an exhaustive array of `{ status, count }` covering `not_started`, `in_progress`, and `completed`, including zero-count buckets. `priorityDistribution` SHALL be an exhaustive array of `{ priority, count }` covering `high`, `medium`, and `low`, including zero-count buckets. `progressSeries` SHALL be an array of canonical series items. `projectList` SHALL use `{ page, pageSize, total, items }`.

#### Scenario: Canonical top-level dashboard sections are present
- **WHEN** the dashboard summary endpoint returns successfully
- **THEN** the payload contains `overview`, `statusDistribution`, `priorityDistribution`, `progressSeries`, and `projectList` with their canonical shapes

#### Scenario: Empty dashboard payload uses empty canonical structures
- **WHEN** there are no visible non-deleted projects in the current scope
- **THEN** the response still returns `overview` with zero metrics, exhaustive zero-count distribution arrays, an empty progress series, and `projectList.items` as an empty array with deterministic paging metadata

### Requirement: Progress series items expose stable identifiers and display labels
The system SHALL return progress series items shaped as `{ projectId, label, progress, updatedAt }`. `label` SHALL be the project display label used by the chart. `projectId` SHALL remain stable even when multiple visible projects share the same display name. `updatedAt` SHALL be serialized as an ISO datetime string.

#### Scenario: Progress series items expose stable chart data
- **WHEN** the dashboard summary includes project progress series data
- **THEN** each series item contains `projectId`, `label`, `progress`, and `updatedAt`

#### Scenario: Duplicate names preserve stable identifiers
- **WHEN** two visible projects share the same project name
- **THEN** the dashboard response disambiguates `label` with release version while keeping each item's `projectId` stable for row navigation and tooltip/detail behaviors

### Requirement: Dashboard project list is contract-compatible with project list responses
The system SHALL return `projectList` using the same canonical paging envelope and the same canonical flattened row projection as `GET /projects`. Each dashboard list row SHALL include stable identifiers and `rowVersion` so the frontend can trigger view, edit, and delete flows without additional shape translation.

#### Scenario: Dashboard project list uses canonical paging envelope
- **WHEN** the dashboard summary includes a project list section
- **THEN** `projectList` uses `{ page, pageSize, total, items }` with the same semantics as the standalone project list response

#### Scenario: Dashboard project rows support row actions without shape translation
- **WHEN** a dashboard project row is rendered
- **THEN** the row includes the same canonical flattened fields returned by `GET /projects`, including `id` and `rowVersion`, so view, edit, and delete actions can reuse the same frontend row handling
