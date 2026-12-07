# Phase 12 AI-Friendly Docs Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make XUI self-describing for humans and AI agents: one docs fragment per public component, a generated `components.json` manifest, a generated `llms.txt` guide, and a static docs site whose examples are real, compiled, tested files. Props, classes, `data-*`, CSS variables, and exports come from the built package, never from hand-maintained lists.

**Architecture:** `apps/docs` is a private Vite + React site with **path-based static HTML for every page**. It imports Markdown fragments from `docs/components/` and live examples from `docs/components/examples/`; `marked` renders Markdown and `yaml` parses frontmatter. `scripts/docs/build.mjs` reads `dist/*.d.ts`, `styles.css`, theme CSS, and frontmatter, then writes `apps/docs/public/components.json`, `llms.txt`, and a generated example registry. A lightweight `react-dom/server` prerender writes `dist/<route>/index.html` for every route, so crawlers and AI agents that do not run JavaScript see the full content. The build also copies the Markdown fragments, `components.json`, and `llms.txt` to the artifact root. CI regenerates the generated artifacts and fails on drift.

**Tech Stack:** Vite 7.1.12, React 19.2, TypeScript 5.9, `marked` (zero dependencies), `yaml` (zero runtime dependencies), `react-dom/server` (already a React dependency) for prerender, Tailwind CSS 4.3.3 for docs chrome, Playwright 1.55, Vitest 3.2.4 + jsdom. All XUI packages from the workspace.

**Spec:** `docs/architecture.md` §§8, 13, 22, 45–55; execution program §5; Phase 12 scope in the execution program; ADR `DOCS-001` (Accepted).

## Global Constraints

- Start after Phase 8 and the `COMP-001` alignment PR are merged; Phase 12 may run in parallel with Phase 10. Document the final API (`side` / `distance` / `align` / `alignmentOffset`, dismiss `'escape'`), not the pre-alignment names.
- Docs are data. Props tables, exports, classes, `data-*`, CSS variables, and token names are generated from the built package; a hand-edited manifest is a defect. Never write a second hand-maintained API copy.
- Every public component has one fragment and at least one real example. A component without them fails CI.
- Every example is a real module: it compiles, it renders in jsdom, and it is opened in a browser test for its category.
- Public props in docs must use XUI names. Engine props (`sideOffset`, `avoidCollisions`, `asChild`, `forceMount`, …) must not appear in fragments, examples, or the manifest.
- Compound namespaces are documented as server-safe (`import { Tabs }` from the root or `@xui/react/tabs`), with part-level imports shown. No docs example may require `'use client'` to repair packaging.
- Every route is a real static HTML document (`dist/components/button/index.html`); no hash routing. Content must be visible with JavaScript disabled; examples hydrate as an enhancement.
- The Markdown fragments, `components.json`, and `llms.txt` are AI-facing sources of truth and are published at the artifact root (`dist/components.json`, `dist/llms.txt`, `dist/docs/components/*.md`) together with the site.
- The docs site is static, private, and never published to npm. It depends on public packages only.
- Examples use public imports only (`@xui/react`, `@xui/react/*`, `@xui/data-grid`, `@xui/theme/*`, `@xui/tailwind`). No internal or engine imports.
- `components.json` and `llms.txt` are committed generated artifacts with a `sourceHash`; no timestamps.
- Docs visual evidence is part of the phase gate. Pixel baselines for docs chrome are optional; Core component baselines remain the Phase 8 suite.
- Do not modify `docs/architecture.md`. New decisions are ADRs (`DOCS-001`).
- Do not touch mutable git config. Commit with `git -c user.name='xunserver' -c user.email='16137311+xunserver@users.noreply.github.com' commit ...`.
- Do not disable, skip, or `--no-verify` a check.

## Documentation Data Model

### Fragment location

```text
docs/components/<slug>.md                    # one per public component
docs/components/examples/<slug>/<name>.tsx   # real, compiled examples
```

`<slug>` matches the package subpath (`button`, `dropdown-menu`, `data-grid`).
`data-grid` is documented from `@xui/data-grid` with `package` and `stability`
distinguishing it from Core.

### Frontmatter schema

```yaml
---
name: Button
slug: button
category: actions
package: "@xui/react"
importPath: "@xui/react/button"
stability: stable            # stable | beta | experimental
since: 1.0.0-rc.0
summary: "Primary action control with five variants and four sizes."
parts:
  - name: Button
    props: ButtonProps
    element: button
examples:
  - id: basic
  - id: variants
propDefaults:
  variant: secondary
  size: md
a11y:
  keyboard:
    - "Enter and Space activate the button."
  notes:
    - "Loading sets aria-busy and blocks activation."
theming:
  classes: [".xui-button"]
  dataAttributes: ["data-variant", "data-size", "data-disabled", "data-loading"]
  cssVariables: ["--button-bg", "--button-fg", "--button-border"]
related: [icon-button, button-group]
---
```

Required sections in every fragment:

```text
## Overview
## Usage
## Props            <!-- generated:props -->
## Accessibility
## Theming
## Examples         <!-- generated:examples -->
## Related
```

The `Props` and `Examples` sections contain only the generated markers; the
content is injected by the renderer. Hand-written prop tables are rejected by
`tests/docs/frontmatter.test.ts`.

### Manifest schema (`apps/docs/public/components.json`)

```json
{
  "schemaVersion": 1,
  "sourceHash": "sha256:…",
  "generatedBy": "scripts/docs/build.mjs",
  "core": { "package": "@xui/react", "version": "1.0.0-rc.0", "subpaths": ["button", "…"] },
  "dataGrid": { "package": "@xui/data-grid", "version": "0.1.0", "stability": "beta" },
  "themes": ["trading-dark", "trading-light", "company"],
  "densities": ["compact", "default", "comfortable"],
  "tokens": [
    { "name": "--xui-background", "values": { "trading-dark": "#0b0f14", "trading-light": "#f7f9fb" } }
  ],
  "components": [
    {
      "name": "Button",
      "slug": "button",
      "category": "actions",
      "package": "@xui/react",
      "imports": ["@xui/react", "@xui/react/button"],
      "stability": "stable",
      "summary": "…",
      "parts": [{ "name": "Button", "propsType": "ButtonProps", "element": "button" }],
      "props": [
        { "name": "variant", "type": "\"primary\" | \"secondary\" | …", "optional": true, "default": "secondary" }
      ],
      "variants": ["primary", "secondary", "outline", "ghost", "danger"],
      "sizes": ["xs", "sm", "md", "lg"],
      "classes": [".xui-button"],
      "dataAttributes": ["data-variant", "data-size", "data-disabled", "data-loading"],
      "cssVariables": ["--button-bg", "--button-fg", "--button-border"],
      "keyboard": ["Enter and Space activate the button."],
      "examples": [{ "id": "basic", "path": "docs/components/examples/button/basic.tsx" }],
      "docs": "#/components/button"
    }
  ]
}
```

Generation rules:

- Props come from the TypeScript compiler API over `dist/**/*.d.ts`; `optional`
  comes from the question token; `type` is the printed type; `default` comes from
  `propDefaults` and is validated against the prop name.
- `variants`/`sizes` come from literal-union type aliases (`ButtonVariant`,
  `ButtonSize`) when present, or from `propDefaults`-adjacent frontmatter.
- Classes, `data-*`, and CSS variables are declared in frontmatter and verified
  against `packages/react/dist/styles.css` / `packages/data-grid/dist/styles.css`
  and component source. A declared token that does not exist fails the build.
- Arrays that are semantically unordered (classes, data attributes, CSS
  variables, subpaths, examples) are sorted; union order is preserved.
- `sourceHash` covers every input file; `generatedAt` is never written. Running
  the generator twice produces byte-identical output.

### `llms.txt`

Generated from the manifest plus a fixed template:

```text
# XUI
> Short description and version.

## Install
## CSS order
## Theme and density
## Composition (render only)
## State vocabulary
## Server Components and compound namespaces
## DataGrid (separate 0.x package)
## Components
table: name | import | summary | docs
## Common pitfalls
## Machine-readable manifest
```

Required pitfalls: no `asChild`; no engine props; no Tailwind requirement for
Core; import order (theme → react styles → data-grid styles → tailwind); client
boundaries; compound namespaces are server-safe; DataGrid is not Table; no
Workspace APIs; layout persistence is app-owned.

## Docs Site

```text
apps/docs/
├─ package.json                  # @xui/docs, private
├─ index.html
├─ vite.config.ts                # base './', alias @xui/docs-examples
├─ tsconfig.json
├─ public/
│  ├─ components.json            # generated, committed
│  └─ llms.txt                   # generated, committed
└─ src/
   ├─ main.tsx                   # hydrateRoot
   ├─ entry-server.tsx           # render(path) -> HTML
   ├─ router.ts                  # path parsing shared by client and server
   ├─ App.tsx                    # path-based router
   ├─ docs.ts                    # raw glob + frontmatter parse
   ├─ generated/examples.tsx     # generated registry
   ├─ pages/{HomePage,ComponentsPage,ComponentPage,GuidePage,NotFoundPage}.tsx
   ├─ components/{DocsShell,Nav,PropsTable,ExampleFrame,StatusBadge,ThemeToggle}.tsx
   └─ styles.css
```

Routes (real paths, one static HTML document each):

```text
/                          overview + quick start
/components/               category index
/components/<slug>/        component page
/guides/installation/
/guides/theming/
/guides/ai/                rendered llms.txt guidance
/guides/data-grid/
```

Page behavior:

- Component page shows: status badge, package/imports, generated props table,
  variants/sizes, keyboard/a11y notes, theming hooks, live examples, related
  links.
- `ExampleFrame` renders the real example, a code link to its file, and a
  "source" disclosure. Examples share `ExampleProviders` (Tooltip/Toast
  providers) from `apps/docs/src/components/ExampleProviders.tsx`.
- Navigation uses real `<a href>` links. The client hydrates the static HTML and
  takes over routing for in-app navigation; the server-rendered HTML remains the
  source for crawlers.
- Theme toggle sets `data-xui-theme` on the docs shell and persists in
  `localStorage`; the docs chrome uses the same theme CSS as consumers.
- The DataGrid guide notes the separate package, CSS import, fixed row height,
  realtime store contract, and beta stability.
- No client-side search in Phase 12; navigation and the components index are
  generated from the manifest.

Build and deploy:

```bash
pnpm docs:build
# 1. scripts/docs/build.mjs -> manifest, llms, example registry
# 2. vite build             -> client assets + index.html template
# 3. vite build --ssr src/entry-server.tsx
# 4. node scripts/docs/prerender.mjs -> dist/<route>/index.html
# 5. copy docs/components/*.md, components.json, llms.txt, examples to dist/docs
# output: apps/docs/dist (static, relative base)
```

Prerender contract:

- `entry-server.tsx` exports `render(path: string): string` and uses the same
  `App`/`router` as the client.
- `prerender.mjs` enumerates every route from the manifest plus the fixed guide
  routes, calls `renderToString`, and writes `dist/<route>/index.html`.
- Pages that need client state (theme toggle, live examples) render a stable
  server default and hydrate on the client. No route may render an empty shell.
- A `javaScriptEnabled: false` browser context must still see the page title,
  heading, props table, and theming section.

---

### Task 1: Fragment and example scaffolding

**Files:** `docs/components/*.md`, `docs/components/examples/**`, `apps/docs/package.json`, configs.

- [ ] **Step 1: Create the docs app package and configs.** Private package
  `@xui/docs`; dependencies on the four XUI packages, React, `marked`, `yaml`;
  dev dependencies Vite, React plugin, TypeScript. `vite.config.ts` sets
  `base: './'`, `@xui/docs-examples` alias to `docs/components/examples`, and
  `server.fs.allow` for the repo root. Add `entry-server.tsx`, `router.ts`, and
  `scripts/docs/prerender.mjs` skeletons; the client entry uses `hydrateRoot`.
- [ ] **Step 2: Create the frontmatter validator** (`scripts/docs/frontmatter.mjs`)
  and a test fixture with one valid and one invalid fragment. Validate required
  keys, categories, stability values, part/props names, required sections, and
  example file existence.
- [ ] **Step 3: Create the example contract.** Each example is a default-exported
  component with `data-testid="example-<slug>-<name>"` and public imports only.
  `apps/docs/src/components/ExampleProviders.tsx` supplies Tooltip/Toast
  providers once.
- [ ] **Step 4: Commit** (`feat(docs): scaffold fragments, examples, and the docs app`).

### Task 2: Manifest and llms generator

**Files:** `scripts/docs/build.mjs`, `scripts/docs/check.mjs`, `apps/docs/public/{components.json,llms.txt}`, `apps/docs/src/generated/examples.tsx`.

- [ ] **Step 1: Implement the generator** per the schema. Use the TypeScript
  compiler API to read the declaration closure, parse CSS/theme files, merge
  frontmatter, and write:
  - `apps/docs/public/components.json`
  - `apps/docs/public/llms.txt`
  - `apps/docs/src/generated/examples.tsx`
  The build also copies the fragments, manifest, llms, and examples to
  `apps/docs/dist/docs/` and `apps/docs/dist/` per the published-artifact
  contract.
- [ ] **Step 2: Implement `--check`.** Regenerate to a temp directory, compare
  byte-for-byte with the committed artifacts, and print a unified diff and the
  `pnpm docs:build` instruction on mismatch.
- [ ] **Step 3: Write `tests/docs/manifest.test.ts`:**
  - every subpath in `packages/react/package.json` has a fragment and every
    fragment maps to a subpath or to `@xui/data-grid`;
  - every public interface in the declaration closure appears as a part;
  - every manifest prop exists on the interface and every interface key appears
    in the manifest;
  - no engine prop name appears anywhere in the manifest;
  - every class/`data-*`/CSS variable exists in the built CSS or component
    source;
  - every example path exists and matches its id;
  - `sourceHash` matches a fresh computation;
  - `llms.txt` contains the required sections and all component names.
- [ ] **Step 4: Write `tests/docs/frontmatter.test.ts`:** required sections,
  generated markers only, no hand-written props tables, related links resolve.
- [ ] **Step 5: Run and commit** (`feat(docs): generate the component manifest and llms guide`).

### Task 3: Component fragments and examples (by category)

Write one fragment and the required examples for every component. Split the work
by category so each commit is reviewable.

- [ ] **Step 1: Actions** — Button, IconButton, ButtonGroup, Toggle, ToggleGroup.
  Examples: basic, variants/sizes, composed group, pressed state, icon-only with
  `aria-label`.
- [ ] **Step 2: Forms** — Field, Input, InputGroup, Textarea, NumberField,
  Checkbox, RadioGroup, Switch, NativeSelect, Select, Combobox.
  Examples: native API, Field invalid/description, prefix/suffix, tri-state,
  controlled select, combobox filter, disabled/readonly.
- [ ] **Step 3: Overlay** — Popover, Dialog, Tooltip, DropdownMenu, ContextMenu,
  AlertDialog, Drawer.
  Examples: open/closed, render-composed item, menu checkbox/radio/submenu,
  alert confirm, drawer side, tooltip non-interactive.
- [ ] **Step 4: Navigation** — Tabs, Accordion, Collapsible, Breadcrumb,
  Pagination.
  Examples: string identity, no implicit selection, manual activation,
  single/multiple accordion, collapsed content, current page.
- [ ] **Step 5: Feedback** — Alert, Toast, Progress, Spinner, Skeleton,
  EmptyState.
  Examples: tones, toast trigger, progress values, loading/empty compositions.
- [ ] **Step 6: Display** — Badge, Avatar, Card, Kbd, Separator, DescriptionList.
  Examples: tones/shapes, card composition, semantic list.
- [ ] **Step 7: Desktop** — Toolbar, Panel, Resizable.
  Examples: roving toolbar, panel header/body, nested split with explicit units.
- [ ] **Step 8: Data** — Table.
  Examples: native thead/tbody, caption, row header.
- [ ] **Step 9: Utility** — VisuallyHidden.
  Example: screen-reader label with a visible icon.
- [ ] **Step 10: DataGrid** — `@xui/data-grid` (package-scoped fragment).
  Examples: minimal grid, controlled state, realtime store, manual sorting.
- [ ] **Step 11: Run the manifest/examples tests and commit per category**
  (`docs(components): document the <category> components`).

### Task 4: Docs app pages and navigation

**Files:** `apps/docs/src/{App.tsx,pages/*,components/*,styles.css}`.

- [ ] **Step 1: Build the shell** with a path-based router, sidebar grouped by
  category, page title, status badge, and theme toggle. The same router is used
  by `entry-server.tsx` for prerender.
- [ ] **Step 2: Component page** renders frontmatter, generated props table,
  variants/sizes, keyboard/a11y, theming hooks, live examples, source links, and
  related components.
- [ ] **Step 3: Guides** render the install, theming, AI, and DataGrid content
  from the manifest/llms template.
- [ ] **Step 4: Accessibility of the docs itself:** skip link, landmark
  structure, focus-visible, keyboard navigation, color contrast, no motion-only
  state.
- [ ] **Step 5: Browser smoke tests** (`tests/browser/docs.spec.ts`) for routes,
  theme toggle, an interactive example, manifest fetch, llms fetch, no console
  errors, and a `javaScriptEnabled: false` context that sees the component
  heading and props table on `/components/button/`.
- [ ] **Step 6: Commit** (`feat(docs): render the component site from generated data`).

### Task 5: Example compilation, artifact, and link validation

- [ ] **Step 1: `tests/docs/examples.test.tsx`** mounts every example through
  `ExampleProviders` in jsdom, asserts the root test id, at least one documented
  class, no console errors, and cleanup.
- [ ] **Step 2: `tests/docs/links.test.ts`** resolves every internal link
  (`#/components/<slug>`, guide routes, repo-relative links) and every
  `related` entry; fails on a missing page or fragment.
- [ ] **Step 3: `tests/docs/artifact.test.ts`** runs `pnpm docs:build` and asserts:
  - every route has `dist/<route>/index.html` with the page heading and props
    table in the raw HTML (no JS required);
  - `dist/components.json`, `dist/llms.txt`, and every
    `dist/docs/components/<slug>.md` exist and match their sources byte-for-byte;
  - `dist/docs/examples/<slug>/<name>.tsx` exists for every manifest example;
  - `llms.txt` links resolve to the published manifest and fragments.
- [ ] **Step 4: `tests/architecture/phase-12-contract.test.ts`** asserts:
  - the docs app is private and has no publish config;
  - examples import only public packages;
  - docs fragments/manifest contain no engine prop names or `asChild`;
  - every fragment documents the server-safe namespace import form;
  - `components.json` and `llms.txt` carry the generated header/sourceHash;
  - the docs app does not import `packages/react/src/internal`;
  - the site has no hash-routing links.
- [ ] **Step 5: Commit** (`test(docs): compile every example, validate links, and publish AI artifacts`).

### Task 6: Visual acceptance and CI

**Files:** `tests/browser/docs-visual.spec.ts`, `playwright.config.ts`, `package.json`, `.github/workflows/ci.yml`.

- [ ] **Step 1: Add a `docs` Playwright project** with a webServer for
  `pnpm --filter @xui/docs preview` at `127.0.0.1:4190`.
- [ ] **Step 2: Visual evidence matrix:**
  - `docs--dark--home--1440x900.png`, `docs--light--home--1440x900.png`
  - `docs--dark--components-index--1440x900.png`
  - one page per category (actions, forms, overlay, navigation, feedback,
    display, desktop, data, utility, data-grid)
  - `docs--dark--component-button--1440x900.png` plus one interactive example
    open (Dialog)
  - `docs--dark--home--390x844.png` (mobile)
- [ ] **Step 3: Per-component docs coverage.** `tests/docs/manifest.test.ts`
  asserts every component page has: generated props table, at least one
  example, keyboard notes (or an explicit "none"), theming classes/data
  attributes/CSS variables (or explicit "none"), and a related list.
  `docs-visual.spec.ts` screenshots the default state of every component page in
  groups of categories and fails if a page renders no example.
- [ ] **Step 4: Wire CI:** `pnpm docs:check`, `pnpm docs:build`, the `docs`
  browser project, and the `docs-visual-evidence` artifact upload.
- [ ] **Step 5: Record the visual conclusions** in the PR (docs chrome, category
  pages, mobile, one interactive example).
- [ ] **Step 6: Commit** (`test(docs): add docs visual evidence and CI gates`).

### Task 7: Index, README, ADR link, full gate, PR

- [ ] **Step 1: Update the execution program / phase index** with the Phase 12
  plan link and the `DOCS-001` link.
- [ ] **Step 2: README** in `apps/docs` and a short root README section: what
  the site is, how to run/build, that it is static and private, and that
  fragments/examples are the source of truth.
- [ ] **Step 3: Full gate.**

  ```bash
  pnpm docs:build
  pnpm docs:check
  pnpm test -- tests/docs
  pnpm typecheck
  pnpm docs:build && pnpm exec playwright test tests/browser/docs.spec.ts --project=docs
  pnpm docs:visual:evidence
  git status --short
  ```

- [ ] **Step 4: Open the PR** (`Phase 12: AI-friendly docs, manifest, and llms.txt`)
  with the DoD checklist, the manifest/llms examples, the visual conclusions,
  the no-baseline risk, and the commands. End with the generated-with line.
- [ ] **Step 5: Watch checks** (`gh pr checks --watch`), fix, push, do not merge.

---

## Component Coverage Table

Every row requires a fragment, at least one example, a generated props table,
keyboard/a11y notes, theming hooks, and a docs-page screenshot. "Interactive"
means an example that opens/selects/toggles the component; non-interactive
components still need a default example.

| Category | Components | Required example states |
| --- | --- | --- |
| Actions | Button, IconButton, ButtonGroup, Toggle, ToggleGroup | default, variants/sizes, loading/disabled, pressed, group |
| Forms | Field, Input, InputGroup, Textarea, NumberField, Checkbox, RadioGroup, Switch, NativeSelect, Select, Combobox | default, invalid/description, disabled/readOnly, open/checked/pressed, native API |
| Overlay | Popover, Dialog, Tooltip, DropdownMenu, ContextMenu, AlertDialog, Drawer | closed, open, focus/keyboard, render-composed item, non-interactive tooltip |
| Navigation | Tabs, Accordion, Collapsible, Breadcrumb, Pagination | default, active/open, no implicit selection, keyboard |
| Feedback | Alert, Toast, Progress, Spinner, Skeleton, EmptyState | default, tones/values, loading/empty |
| Display | Badge, Avatar, Card, Kbd, Separator, DescriptionList | default, variants/shapes, composition |
| Desktop | Toolbar, Panel, Resizable | default, vertical/nested, keyboard resize, disabled |
| Data | Table | native table with caption and row header |
| Utility | VisuallyHidden | visible sibling + hidden accessible text |
| DataGrid (beta) | DataGrid | minimal grid, controlled state, realtime, manual sorting |

## Visual Acceptance Contract

The docs site is not a component, but its pages are the acceptance surface for
the documentation. Phase 12 requires screenshot evidence and a written
conclusion; it does not commit pixel baselines (Phase 8 baselines remain the Core
component baselines).

| Area | Required evidence |
| --- | --- |
| Docs chrome | dark and light home at 1440×900, mobile home at 390×844 |
| Navigation | components index with all categories and 45 entries |
| Component pages | one screenshot per category page and one per interactive example open (Dialog), each showing the title, props table, theming hooks, and examples |
| Coverage | every component page renders at least one example and a props table; the manifest test enforces it |
| Theme | docs chrome uses `data-xui-theme`; switching changes computed tokens without reload |
| Accessibility | skip link, landmarks, keyboard nav, focus-visible, contrast |
| No-baseline risk | the PR states that docs pixel baselines are not committed and that Core baselines cover components, not docs chrome |

Gate rule: no docs visual evidence or written conclusion means Phase 12 does not
pass.

## Definition of Done Evidence Map

| Scope requirement | Evidence |
| --- | --- |
| Every component has a frontmatter fragment with props, examples, a11y, theming | `tests/docs/frontmatter.test.ts` + `tests/docs/manifest.test.ts`; the coverage table above |
| Props tables are generated, not hand-written | Manifest test compares every interface key to the manifest; frontmatter test rejects hand-written prop tables |
| Examples are real, tested files | `tests/docs/examples.test.tsx` mounts every example; `docs.spec.ts` opens one per category |
| `components.json` includes name/imports/props/variants/sizes/data/CSS/examples | Manifest schema test and byte-identical regeneration |
| `llms.txt` has install, composition, state, pitfalls, component index | `tests/docs/manifest.test.ts` section assertions |
| Static docs site with build/deploy output | `pnpm docs:build` → `apps/docs/dist`; every route has `index.html`; docs browser project; README |
| Static HTML is crawler/AI-readable without JS | `tests/docs/artifact.test.ts` + `docs.spec.ts` with `javaScriptEnabled: false` |
| AI artifacts published at the artifact root | `dist/components.json`, `dist/llms.txt`, `dist/docs/components/*.md`, `dist/docs/examples/**`; `tests/docs/artifact.test.ts` byte-compares them to sources |
| Fixtures remain the source of truth | Docs examples import public packages; the docs build does not replace fixture tests; Phase 10 app is linked, not duplicated |
| Manifest matches dist exports | Manifest test walks `packages/react/package.json` and the declaration closure |
| Every example compiles and runs | `pnpm typecheck`, `tests/docs/examples.test.tsx`, docs browser tests |
| Links valid | `tests/docs/links.test.ts` |
| No engine names / `asChild` in docs | `tests/architecture/phase-12-contract.test.ts` |
| Visual acceptance | Docs visual matrix + written conclusions; CI artifact |
| New decision recorded | `docs/adr/DOCS-001-docs-site-and-manifest.md` |

## Deferred

- Full-text client-side search, versioned docs, and i18n.
- MDX, API playgrounds, and live code editing.
- Automatic screenshots for every component page state; Phase 12 screenshots
  categories and interactive examples, not every state.
- Publishing the docs site from CI; 运维 deploys `apps/docs/dist` on request.
- Hash routing. Rejected because it hides content from non-JS crawlers and AI
  agents; every page is prerendered instead.
- Docs written against pre-`COMP-001` names; Phase 12 starts after the alignment
  PR and documents only the final vocabulary.

## Self-Review

- Content is data; the manifest and llms.txt are generated and drift-checked.
- Every public component has a fragment and a real example; every example is
  compiled, mounted, and browser-tested.
- Props/classes/`data-*`/CSS variables come from the built package, not prose.
- The site is static, path-routed, private, and uses only public packages; every
  route has a prerendered HTML document, and the Markdown fragments, manifest,
  and `llms.txt` are published at the artifact root.
- Engine names and `asChild` are absent from docs and manifest.
- The visual matrix and the coverage table are part of the gate; missing
  evidence means no phase pass.
- The gate is `pnpm docs:build`, `pnpm docs:check`, `pnpm test -- tests/docs`,
  the docs browser project, the docs visual evidence, and a clean `git status`.
