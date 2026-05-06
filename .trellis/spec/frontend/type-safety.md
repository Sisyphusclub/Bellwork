# Type Safety

> Type safety patterns in this project.

---

## Overview

Type safety is shared across the monorepo. The canonical API and domain transport types live in `packages/contracts`, and both the Nest backend and Vue frontend import from `@project-management/contracts`.

This is the most important typing rule in the project: cross-layer payload shapes should be defined once in `packages/contracts` and reused everywhere.

---

## Type Organization

- Shared request/response/query/enums live in `packages/contracts/src/`.
- The contracts package re-exports its public surface from `packages/contracts/src/index.ts`.
- Frontend views/components import transport types directly from `@project-management/contracts`.
- Backend controllers/services also import contract types directly from `@project-management/contracts`.
- Backend DTO classes live in feature-local `dto/` files and validate transport-compatible shapes at the HTTP boundary.

Examples:

- `packages/contracts/src/project-write.ts`
- `packages/contracts/src/query.ts`
- `packages/contracts/src/common.ts`
- `apps/api/src/projects/projects.controller.ts`
- `apps/web/src/components/projects/ProjectForm.vue`

---

## Validation

Runtime validation is handled on the backend with class-validator and class-transformer:

- DTO classes validate incoming query/body payloads.
- `ValidationPipe` is enabled globally in `apps/api/src/main.ts`.
- string cleanup happens through `TrimStringPipe` and targeted DTO transforms.
- domain-level validation that requires business context or database state stays in services.

The frontend does not currently use a separate runtime schema validation library. It relies on:

- TypeScript compile-time types
- Element Plus form widgets
- backend validation errors returned as `ApiError.fieldErrors`

---

## Common Patterns

- Use explicit typed props/emits in Vue SFCs.
- Use `ref<Type | null>(null)` for async-loaded objects and lookup data.
- Use `reactive<ProjectQuery>({})` or similar for mutable form/query state.
- Use `satisfies` in shared constants where helpful, for example `projectQueryDefaults` in `packages/contracts/src/query.ts`.
- Use DTO classes for request validation and shared interfaces/types for transport contracts.

Examples:

- `packages/contracts/src/query.ts` — defaults constrained with `satisfies`.
- `apps/web/src/views/dashboard/DashboardView.vue` — typed refs and reactive query state.
- `apps/api/src/projects/dto/project-query.dto.ts` — typed DTO boundary validation.

---

## Forbidden Patterns

- Duplicating request/response interfaces inside `apps/web` or `apps/api` when the shape belongs in `packages/contracts`.
- Using `any` for API payloads or component props when a contract type already exists.
- Casting away uncertainty too early instead of tightening the type at the boundary.
- Returning untyped `response.json()` data directly to callers without the shared request wrapper.
- Inventing frontend-only variants of enums that already exist in shared contracts.
