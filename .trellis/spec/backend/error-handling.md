# Error Handling

> How errors are handled in this project.

---

## Overview

The backend uses a layered error strategy:

1. request-shape validation happens globally through Nest `ValidationPipe`
2. domain and persistence conflicts are raised from services as `DomainException`
3. HTTP responses are normalized by `HttpExceptionFilter`
4. the frontend consumes the same response shape through `ApiError`

The canonical API error body is defined in `apps/api/src/common/errors/api-error.ts`.

---

## Error Types

- `ApiErrorBody` / `ApiFieldError` (`apps/api/src/common/errors/api-error.ts`) define the wire format:
  - `code`
  - `message`
  - optional `fieldErrors`
  - optional `details`
- `DomainException` (`apps/api/src/common/errors/domain.exception.ts`) is the project-specific exception class for service-layer errors.
- `BadRequestException` from the global validation pipe is used for DTO validation failures, but it is converted into the same response shape with a `code` and `fieldErrors` payload.

Common domain error codes already in use:

- `PROJECT_NOT_FOUND`
- `PROJECT_CONFLICT`
- `PROJECT_VALIDATION_ERROR`
- `REFERENCE_DATA_NOT_FOUND`
- `PROJECT_BUSINESS_KEY_CONFLICT`
- `PROJECT_ASSIGNMENT_STATE_INVALID`

---

## Error Handling Patterns

- Validate raw request data at the boundary with DTOs and the global `ValidationPipe`.
- Normalize user input early with transforms and trimming (`TrimStringPipe`, DTO `@Transform(...)`).
- Throw `DomainException` from services when the request is valid JSON/DTO-wise but violates business rules or persistence rules.
- Catch Prisma-specific known errors only when you need to translate them into a stable domain/API code.
- Keep controllers thin; they should return service calls, not build ad hoc error bodies.

Examples:

- `apps/api/src/main.ts` — global validation converts class-validator errors into `{ code, message, fieldErrors }`.
- `apps/api/src/projects/projects.service.ts` — business validation and not-found/conflict errors are raised as `DomainException`.
- `apps/api/src/common/filters/http-exception.filter.ts` — exceptions are normalized before being returned to clients.

---

## API Error Responses

Current API responses are intentionally simple and machine-readable.

Validation-style example:

```json
{
  "code": "PROJECT_VALIDATION_ERROR",
  "message": "Project payload failed validation",
  "fieldErrors": [
    { "field": "progress", "message": "progress must be between 1 and 99 when status is in_progress" }
  ]
}
```

Conflict-style example:

```json
{
  "code": "PROJECT_CONFLICT",
  "message": "Project update conflict",
  "details": {
    "currentRowVersion": 3
  }
}
```

This shape is mirrored on the frontend in `apps/web/src/api/http.ts` via the `ApiError` class.

---

## Common Mistakes

- Throwing plain `Error` for request-time domain failures instead of `DomainException`.
- Returning inconsistent error payloads that do not include a stable `code`.
- Forgetting nested field paths such as `assignments.projectManagerUserId` in `fieldErrors`.
- Handling the same validation rule in multiple layers when one boundary check is enough.
- Leaking raw Prisma errors to the client instead of translating known cases.
