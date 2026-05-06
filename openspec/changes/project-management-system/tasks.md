## 0. Contract freeze before implementation

- [ ] 0.1 Freeze repository scaffold as a pnpm workspace with `apps/web`, `apps/api`, and `packages/contracts`
- [ ] 0.2 Freeze standalone route/page strategy for dashboard, project list, detail, create, and edit flows
- [ ] 0.3 Freeze canonical REST endpoint map for project CRUD, dashboard summary, and reference lookup APIs
- [ ] 0.4 Freeze canonical request and response DTOs for project list, detail, create, update, lookup, and dashboard payloads
- [ ] 0.5 Freeze single-value paging, sorting, keyword-search, and filter semantics shared by dashboard and project list
- [ ] 0.6 Freeze structured error contracts using 400, 404, 409, and 422 status tiers
- [ ] 0.7 Freeze persistence contract details for Prisma models, field sets, unique indexes, soft-delete fields, and rowVersion handling

## 1. Repository and workspace bootstrap

- [x] 1.1 Initialize the pnpm workspace root and workspace configuration
- [x] 1.2 Create `apps/web` for the Vue 3 frontend application
- [x] 1.3 Create `apps/api` for the NestJS backend application
- [x] 1.4 Create `packages/contracts` for shared TypeScript enums, DTOs, and query types
- [x] 1.5 Configure TypeScript pathing or package references so `apps/web` and `apps/api` can consume `packages/contracts`

## 2. Domain and data model

- [x] 2.1 Define project-related enums in `packages/contracts`
- [x] 2.2 Define canonical query and paging types in `packages/contracts`
- [x] 2.3 Define canonical project write DTO types in `packages/contracts`
- [x] 2.4 Define canonical project read DTO types in `packages/contracts`
- [x] 2.5 Define canonical lookup and dashboard DTO types in `packages/contracts`
- [x] 2.6 Define Prisma models for `Project`, `ProjectAssignment`, `ProjectGroup`, `Team`, and `User`
- [x] 2.7 Add `deletedAt`, `rowVersion`, and timestamp fields to the persistence schema where required
- [x] 2.8 Add project business-key uniqueness and assignment tuple uniqueness constraints to the schema
- [x] 2.9 Add indexes for `updatedAt` and high-frequency project filter fields used by list and dashboard queries
- [x] 2.10 Create the initial Prisma migration for the approved schema
- [x] 2.11 Prepare seed or stub strategy for project groups, teams, and users used by project forms

## 3. Backend reference-data APIs

- [x] 3.1 Implement `GET /project-groups` with canonical lookup paging response
- [x] 3.2 Implement `GET /teams` with canonical lookup paging response
- [x] 3.3 Implement `GET /users` with canonical lookup paging response and keyword search for selectable users

## 4. Backend project management APIs

- [x] 4.1 Implement request parsing and validation for the canonical project query contract
- [x] 4.2 Implement `GET /projects` with pagination, supported sort whitelist, keyword search, and single-value filters
- [x] 4.3 Implement `GET /projects/{projectId}` with the canonical rich detail DTO
- [x] 4.4 Implement `POST /projects` with business-field validation and assignment persistence
- [x] 4.5 Enforce lifecycle, singleton-role, uniqueness, and local-date validation rules in project creation flows
- [x] 4.6 Implement `PATCH /projects/{projectId}` using the complete editable payload shape
- [x] 4.7 Enforce optimistic concurrency checks with `rowVersion` on project updates
- [x] 4.8 Implement assignment replacement or synchronization logic for project updates
- [x] 4.9 Implement `DELETE /projects/{projectId}` as soft delete using `deletedAt`
- [x] 4.10 Return canonical structured errors for malformed requests, not-found resources, conflicts, and business validation failures

## 5. Backend dashboard APIs

- [x] 5.1 Implement `GET /project-dashboard/summary` using the canonical shared query contract
- [x] 5.2 Implement overview-card aggregation for total, in-progress, completed, and high-priority projects
- [x] 5.3 Implement status distribution aggregation with exhaustive zero-count buckets and count conservation checks
- [x] 5.4 Implement priority distribution aggregation with exhaustive zero-count buckets and count conservation checks
- [x] 5.5 Implement progress-series generation limited to 20 projects sorted by `updatedAt` descending
- [x] 5.6 Disambiguate duplicate project names in progress-series labels with `releaseVersion` while preserving stable project IDs
- [x] 5.7 Return dashboard project list data using the same paging envelope and flattened row projection as `GET /projects`

## 6. Frontend project management module

- [x] 6.1 Set up frontend routes for project list, detail, create, and edit pages
- [x] 6.2 Implement shared client-side query helpers that serialize and deserialize the canonical project query contract
- [x] 6.3 Build the project list page with canonical filters, pagination, sorting, and row actions
- [x] 6.4 Build the project create page using the canonical write DTO shape
- [x] 6.5 Build the project edit page using the canonical write DTO shape and `rowVersion`
- [x] 6.6 Preload project-group and team lookup data for project create/edit pages
- [x] 6.7 Implement remote-search user lookup behavior for assignment selectors
- [x] 6.8 Build the project detail page using the canonical rich detail DTO shape
- [x] 6.9 Handle structured validation errors, not-found states, and concurrency-conflict recovery in the UI

## 7. Frontend dashboard module

- [x] 7.1 Set up the dashboard page route and page-level state
- [x] 7.2 Reuse the canonical project query contract between dashboard widgets and dashboard project-list interactions
- [x] 7.3 Render overview cards from the canonical dashboard summary payload
- [x] 7.4 Render status and priority charts from exhaustive distribution buckets
- [x] 7.5 Render the progress line chart from canonical progress-series items
- [x] 7.6 Render the dashboard project list using the same flattened row shape as the standalone project list
- [x] 7.7 Wire dashboard row actions to project detail, edit, and delete flows without DTO shape translation

## 8. Verification

- [ ] 8.1 Add persistence-layer tests for project business-key uniqueness on active rows
- [ ] 8.2 Add persistence-layer tests for assignment tuple uniqueness on `(projectId, userId, role)`
- [ ] 8.3 Add persistence-layer tests for `rowVersion` defaults and increment semantics
- [ ] 8.4 Add API tests for status-progress-date lifecycle invariants
- [ ] 8.5 Add API tests for assignment uniqueness and singleton-role constraints
- [ ] 8.6 Add API tests for soft-delete invisibility on list, detail, and dashboard flows
- [ ] 8.7 Add API tests for malformed query controls and structured error responses
- [ ] 8.8 Add API tests for optimistic concurrency conflicts and `currentRowVersion` recovery details
- [ ] 8.9 Add dashboard tests for aggregate conservation, exhaustive zero-count buckets, and filter parity
- [ ] 8.10 Add dashboard tests for duplicate project-name disambiguation in progress-series labels
- [ ] 8.11 Add frontend smoke checks for project list, create/edit, detail, and dashboard flows
