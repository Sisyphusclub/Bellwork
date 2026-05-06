## Why

The project currently has no formal specification for a project management personnel assignment system, but the requested v1 already spans dashboard analytics and full project CRUD. A clear proposal is needed now to lock business boundaries, avoid implementing a true scheduling engine by mistake, and give implementation a stable contract.

## What Changes

- Add a project dashboard capability that provides project overview cards, status distribution, priority distribution, progress visualization, and a project list under shared filters.
- Add a project management capability that supports full CRUD for projects and project personnel assignments.
- Standardize project domain rules for status, priority, progress, date ordering, role cardinality, uniqueness, pagination, sorting, filtering, and soft delete behavior.
- Define dashboard/list consistency rules so analytics and list data remain aligned under the same filter set.
- Introduce reference-data lookup requirements for project groups, teams, and users as selectable dependencies of project CRUD.
- Add the initial repository scaffold required to implement the approved capabilities as a pnpm workspace with dedicated frontend, backend, and shared contract packages.

## Capabilities

### New Capabilities
- `project-dashboard`: Dashboard views and APIs for project overview, distributions, progress series, and filtered project listing.
- `project-management`: Project CRUD, personnel assignment management, validation rules, and soft delete semantics.

### Modified Capabilities
- None.

## Impact

- Repository structure: pnpm workspace with `apps/web`, `apps/api`, and `packages/contracts`.
- Frontend: Vue 3 + TypeScript admin pages for dashboard, project list, project detail, project create, and project edit flows; Element Plus forms, tables, filters, and ECharts visualizations.
- Backend: REST APIs for canonical project CRUD routes, dashboard summary aggregation, and reference-data lookup.
- Shared contracts: TypeScript enums, DTO shapes, and query contracts stored in `packages/contracts` without runtime business logic.
- Data model: Project, project assignments, project groups, teams, users, and row-version based concurrency control.
- Dependencies: Element Plus, Pinia, Vue Router, ECharts on frontend; NestJS, Prisma, PostgreSQL on backend.
- Operations: Shared filtering, service-side pagination/sorting, soft delete default scope, and lifecycle validation across status/progress/date fields.
