# Database Guidelines

> Database patterns and conventions for this project.

---

## Overview

The backend uses Prisma with PostgreSQL. Prisma schema, generated client, SQL migrations, and seed data all live under `apps/api/prisma/`. Runtime database access is centralized through `PrismaService` in `apps/api/src/prisma/prisma.service.ts`.

This codebase already uses a few important persistence conventions:

- soft delete via `deletedAt`
- optimistic concurrency via `rowVersion`
- shared enums and API contracts via `@project-management/contracts`
- transactions for multi-step writes

---

## Query Patterns

- Inject `PrismaService` into services; do not create ad hoc Prisma clients inside feature code.
- Read queries usually build a `where` object first, then reuse it across `findMany` and `count` calls.
- Paginated endpoints fetch list data and total counts with `Promise.all(...)`.
- Multi-step writes use `this.prisma.$transaction(...)` so the main record and related records stay consistent.
- Active project queries must include `deletedAt: null`.
- Service methods map Prisma models into contract response shapes instead of returning raw ORM objects directly.

Examples:

- `apps/api/src/reference-data/reference-data.service.ts` — paginated lookup queries with shared `where`, `findMany`, and `count`.
- `apps/api/src/projects/projects.service.ts` — `listProjects()` and `getDashboardSummary()` reuse normalized query state and composed `where` filters.
- `apps/api/src/projects/projects.service.ts` — `createProject()` and `updateProject()` wrap project writes and assignment replacement in a transaction.

---

## Migrations

- Source of truth: `apps/api/prisma/schema.prisma`.
- Checked-in SQL migrations live under `apps/api/prisma/migrations/`.
- The initial migration is plain SQL, which means migration output should stay reviewable and committed.
- Seed data lives in `apps/api/prisma/seed.ts` and uses Prisma upserts for local development data.

Relevant scripts from `apps/api/package.json`:

- `pnpm --filter api prisma:generate`
- `pnpm --filter api prisma:migrate:deploy`
- `pnpm --filter api prisma:seed`

---

## Naming Conventions

- Prisma model names use PascalCase singular nouns: `Project`, `ProjectGroup`, `Team`, `User`, `ProjectAssignment`.
- Scalar fields use camelCase: `projectGroupId`, `releaseVersion`, `deletedAt`, `rowVersion`.
- Enum names use PascalCase, enum values use snake_case: `ProjectStatus.in_progress`, `ProjectAssignmentRole.software_owner`.
- Join-table uniqueness and index strategy is explicit in schema/migration files, for example `@@unique([projectId, userId, role])` and `Project_active_business_key_unique`.
- API-facing date fields use local date strings (`YYYY-MM-DD`) at the contract boundary, then convert to `Date` inside the service layer.

---

## Common Mistakes

- Forgetting `deletedAt: null` when reading active projects.
- Updating a project without checking `rowVersion`, which breaks concurrency handling.
- Splitting related writes across multiple calls instead of using a transaction.
- Returning Prisma records directly without mapping them to the shared response contract.
- Re-implementing enums or payload types locally instead of importing from `@project-management/contracts`.
