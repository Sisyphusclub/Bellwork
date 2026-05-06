# Directory Structure

> How backend code is organized in this project.

---

## Overview

The backend lives in `apps/api` and follows a small NestJS module-based layout. Shared cross-cutting concerns live under `src/common`, database integration lives under `src/prisma`, and feature code is grouped by domain module such as `projects` and `reference-data`.

This project also keeps cross-layer contracts in `packages/contracts`, so backend modules should depend on those shared request/response types instead of redefining API shapes locally.

---

## Directory Layout

```text
apps/api/
├── prisma/
│   ├── migrations/
│   ├── schema.prisma
│   └── seed.ts
├── src/
│   ├── common/
│   │   ├── errors/
│   │   ├── filters/
│   │   └── pipes/
│   ├── prisma/
│   │   ├── prisma.module.ts
│   │   └── prisma.service.ts
│   ├── projects/
│   │   ├── dto/
│   │   ├── projects.controller.ts
│   │   ├── projects.module.ts
│   │   └── projects.service.ts
│   ├── reference-data/
│   │   ├── reference-data.controller.ts
│   │   ├── reference-data.module.ts
│   │   └── reference-data.service.ts
│   ├── app.module.ts
│   └── main.ts
└── package.json
```

---

## Module Organization

- Keep Nest modules grouped by domain under `src/<feature>/`.
- Put HTTP entrypoints in `<feature>.controller.ts` and keep them thin.
- Put business rules, persistence orchestration, mapping, and validation that depends on database state in `<feature>.service.ts`.
- Put DTO classes used by controllers in `src/<feature>/dto/`.
- Put cross-cutting framework code in `src/common/`.
- Put Prisma bootstrapping in `src/prisma/`; do not duplicate database client setup inside feature modules.
- Keep schema, migrations, and seed scripts under `apps/api/prisma/`, not in `src/`.

---

## Naming Conventions

- Use NestJS file suffixes consistently: `*.controller.ts`, `*.service.ts`, `*.module.ts`, `*.filter.ts`, `*.pipe.ts`, `*.dto.ts`.
- Use kebab-case for file names with role suffixes, for example `reference-data.service.ts` and `project-write.dto.ts`.
- Use plural or domain-oriented folder names for features, for example `projects/` and `reference-data/`.
- Use PascalCase for classes (`ProjectsService`, `HttpExceptionFilter`, `CreateProjectDto`).
- Keep shared API type names in `packages/contracts` descriptive and transport-oriented (`ProjectListResponse`, `LookupQuery`).

---

## Examples

- `apps/api/src/projects/projects.controller.ts` — thin controller that delegates directly to the service.
- `apps/api/src/projects/projects.service.ts` — business logic, Prisma queries, response mapping, and domain validation live here.
- `apps/api/src/projects/dto/project-write.dto.ts` — request DTOs are colocated with the feature module.
- `apps/api/src/common/filters/http-exception.filter.ts` — cross-cutting HTTP error behavior lives in `common/`.
- `apps/api/src/prisma/prisma.service.ts` — shared database client setup is centralized in the Prisma module.
