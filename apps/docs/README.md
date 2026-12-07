# @xui/docs

Private documentation site for XUI. It is never published to npm.

## What it is

A Vite + React site with path-based routes. Every route is prerendered to a static
HTML document by `react-dom/server`, so crawlers and AI agents that do not run
JavaScript still receive the heading, props table, theming hooks, and guidance.
Examples hydrate as an enhancement.

Routes:

```text
/                          overview + quick start
/components/               category index
/components/<slug>/        component page
/guides/installation/
/guides/theming/
/guides/ai/
/guides/data-grid/
```

## Source of truth

The app owns no prose. It imports:

- fragments from `docs/components/*.md`;
- examples from `docs/components/examples/<slug>/*.tsx`;
- `src/generated/*`, written by `scripts/docs/build.mjs`.

`components.json` and the props tables are generated from `dist/*.d.ts`, the
built stylesheets, theme CSS, and the fragment frontmatter. Do not hand-edit any
generated file; run `pnpm docs:build` and commit the result.

## Commands

Run from the repository root:

```bash
pnpm docs:build            # generate artifacts, build, prerender, copy AI artifacts
pnpm docs:check            # byte-compare generated artifacts; fails on drift
pnpm docs:dev              # local dev server on 127.0.0.1:4190
pnpm docs:preview          # preview the built site
pnpm docs:visual:evidence  # Playwright screenshots into test-results/
```

Build output is `apps/docs/dist` with a relative asset base. Deployment is a
static upload; there is no Node server at runtime.

The artifact root contains:

```text
components.json
llms.txt
docs/components/<slug>.md
docs/examples/<slug>/<name>.tsx
```

## Dependencies

Public packages only: `@xui/react`, `@xui/data-grid`, `@xui/theme`,
`@xui/tailwind`, plus `react`, `react-dom`, `marked`, and `yaml`. The app must
not import package internals or third-party engine types.
