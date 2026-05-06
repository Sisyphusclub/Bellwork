# Directory Structure

> How frontend code is organized in this project.

---

## Overview

The frontend lives in `apps/web` and is a Vue 3 + Vite application. The codebase is organized by technical layer first, then by domain inside views/components. Routing is centralized in `src/router`, transport code in `src/api`, small shared helpers in `src/utils`, and screen-level pages in `src/views`.

The frontend also depends heavily on shared transport contracts from `packages/contracts`, so cross-layer types should come from there instead of being duplicated inside Vue files.

---

## Directory Layout

```text
apps/web/src/
├── api/
│   ├── http.ts
│   └── projects.ts
├── components/
│   ├── dashboard/
│   ├── layout/
│   └── projects/
├── router/
│   └── index.ts
├── utils/
│   └── project-query.ts
├── views/
│   ├── dashboard/
│   └── projects/
├── App.vue
├── main.ts
└── style.css
```

---

## Module Organization

- Put route-level screens in `src/views/<domain>/`.
- Put reusable UI pieces in `src/components/<domain>/` or `src/components/layout/`.
- Keep HTTP helpers in `src/api/`; route screens and components should import API functions instead of calling `fetch` directly.
- Put query serialization and other pure helpers in `src/utils/`.
- Keep router configuration in `src/router/index.ts`.
- Keep global app bootstrap in `src/main.ts` and keep `App.vue` minimal.

---

## Naming Conventions

- Use PascalCase for Vue single-file component names: `ProjectForm.vue`, `DashboardView.vue`, `AppShell.vue`.
- Use `*View.vue` for route-level screens.
- Use kebab-case folder names for grouped domains like `dashboard/`, `projects/`, and `layout/`.
- Use lowercase utility and transport file names when they are not components, for example `http.ts` and `project-query.ts`.
- Keep route names and API path segments aligned to the project domain (`projects`, `project-dashboard`).

---

## Examples

- `apps/web/src/views/projects/ProjectListView.vue` — route-level screen that orchestrates data loading and navigation.
- `apps/web/src/components/projects/ProjectTable.vue` — reusable domain component used by views.
- `apps/web/src/components/layout/AppShell.vue` — shared layout shell.
- `apps/web/src/api/projects.ts` — centralized project-domain API calls.
- `apps/web/src/utils/project-query.ts` — shared query normalization/serialization helpers.
