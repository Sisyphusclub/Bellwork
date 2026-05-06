# Component Guidelines

> How components are built in this project.

---

## Overview

Components use Vue 3 single-file components with `<script setup lang="ts">`. The project currently combines three kinds of components:

- route-level views under `views/`
- reusable domain components under `components/<domain>/`
- layout components under `components/layout/`

Element Plus is the primary UI library, and most component state stays local to the component or its parent view.

---

## Component Structure

Typical component structure in this project:

1. `<script setup lang="ts">`
2. typed `defineProps` / `defineEmits`
3. local refs/reactive state/computed/watch logic
4. `<template>` using Element Plus building blocks
5. optional `<style scoped>` block for component-local presentation

Examples:

- `apps/web/src/components/projects/ProjectForm.vue`
- `apps/web/src/components/projects/ProjectFilters.vue`
- `apps/web/src/components/projects/ProjectTable.vue`
- `apps/web/src/components/layout/AppShell.vue`

---

## Props Conventions

- Always type props explicitly with `defineProps<...>()`.
- Always type emitted events with `defineEmits<...>()`.
- Reuse shared transport types from `@project-management/contracts` when props represent API-backed data.
- Keep route orchestration in views and pass already-fetched data into child components through props.
- Use `modelValue` + `update:modelValue` for two-way binding patterns, as in `ProjectFilters.vue`.

Examples:

- `apps/web/src/components/projects/ProjectFilters.vue` — typed `modelValue` and typed `update:modelValue` event.
- `apps/web/src/components/projects/ProjectTable.vue` — event-based actions (`view`, `edit`, `delete`) instead of embedding routing logic.
- `apps/web/src/components/projects/ProjectForm.vue` — shared create/edit form with typed props and one typed submit event.

---

## Styling Patterns

- Global resets and base typography live in `apps/web/src/style.css`.
- Most screen/component-specific styles are local `<style scoped>` blocks in the SFC.
- Layout and panel styling currently uses plain CSS rather than utility classes.
- Prefer Element Plus primitives for form, button, table, spacing, and input controls.

Examples:

- `apps/web/src/style.css` — global resets and app-wide base styles.
- `apps/web/src/components/layout/AppShell.vue` — layout-specific scoped styles.
- `apps/web/src/views/dashboard/DashboardView.vue` — page-level grid/card styling in scoped CSS.

---

## Accessibility

There is no separate accessibility utility layer yet, so components should follow basic semantic patterns directly:

- use built-in Element Plus form labels instead of unlabeled inputs
- keep buttons as actual buttons, not clickable text spans
- keep heading hierarchy visible in views (`h2`, `h3`)
- provide meaningful text for action buttons
- provide alt text only where images convey meaning; decorative images may use empty alt text

Current examples:

- `apps/web/src/components/projects/ProjectForm.vue` uses labeled `el-form-item` wrappers.
- `apps/web/src/components/projects/ProjectTable.vue` uses explicit action button labels.
- `apps/web/src/components/layout/AppShell.vue` uses semantic `aside`, `nav`, and `main` elements.

---

## Common Mistakes

- Putting route fetching and router navigation deep inside reusable child components.
- Duplicating form structures instead of extending the existing shared form component.
- Re-declaring API response item types locally instead of importing contract types.
- Mixing global styling changes into component-local style blocks.
- Treating leftover scaffold files like `apps/web/src/components/HelloWorld.vue` as current project patterns.
