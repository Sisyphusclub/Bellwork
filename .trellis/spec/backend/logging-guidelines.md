# Logging Guidelines

> How logging is done in this project.

---

## Overview

The current backend has very little custom logging. There is no project logger wrapper and no `pino`/`winston` integration yet. Runtime request handling mainly relies on Nest defaults, while one-off scripts use minimal `console.error` output.

Documenting that reality matters: do not invent a logging style that the codebase does not already use.

---

## Log Levels

Current practical conventions are:

- Startup/framework logging: Nest default logger during app bootstrap.
- Fatal startup/configuration failures: throw immediately, for example missing `DATABASE_URL` in `apps/api/src/prisma/prisma.service.ts`.
- Script failures: `console.error(error)` is used in `apps/api/prisma/seed.ts` before exiting with a non-zero status.

There are currently no established project-specific `debug` / `info` / `warn` wrapper conventions in application services.

---

## Structured Logging

Structured request logging is not implemented yet.

Until a dedicated logger is introduced:

- prefer centralized logging points over scattered `console.log`
- keep messages operational, short, and tied to failures or lifecycle events
- do not add one-off logs inside normal CRUD flows unless there is a clear debugging or audit requirement

Examples of the current state:

- `apps/api/src/prisma/prisma.service.ts` — startup misconfiguration fails fast instead of logging and continuing.
- `apps/api/prisma/seed.ts` — CLI script logs failures once and exits.
- `apps/api/src/projects/projects.service.ts` — normal service logic does not emit logs for routine operations.

---

## What to Log

Based on the existing codebase, the safest things to log are:

- bootstrap and configuration failures
- unexpected script failures
- future unexpected infrastructure failures at clear boundaries (database, external service, queue, etc.)

If request logging is added later, it should be introduced consistently in one place, not by sprinkling logs through controllers and services.

---

## What NOT to Log

- secrets such as `DATABASE_URL`
- full request bodies from create/update endpoints
- user-entered remarks or other potentially sensitive free text
- verbose per-record logs for successful list/read operations
- ad hoc `console.log` debugging left behind in controllers, services, or DTO code
