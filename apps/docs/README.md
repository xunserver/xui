# @xunserver/xui-docs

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
- `src/generated/*` and `public/docs/components/*.md`, written by
  `scripts/docs/build.mjs`.

`components.json`, the props tables, the expanded Markdown fragments, and the
type shapes are generated from `dist/*.d.ts`, the built stylesheets, theme CSS,
and the fragment frontmatter. The published `public/docs/components/<slug>.md`
files contain the rendered props tables, native props, type shapes, and fenced
example sources, so an agent can use a component without running the site. Do
not hand-edit any generated file; run `pnpm docs:build` and commit the result.
The repository snapshot reports `0.0.0`; describe the API as pre-1.0.

## Commands

Run from the repository root:

```bash
pnpm docs:build            # generate artifacts, build, prerender, copy AI artifacts
pnpm docs:check            # byte-compare generated artifacts; fails on drift
pnpm test:docs             # build the docs site, then run the docs tests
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

Public inputs only: the `@xunserver/xui` package and its supported subpaths
(`@xunserver/xui/data-grid`, `@xunserver/xui/theme.css`,
`@xunserver/xui/tailwind`), plus `react`, `react-dom`, `marked`, and `yaml`.
The app must not import package internals or third-party engine types.
