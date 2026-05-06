# Quality Guidelines

> Code quality standards for frontend development.

---

## Overview

Frontend quality currently depends on a few stable patterns:

- route-level orchestration in views
- reusable presentational/domain components under `components/`
- centralized API access under `src/api/`
- shared contracts from `@project-management/contracts`
- local Composition API state instead of premature global abstractions

Vitest and Vue Test Utils are installed, but there are no checked-in frontend tests yet. The guidelines should reflect that current state rather than pretending there is an established test suite.

---

## Forbidden Patterns

- Calling `fetch` directly from multiple views/components instead of using `src/api/http.ts` and `src/api/projects.ts`.
- Re-declaring backend payload types locally.
- Pushing router navigation logic into low-level reusable table/filter/form components.
- Creating Pinia stores for screen-local state.
- Treating scaffold leftovers like `apps/web/src/components/HelloWorld.vue` as a pattern to follow.
- Mixing unrelated global style changes into individual component styles.

---

## Required Patterns

- Use `<script setup lang="ts">` for Vue SFCs.
- Type all props, emits, and API calls.
- Import shared enums/contracts from `@project-management/contracts`.
- Keep transport logic in `src/api/` and pure helpers in `src/utils/`.
- Keep route-level data loading in views and let child components communicate via props/events.
- Use `try/finally` around async loading state updates.

Examples:

- `apps/web/src/api/http.ts`
- `apps/web/src/api/projects.ts`
- `apps/web/src/views/projects/ProjectListView.vue`
- `apps/web/src/views/projects/ProjectFormView.vue`
- `apps/web/src/components/projects/ProjectFilters.vue`

---

## Testing Requirements

Current state:

- frontend test dependencies exist in `apps/web/package.json`
- there are no checked-in `*.spec.*` or `*.test.*` files in `apps/web/src`

Guidance for future work:

- add tests when changing reusable UI behavior, form submission logic, or query serialization helpers
- prefer focused component/unit tests for reusable pieces (`ProjectFilters`, `ProjectForm`, `project-query.ts`)
- when no automated test is added, at least verify the affected route flow manually

---

## Code Review Checklist

- Is data fetching centralized in the API layer?
- Are shared contract types reused?
- Does the view own routing and orchestration while components stay reusable?
- Is local state kept local, or is there a justified reason for broader state?
- Are loading and error states handled explicitly?
- If behavior changed, was test coverage added or was the current lack of tests acknowledged?
