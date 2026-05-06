# State Management

> How state is managed in this project.

---

## Overview

The frontend installs Pinia in `apps/web/src/main.ts`, but the checked-in app currently relies mostly on local component/view state rather than shared stores. Most state is managed with Vue Composition API primitives and passed through props/events between views and child components.

This is important: do not assume that because Pinia is installed, the project already has a store-driven architecture.

---

## State Categories

Current state usage breaks down like this:

- **Local view state**: loading flags, fetched lists, query objects, and route-specific page state.
- **Local component state**: form data, local filter forms, error maps, user option lists.
- **Server state**: fetched manually through `src/api/projects.ts` and stored in local refs.
- **Router state**: current screen and route params handled by Vue Router.
- **Global state**: none implemented yet via Pinia stores in the checked-in app.

Examples:

- `apps/web/src/views/projects/ProjectListView.vue` — page-local `projects`, `total`, lookup lists, and `query`.
- `apps/web/src/views/dashboard/DashboardView.vue` — page-local summary and filter state.
- `apps/web/src/components/projects/ProjectForm.vue` — local reactive form state and loading flags.

---

## When to Use Global State

Based on the current codebase, prefer **not** to promote state to global unless:

- multiple distant screens need the same live state
- prop drilling becomes difficult to follow
- the state must survive route transitions in a way local state cannot handle cleanly

Right now, lookup options and screen data are fetched per screen, not centralized in a store.

---

## Server State

- Use the API module layer in `src/api/` as the single place for transport calls.
- Fetch in route views with explicit async functions and loading refs.
- Refresh server state after mutations by calling the same loader again.
- Normalize query defaults and serialization with helpers in `src/utils/project-query.ts`.
- Surface backend errors through `ApiError` and pass them down to forms/components when needed.

Examples:

- `apps/web/src/api/http.ts` — canonical request wrapper and `ApiError` class.
- `apps/web/src/api/projects.ts` — domain-specific API calls.
- `apps/web/src/views/dashboard/DashboardView.vue` — reloads summary after delete.
- `apps/web/src/views/projects/ProjectFormView.vue` — captures `ApiError` and passes it to `ProjectForm`.

---

## Common Mistakes

- Creating a Pinia store before proving state is actually shared.
- Calling `fetch` directly from multiple screens instead of adding/reusing an API module function.
- Duplicating query default logic instead of reusing `withProjectQueryDefaults()` / `serializeProjectQuery()`.
- Holding backend validation errors in multiple places instead of passing the canonical `ApiError` down to the form that renders them.
