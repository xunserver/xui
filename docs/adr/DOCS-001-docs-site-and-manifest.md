# DOCS-001: Documentation site and machine-readable manifest

- **Status:** Proposed (Phase 12)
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

Use a **private Vite + React SPA** at `apps/docs`, with:

- hash routing (`#/components/button`) so the built `dist/` works on any static
  host without rewrite rules;
- Markdown rendered by `marked` (zero dependencies) and frontmatter parsed by
  `yaml` (zero runtime dependencies);
- the same XUI theme CSS as consumers, so the docs chrome dogfoods
  `data-xui-theme` / `data-xui-density`;
- live examples imported from real `.tsx` files (no inline code fences as the
  only source).

Build output: `apps/docs/dist`, assets with a relative base (`base: './'`).
Deployment is a static upload; no server, no SSR.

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
- `tests/browser/docs.spec.ts`: built site loads, routes work, an interactive
  example runs, `components.json` and `llms.txt` are served.
- CI runs `pnpm docs:check` and the docs browser project.
