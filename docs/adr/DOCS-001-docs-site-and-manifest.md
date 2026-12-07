# DOCS-001: Documentation site and machine-readable manifest

- **Status:** Accepted (Phase 12)
- **Date:** 2026-12-07
- **Phase:** 12 (AI-Friendly Layer and Docs Site)
- **Spec:** `docs/architecture.md` §§8, 13, 22, 45–55; execution program §5.
- **Supersedes:** none

## Context

Phase 12 must publish:

- one documentation fragment per component (frontmatter, props, examples,
  accessibility notes, theming hooks, state matrix);
- a generated `components.json` manifest;
- `llms.txt` and an agent guide;
- a documentation site with real, tested examples.

The repository already uses Vite 7 + React 19 + Tailwind 4 for every fixture. The
Core is ESM-only and ships precompiled CSS. The docs site must not become a
second source of truth for props: `dist/*.d.ts` and `styles.css` are
authoritative, and the manifest must be reproducible in CI.

"Minimal dependencies" means: no docs framework, no MDX compiler, no server, and
no extra runtime for readers.

## Decision

### Site

Use a **private Vite + React site** at `apps/docs`, with **path-based static
HTML for every page** (no hash routing):

- routes are real paths: `/`, `/components/`, `/components/<slug>/`,
  `/guides/installation/`, `/guides/theming/`, `/guides/ai/`,
  `/guides/data-grid/`;
- the client build produces the hydrated app; a lightweight prerender step
  renders every route to `dist/<route>/index.html` with `react-dom/server`
  (already a React dependency), so crawlers and AI agents that do not execute
  JavaScript still receive the full page content;
- Markdown is rendered by `marked` (zero dependencies) and frontmatter parsed
  by `yaml` (zero runtime dependencies);
- the same XUI theme CSS as consumers, so the docs chrome dogfoods
  `data-xui-theme` / `data-xui-density`;
- live examples are imported from real `.tsx` files (no inline code fences as
  the only source); they hydrate on the client after the static HTML.

Build:

```bash
vite build                              # client assets + index.html template
vite build --ssr src/entry-server.tsx   # server render entry
node scripts/docs/prerender.mjs         # one index.html per route
```

Build output: `apps/docs/dist`, assets with a relative base (`base: './'`).
Deployment is a static upload; no server, no runtime SSR.

### Published AI artifacts

The Markdown fragments, `components.json`, and `llms.txt` are the AI-facing
source of truth and are published **with the site at the artifact root**:

```text
apps/docs/dist/
├─ index.html
├─ components/…                      # prerendered pages
├─ components.json                   # machine-readable manifest
├─ llms.txt                          # agent guide
└─ docs/
   ├─ components/<slug>.md           # expanded, self-contained fragments
   └─ examples/<slug>/<name>.tsx     # the exact example sources
```

`llms.txt` links to `/components.json` and `/docs/components/<slug>.md`.
The source fragments in `docs/components/` contain prose plus generated markers;
`scripts/docs/build.mjs` expands those markers into rendered props tables,
native props, type shapes, accessibility/theming lists, related links, and
fenced example sources. The expanded files are committed under
`apps/docs/public/docs/components/`, byte-compared by `pnpm docs:check`, and
published at the artifact root. This keeps the human-authored fragment small
while giving an AI agent a single file it can use without the site or a build.

### Content layout

```text
docs/components/<slug>.md                 # one fragment per public component
docs/components/examples/<slug>/<name>.tsx # real, tested examples
apps/docs/                                # renderer only
apps/docs/public/components.json           # generated, committed
apps/docs/public/llms.txt                  # generated, committed
```

The docs app does not own prose or examples; it imports them.

### Manifest

`scripts/docs/build.mjs` generates `components.json` and `llms.txt` from:

- `packages/react/dist/index.d.ts` and every `dist/<component>/index.d.ts`
  (TypeScript compiler API, already a dev dependency);
- `packages/react/src/styles.css` and the DataGrid stylesheet
  (classes, `data-*`, component-local variables);
- `packages/theme/src/*.css` (semantic token names and values);
- docs frontmatter (category, summary, examples, a11y, theming, related);
- the DataGrid public types for its beta entry.

The manifest carries a `sourceHash` of all inputs, not a timestamp. CI
regenerates it and fails on any byte difference. No hand-edited manifest.

### llms.txt

`llms.txt` is generated from the same data plus a fixed guide template:
install, CSS import order, theme/density attributes, composition (`render`
only), state vocabulary, server-safe compound namespaces, DataGrid separation,
common pitfalls, and a component index with import paths and docs links.

### Examples

Every example is a real module with a default export and a
`data-testid="example-<slug>-<name>"` root. The docs app renders it; a jsdom test
mounts every example; a browser test opens one interactive example per category.

## Alternatives considered

### Hash routing

Rejected. A hash URL (`#/components/button`) is not a distinct document: a
crawler or AI agent that does not execute JavaScript sees one empty shell, and
the published fragments/manifest are invisible to it. The site must serve real
`/components/button/` pages with prerendered HTML, plus the AI artifacts at the
artifact root. A client-side router may still hydrate those pages, but it is not
the source of the content.

### A pure server-rendered framework

Rejected. Astro, Next, and similar frameworks would add a second build system
and runtime model for a site whose content is Markdown plus React examples. The
lightweight `react-dom/server` prerender produces the same crawler-visible HTML
without a new framework.

### Astro / Starlight

Excellent docs output, but adds Astro, its integrations, and an MDX pipeline for
a site whose content is already structured data. Rejected for dependency and
build-surface size.

### VitePress

Vue-based and framework-coupled; examples are React, so every demo would be an
island. Rejected.

### Docusaurus

Heavy, plugin-driven, and opinionated about versioned docs the project does not
need before 1.0. Rejected.

### Custom static HTML generator with no client runtime

Smallest output, but live component examples would be impossible and the docs
would drift from the real components. Rejected because verifiable examples are
a §5 requirement.

### Hand-written manifest

Rejected: it would drift from `.d.ts` and CSS, the exact failure mode the
manifest exists to prevent.

## Consequences

- `apps/docs` is private and never published; it depends on the four public
  packages plus `react`, `react-dom`, `marked`, and `yaml`.
- Docs content is reviewable as Markdown; props tables are generated at build
  time and are never hand-edited.
- The manifest is a product artifact: adding a component without a fragment or
  an example fails CI.
- The site is static and host-agnostic; 运维 can deploy `apps/docs/dist` without
  a Node server.
- Every route has a static HTML document; content is visible without JavaScript.
  Examples hydrate on the client, but the surrounding page, props table, and
  guidance do not depend on JS.
- `dist/components.json`, `dist/llms.txt`, and `dist/docs/components/*.md` are
  published artifacts. The manifest, the fragments, and the site cannot drift
  because the build copies the same inputs.
- Docs visual evidence is captured with Playwright; pixel baselines for the
  docs chrome are optional and can follow the Core baseline policy.
- The generator is the single place that knows how to read `.d.ts`, CSS, and
  frontmatter; the site and tests consume its output.

## Enforcement

- `tests/docs/manifest.test.ts`: regeneration is byte-identical; every exported
  component has a fragment and at least one example; props/classes/`data-*`/CSS
  variables in the manifest exist in the built declarations or CSS.
- `tests/docs/examples.test.tsx`: every example mounts and contains at least one
  documented class.
- `tests/docs/links.test.ts`: every internal docs link resolves; every fragment
  has the required headings.
- `tests/docs/artifact.test.ts`: after `pnpm docs:build`,
  `apps/docs/dist/components.json`, `apps/docs/dist/llms.txt`, and every
  expanded `apps/docs/dist/docs/components/<slug>.md` exist and match the
  committed generated files; every route has an `index.html`.
- `tests/browser/docs.spec.ts`: built site loads, routes work, an interactive
  example runs, `components.json` and `llms.txt` are served; a
  `javaScriptEnabled: false` context sees the component name, props table, and
  heading for `/components/button/`.
- CI runs `pnpm docs:check`, `pnpm docs:build`, and the docs browser project.
