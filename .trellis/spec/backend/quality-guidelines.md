# Quality Guidelines

> Code quality standards for backend development.

---

## Overview

Backend quality currently comes from a few strong conventions rather than a large test suite:

- thin Nest controllers
- service-owned business logic
- DTO validation at the HTTP boundary
- shared contracts in `packages/contracts`
- Prisma transactions and explicit conflict handling for multi-step writes

Jest is configured in `apps/api/package.json`, but the checked-in tests are still minimal. Write guidelines against that reality.

---

## Forbidden Patterns

- Putting business rules or Prisma queries directly in controllers.
- Creating new payload interfaces that duplicate `@project-management/contracts` types.
- Reading active projects without considering `deletedAt`.
- Multi-step write flows without a transaction when related rows must stay in sync.
- Returning raw ORM data structures when the API contract expects a mapped response shape.
- Leaving default scaffold code untouched when it no longer reflects the real app, for example the leftover `apps/api/src/app.controller.spec.ts` hello-world test.

---

## Required Patterns

- Validate request DTOs with class-validator decorators.
- Keep controllers focused on transport concerns and delegate to services.
- Import shared enums/types/contracts from `@project-management/contracts` whenever the shape crosses layers.
- Translate known domain/persistence errors into stable API codes.
- Map database models into response contracts in the service layer.
- Use `PrismaService` as the single database entrypoint.

Examples:

- `apps/api/src/projects/projects.controller.ts`
- `apps/api/src/projects/dto/project-query.dto.ts`
- `apps/api/src/projects/projects.service.ts`
- `apps/api/src/reference-data/reference-data.service.ts`

---

## Testing Requirements

Current state:

- backend test tooling exists (`jest`, `@nestjs/testing`, `supertest`)
- only the default `apps/api/src/app.controller.spec.ts` test is checked in today
- there are no meaningful service or e2e tests yet for the project domain

Guidance for future work:

- when modifying domain rules in `ProjectsService`, add or update tests around those rules instead of relying only on manual checks
- when changing DTO validation or error payloads, add tests that cover both success and failure cases
- prefer focused service or integration tests over broad snapshot-style tests

---

## Code Review Checklist

- Does the controller stay thin?
- Does the service own validation that depends on database state or domain rules?
- Are shared contract types reused instead of redefined?
- Are `deletedAt` and `rowVersion` handled correctly where relevant?
- Are Prisma errors translated into stable API behavior where needed?
- If behavior changed, was test coverage added or was the lack of coverage called out explicitly?
