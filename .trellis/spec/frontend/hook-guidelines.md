# Hook Guidelines

> How hooks are used in this project.

---

## Overview

This is a Vue project, so the equivalent of React hooks is Vue composables and Composition API logic. The current codebase does **not** yet have standalone `useXxx` composable files under a `composables/` or `hooks/` directory. Instead, most stateful logic lives directly inside route views and components using `ref`, `reactive`, `computed`, `watch`, and `onMounted`.

Document that reality clearly so future AI changes do not invent an abstraction layer that the codebase does not yet use.

---

## Custom Hook Patterns

Current pattern:

- colocate simple Composition API logic inside the component that owns it
- keep fetch orchestration in route views
- keep widget/form state inside the widget/form component
- extract only pure helper functions into `src/utils/`

Examples:

- `apps/web/src/views/projects/ProjectListView.vue` — local `loadReferenceData()` and `loadProjects()` functions stay inside the route view.
- `apps/web/src/views/dashboard/DashboardView.vue` — summary loading and delete handling are local to the screen.
- `apps/web/src/components/projects/ProjectForm.vue` — form state, watchers, computed field-error mapping, and remote user search are component-local.

---

## Data Fetching

- Data fetching is currently done with plain async functions plus the shared `request()` wrapper in `src/api/http.ts`.
- Views call domain API functions from `src/api/projects.ts` on `onMounted(...)`.
- Loading flags are handled with local `ref(false)` state and `try/finally` blocks.
- There is no Vue Query / SWR-style server-state library in use yet.

Examples:

- `apps/web/src/views/projects/ProjectListView.vue`
- `apps/web/src/views/projects/ProjectFormView.vue`
- `apps/web/src/views/dashboard/DashboardView.vue`
- `apps/web/src/components/projects/ProjectForm.vue`

---

## Naming Conventions

- If a reusable composable is introduced later, it should use the Vue `useXxx` naming pattern.
- For now, most reusable logic is expressed as named local functions (`loadProjects`, `loadReferenceData`, `searchUsers`) rather than standalone composables.
- Pure helpers that do not own reactive lifecycle state belong in `src/utils/`, not in an invented `hooks/` folder.

---

## Common Mistakes

- Introducing a new `useXxx` composable for logic used in only one component.
- Moving simple one-screen async logic into a shared abstraction too early.
- Duplicating query serialization logic instead of reusing `src/utils/project-query.ts`.
- Adding a React-style hook mental model to Vue code instead of following Composition API patterns already in the app.
