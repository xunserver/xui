# Single-Package `@xunserver/xui` and X-Prefix Migration Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Publish exactly one npm package, `@xunserver/xui`, containing the Core components, the theme CSS, the Tailwind bridge, and the DataGrid beta as subpaths; and rename every code-internal `xui` identifier to `x` (classes, data attributes, CSS variables, layers, Tailwind utilities, test globals, environment variables, animation names, internal camelCase, and the public `Xui*` types). The project name, repository, site path, package name/subpath prefix, component names, public hook names, and the XUI brand do not change.

**Architecture:** Merge `packages/react`, `packages/theme`, `packages/tailwind`, and `packages/data-grid` into one `packages/xui` package with one `package.json`, one version, one `exports` map, one build, and one tarball. Then apply a scoped codemod in independently green batches: package scope → tokens/variables/layers/keyframes → classes/data/identifiers/types → Tailwind bridge → docs/contracts. Each batch runs the full gate before the next and is its own PR or independently revertible commit sequence.

**Tech Stack:** Node 22, pnpm 11.25, TypeScript 5.9, existing Vitest/Playwright/esbuild gates, the docs generator, contract snapshot generator, release packing script, and site assembler. No new runtime dependency.

**Spec:** `docs/architecture.md` §§3–8, 24, 29, 35, 45–51, 54–55, 59, 61, 63–64; ARCH-015; ADR `NAMING-001`; inventory `docs/reviews/2026-12-08-x-prefix-inventory.md`.

## Scope statement

> Project and package are `xui`; only code-internal identifiers change to the `x` prefix.

Protected: `xui` project/repository, `https://xunserver.cn/xui/` and `/xui/`, brand
`XUI`, package `@xunserver/xui` and its `@xunserver/xui/` subpath prefix,
component names (`Button`, `Dialog`, `DataGrid`, …), public hook names
(`useLocale`, `useToast`, …), historical plan filenames. The old `@xui/*` package
names are migrated to this single target once; after that the package is
`@xunserver/xui`.

Changed: `.x-*` classes, `data-x-*`, `--x-*` variables, `@layer x.*`, Tailwind
`x-*` utilities, `__x*` test globals, `X_*` env vars, `x-spin`, internal
camelCase, and public types `XDate` / `XTime` / `XOption`.

## Global Constraints

- Exactly one published package: `@xunserver/xui`. One version, one `exports`
  map, one tarball, one `package.json` inside the npm artifact.
- The root entry exports all Core components; DataGrid is subpath-only
  (`@xunserver/xui/data-grid`) and marked beta. The root must not import
  DataGrid.
- One version on the `1.0.0-rc` line. DataGrid no longer has an independent
  `0.x` version; beta is a documented status. §59/§61 are amended.
- `react`/`react-dom` are peers; `tailwindcss` is an optional peer for the
  Tailwind bridge subpath. Engine packages are direct dependencies and remain
  implementation details.
- No aliases and no old package names. `@xui/*` was never published; no
  deprecate step, no rename version bump.
- Each batch passes the full gate independently: `pnpm verify`,
  `pnpm test:browser`, `pnpm test:visual`, `pnpm verify:release`,
  `pnpm contracts:check`, `pnpm docs:check`, `pnpm site:check`.
- Visual baselines stay pixel-identical. Any baseline that changes needs a
  separate explanation and test-side approval; never a bulk update.
- Contract snapshots regenerate in the final batch; the diff must be mechanical.
- Historical ADRs/plans/reviews keep the old names; generated artifacts are
  regenerated, not codemodded.
- Start after DatePicker PR #46 is merged and `main` is green.
- Do not modify `docs/architecture.md` in this docs-only PR; the migration
  implementation applies the architecture table after `NAMING-001` acceptance.
- Do not touch mutable git config. Commit with
  `git -c user.name='xunserver' -c user.email='16137311+xunserver@users.noreply.github.com' commit ...`.
- Do not disable, skip, or `--no-verify` a gate.

## Target Subpaths

| Old | New |
| --- | --- |
| `@xui/react` | `@xunserver/xui` |
| `@xui/react/<component>` | `@xunserver/xui/<component>` |
| `@xui/react/styles.css` | `@xunserver/xui/styles.css` |
| `@xui/theme/tokens.css` | `@xunserver/xui/theme/tokens.css` |
| `@xui/theme/trading-dark.css` | `@xunserver/xui/theme/trading-dark.css` |
| `@xui/theme/trading-light.css` | `@xunserver/xui/theme/trading-light.css` |
| (aggregate theme) | `@xunserver/xui/theme.css` |
| `@xui/tailwind` | `@xunserver/xui/tailwind` |
| `@xui/tailwind/index.css` | `@xunserver/xui/tailwind.css` |
| `@xui/data-grid` | `@xunserver/xui/data-grid` |
| `@xui/data-grid/styles.css` | `@xunserver/xui/data-grid/styles.css` |
| `@xui/docs` / `@xui/docs-examples` | `@xunserver/xui-docs` / `@xunserver/xui-docs-examples` |
| `@xui/fixture-*` | `@xunserver/xui-fixture-*` |
| `@xui/example-trading-terminal` | `@xunserver/xui-example-trading-terminal` |
| `@xui/workspace` | `@xunserver/xui/workspace` (docs-only future name; not exported) |

The root barrel exports Core only. DataGrid, theme, styles, and Tailwind are
subpaths. `@xunserver/xui/workspace` is a documentation-only future name; it is
not in `exports`, frozen snapshots, or verify-packed checks. Private packages are
never published.

## Codemod Contract

### Script

`scripts/codemod/x-prefix.mjs`

```bash
node scripts/codemod/x-prefix.mjs --dry-run --scope packages
node scripts/codemod/x-prefix.mjs --write --scope packages
node scripts/codemod/x-prefix.mjs --dry-run --scope tokens
node scripts/codemod/x-prefix.mjs --write --scope tokens
node scripts/codemod/x-prefix.mjs --dry-run --scope classes
node scripts/codemod/x-prefix.mjs --write --scope classes
node scripts/codemod/x-prefix.mjs --dry-run --scope tailwind
node scripts/codemod/x-prefix.mjs --write --scope tailwind
```

- `packages`: package specifiers only.
- `tokens`: variables, layers, keyframes.
- `classes`: classes, data attrs, test globals, env vars, camelCase, public
  `Xui*` types, class strings.
- `tailwind`: bridge keys/utilities.
- `all`: packages → tokens → classes → tailwind.
- `--dry-run` writes `artifacts/x-prefix-report.json` (gitignored) and a file
  summary.
- Skip `node_modules`, `dist`, `.next`, `test-results`, `playwright-report`,
  `coverage`, `.git`, `pnpm-lock.yaml`, `apps/docs/dist`, `site-dist`,
  `artifacts`, `*.tgz`, images.
- Skip historical docs only: `docs/superpowers/plans/**`, `docs/adr/**`,
  `docs/reviews/**`. Do **not** skip `docs/release/**`.
- Generated artifacts (`apps/docs/public/**`, `apps/docs/src/generated/**`,
  `tests/contracts/**`, `tests/visual/**`) are regenerated, not codemodded.

### Protected spans

Mask with unique placeholders before replacement, restore after; or a line/file
allowlist with the same set.

```text
XUI                                  brand (but not XUI_* env vars)
xui                                  project/repository name
xunserver/xui                        repo
github.com/xunserver/xui             repo URL
https://xunserver.cn/xui/            site URL
/xui/                                site base
@xunserver/xui                       package and subpath prefix
Button, Dialog, DataGrid, …          component names
useLocale, useToast, …               public hook names
```

### Package scope replacements

Specific before generic:

```text
@xui/react/styles.css        -> @xunserver/xui/styles.css
@xui/react/                  -> @xunserver/xui/
@xui/react                   -> @xunserver/xui
@xui/theme/                  -> @xunserver/xui/theme/
@xui/theme                   -> @xunserver/xui/theme.css
@xui/tailwind/index.css      -> @xunserver/xui/tailwind.css
@xui/tailwind                -> @xunserver/xui/tailwind
@xui/data-grid/styles.css    -> @xunserver/xui/data-grid/styles.css
@xui/data-grid               -> @xunserver/xui/data-grid
@xui/workspace               -> @xunserver/xui/workspace
@xui/docs-examples           -> @xunserver/xui-docs-examples
@xui/docs                    -> @xunserver/xui-docs
@xui/fixture-                -> @xunserver/xui-fixture-
@xui/example-                -> @xunserver/xui-example-
@xui(?![A-Za-z0-9_/.-])      -> @xunserver/xui   (bare scope reference)
```

The bare rule excludes a following letter, digit, dot, slash, underscore, or
hyphen, so email domains such as `@xui.com` are not changed. No
`@xunserver/x-theme` / `x-tailwind` / `x-data-grid` target exists.
`@xui/workspace` → `@xunserver/xui/workspace` applies only to prose/historical
docs; it creates no `exports` entry, frozen entry, or verify-packed check.

In fixture/example/app `package.json` dependency blocks, delete the standalone
`@xui/theme`, `@xui/tailwind`, and `@xui/data-grid` entries; do not rewrite them
as subpath names. The docs app `noExternal` keeps only `@xunserver/xui`.

### Prefix scope replacements

**tokens** — variables, layers, keyframes:

```text
--xui-                              -> --x-
@layer xui.                         -> @layer x.
\bxui\.(tokens|base|components)\b   -> x.$1
@keyframes xui-([a-z0-9-]+)         -> @keyframes x-$1
animation:\s*xui-([a-z0-9-]+)       -> animation: x-$1
```

**classes** — selectors, data attrs, test globals, env vars, camelCase, types,
class strings:

```text
\.xui-                              -> .x-
data-xui-                           -> data-x-
__xui                               -> __x
\bXUI_([A-Z0-9_]+)                  -> X_$1
\bXui([A-Z][A-Za-z0-9]*)            -> X$1
([a-z])Xui([A-Z])                   -> $1X$2
\bxuiLayers\b                       -> xLayers
\bxuiTheme\b                        -> xTheme
(?<!-)xui-                          -> x-            (string literals / TS/TSX/HTML only)
```

`XuiDate` → `XDate`, `XuiTime` → `XTime`, `XuiOption` → `XOption`,
`XuiVirtualizerEngine` → `XVirtualizerEngine`, `isXuiDate` → `isXDate`,
`formatXuiDate` → `formatXDate`, `parseXuiDate` → `parseXDate`,
`todayXuiDate` → `todayXDate`, `useXuiVirtualizer` → `useXVirtualizer`.

There is **no universal `\bxui-` rule**. CSS animation names are handled by
`tokens`; Tailwind utilities by `tailwind`.

**tailwind** — bridge keys and utilities:

```text
(--color|--radius|--shadow|--font)-xui-  -> $1-x-
(bg|text|border|ring|fill|stroke|from|to|via|outline|divide|accent|caret|decoration|shadow|placeholder|space|gap)-xui-  -> $1-x-
```

### File scopes

| Scope | Includes |
| --- | --- |
| `packages` | every `package.json` (`name`, `workspace:*` deps), every import/export specifier in `packages`, `fixtures`, `examples`, `apps`, `tests`, `scripts`, `docs` (current, including `docs/release/**`), root configs (`playwright*.config.ts`, `vitest.config.ts`, `tsconfig*.json`), root scripts, changesets, release workflow, `RELEASE.md`, contract snapshots, docs generator constants |
| `tokens` | `packages/xui/src/theme/*.css`, `src/styles.css`, `src/data-grid/styles.css`, `src/tailwind/index.css`, theme/token/layer/tailwind tests, `apps/docs/src/styles.css`, `examples/trading-terminal/src/styles/terminal.css`, `scripts/docs/build.mjs` variable/layer regexes |
| `classes` | `packages/xui/src/**/*.{ts,tsx}`, `tests/**`, `fixtures/**`, `examples/**`, `apps/**`, `.github/**`, root `package.json`, `pnpm-workspace.yaml`, current README/docs, class/data selectors in CSS, `scripts/docs/build.mjs` data-attribute regexes |
| `tailwind` | `packages/xui/src/tailwind/index.css`, README/docs/install examples, fixture utilities, `tests/architecture/tailwind-bridge.test.ts`, `tests/architecture/fixtures-vite.test.ts` |

## Full Gate After Every Step

```bash
pnpm verify
pnpm test:browser
pnpm test:visual
pnpm verify:release
pnpm contracts:check
pnpm docs:check
pnpm site:check
```

If a batch changes inputs to snapshots/generated docs, regenerate them in that
batch (`pnpm contracts:update`, `pnpm docs:build`) so the checks pass; include the
generated diff in the same commit.

### Residual check

```bash
rg -n '<pattern>' \
  packages fixtures examples apps tests scripts .github .changeset \
  docs README.md package.json pnpm-workspace.yaml \
  --glob '!docs/superpowers/**' \
  --glob '!docs/adr/**' \
  --glob '!docs/reviews/**' \
  --glob '!apps/docs/public/**' \
  --glob '!apps/docs/src/generated/**' \
  --glob '!tests/contracts/**' \
  --glob '!tests/visual/**' \
  --glob '!**/dist/**' \
  --glob '!**/node_modules/**'
```

Patterns: after packages `@xui/`; after tokens
`--xui-|@layer xui\.|@keyframes xui-|animation:\s*xui-`; after classes
`__xui|XUI_[A-Z]|useXui|\bXui[A-Z]|data-xui-|\.xui-`; after tailwind the utility
prefixes; final all plus `\bxui-`.

## Step 0 — Preflight

- [ ] Confirm DatePicker #46 merged; `main` green. Before #46 there are 47
  component subpaths (including `./calendar`, `./locale`, `./visually-hidden`);
  after #46 there are 48 (adds `./date-picker`). Dependencies gain
  `@react-aria/datepicker 3.17.1` and `@react-stately/datepicker 3.17.1`.
- [ ] **Generate the single-package exports and dependency tables from the
  actual manifests**, not from the document numbers.
  - **Inputs:** `packages/react/package.json` (exports + dependencies),
    `packages/theme/package.json`, `packages/tailwind/package.json`,
    `packages/data-grid/package.json` (exports/deps),
    `tests/contracts/frozen-exports.json`,
    `apps/docs/public/components.json` (`importPath`/`package`), and the ADR
    table between `<!-- exports:start -->`/`<!-- exports:end -->` and
    `<!-- dependencies:start -->`/`<!-- dependencies:end -->`.
  - **Output:** `docs/reviews/YYYY-MM-DD-single-package-derivation.md`, one row
    per entry: `entry | source | derived value | ADR value | status`. Include
    the source package.json key and any mismatch.
  - **Script:** `scripts/release/derive-single-package.mjs` with `--check` and
    optional `--write` (updates the ADR tables between the markers). The script
    strips the JSON/text code fences between the markers before parsing.
    `--check` exits 1 on any of:
    1. an existing **component** subpath missing from the derived table, or a
       derived component subpath that does not exist. The CSS/aggregate entries
       are an explicit allowlist and are expected additions without an old-package
       equivalent: `./styles.css`, `./data-grid/styles.css`, `./theme.css`,
       `./theme/tokens.css`, `./theme/trading-dark.css`,
       `./theme/trading-light.css`, `./tailwind`, `./tailwind.css`,
       `./package.json`. Compare component subpaths to the react exports
       exactly; compare CSS/aggregate entries to the allowlist exactly (missing
       or extra outside the allowlist fails);
    2. a `types` or `import` value differing from the existing package;
    3. a dependency set or exact version differing from the union;
    4. `frozen-exports.json` or `components.json` disagreeing with the derived
       table;
    5. either ADR marker range (`exports:start/end` **and**
       `dependencies:start/end`) differing from the derived table; both groups
       are compared.
  - Run it in the merge PR and add `derive-single-package.mjs --check` to that
    PR's CI (or to the merge-batch gate) as a required step. Do not hand-copy
    the document numbers; the execution-time table wins.
- [ ] Re-run the inventory; update counts.
- [ ] Record baseline gates (full gate above).
- [ ] Run `--dry-run --scope all`; review protected/excluded paths.
- [ ] Branch from latest `main` as `chore/xui-single-package`.
- [ ] Commit the codemod, derivation script, and inventory.

## Step 1 — Merge to one package and move the npm scope

**Why first:** structural, mechanical relative to CSS. A failure isolates to
resolution/build/release wiring.

### 1a. Move source into `packages/xui`

- [ ] Create `packages/xui`.
- [ ] `git mv packages/react/src packages/xui/src` (components + internal).
- [ ] `git mv packages/theme/src packages/xui/src/theme`.
- [ ] `git mv packages/tailwind/src packages/xui/src/tailwind`.
- [ ] `git mv packages/data-grid/src packages/xui/src/data-grid`.
- [ ] `git mv packages/data-grid/bench packages/xui/bench`.
- [ ] Create `packages/xui/src/theme.css` at the src root, aggregating
  `./theme/tokens.css`, `./theme/trading-dark.css`, and
  `./theme/trading-light.css`; it is copied to `dist/theme.css` so its relative
  imports resolve to `dist/theme/*`.
- [ ] Move/merge package metadata: one `package.json`, `tsconfig.json`,
  `README.md`, `LICENSE`; remove the four old package directories.
- [ ] **README merge:** create `packages/xui/README.md` with one install/import
  section for `@xunserver/xui`, then Core components (from the react README),
  theme CSS subpaths, Tailwind bridge, and DataGrid beta subpath (from the
  data-grid README). Remove per-package install instructions and update imports.
- [ ] **CHANGELOG merge:** create `packages/xui/CHANGELOG.md` with a
  "Pre-1.0 history" section preserving the four old changelogs under
  `@xui/react`, `@xui/theme`, `@xui/tailwind`, `@xui/data-grid` headings
  (including the DataGrid 0.1.0 history). Future changesets write the single
  `@xunserver/xui` changelog; do not carry four version histories as separate
  release lines.
- [ ] Root `tsconfig.json` project references collapse to `packages/xui`.
- [ ] DataGrid source imports Core via relative paths (`../button`, …), not
  `@xunserver/xui` self-references; Core never imports DataGrid.
- [ ] `scripts/copy-css.mjs` copies:
  - `src/styles.css` → `dist/styles.css`
  - `src/theme/tokens.css`, `trading-dark.css`, `trading-light.css` →
    `dist/theme/*`
  - `src/theme.css` aggregate → `dist/theme.css`
  - `src/tailwind/index.css` → `dist/tailwind/index.css` and `dist/tailwind.css`
  - `src/data-grid/styles.css` → `dist/data-grid/styles.css`

### 1b. Package manifest

- [ ] `packages/xui/package.json`:
  - `"name": "@xunserver/xui"`, `"type": "module"`, one version (keep
    `1.0.0-rc.0`), `"engines": { "node": ">=22.13.0" }`,
    `sideEffects: ["**/*.css"]`, `private` absent,
    `publishConfig.access: public`, `provenance: true`.
  - `exports` (every JS entry has `types` + `import`; CSS entries are strings):
    - `.`: `{ types: "./dist/index.d.ts", import: "./dist/index.js" }`
    - the **47 current** Core component subpaths (48 after DatePicker #46 adds
      `./date-picker`; includes `./calendar`, `./locale`, `./visually-hidden`):
      `{ types: "./dist/<component>/index.d.ts",
      import: "./dist/<component>/index.js" }`; generate from the actual
      `packages/react/package.json` exports, not from a hand-written list
    - `./data-grid`: `{ types: "./dist/data-grid/index.d.ts",
      import: "./dist/data-grid/index.js" }`
    - `./styles.css`, `./data-grid/styles.css`, `./theme.css`,
      `./theme/tokens.css`, `./theme/trading-dark.css`,
      `./theme/trading-light.css`, `./tailwind`, `./tailwind.css` as string
      entries
    - `./package.json`
    - **no** `./workspace` entry (docs-only future name)
  - `files`: `dist`, `src/**/*.ts`, `src/**/*.tsx`, `src/**/*.css`,
    `!src/**/*.test.ts`, `!src/**/*.test.tsx`, `README.md`, `LICENSE`. The
    packed gate's `assertSourcesResolve` must still resolve every `.map` source
    inside the tarball.
  - `dependencies`: exact versions from the four old packages — `@ariakit/react
    0.4.44`, `@internationalized/date 3.12.4`, the Radix list (accordion 1.3.2,
    alert-dialog 1.2.2, checkbox 1.4.2, collapsible 1.2.2, context-menu 2.4.2,
    dialog 1.3.2, direction 1.2.1, dropdown-menu 2.2.2, popover 1.3.2,
    radio-group 1.5.2, select 2.4.2, switch 1.4.2, tabs 1.2.2, toggle 1.2.2,
    toggle-group 1.2.2, toolbar 1.2.2, tooltip 1.4.2), `@react-aria/calendar
    3.10.1`, `@react-stately/calendar 3.10.1`, and after #46
    `@react-aria/datepicker 3.17.1` + `@react-stately/datepicker 3.17.1`;
    `react-resizable-panels 4.27.1`, `@tanstack/react-virtual 3.14.32`. They install
    with the package but must not enter a Button-only bundle. Regenerate from the
    actual manifests at execution time.
  - `peerDependencies`: `react`, `react-dom` `^19.0.0`;
    `tailwindcss` `^4.0.0` optional via `peerDependenciesMeta`.
  - `/tailwind` is the canonical CSS entry; `/tailwind.css` is the same content
    with an explicit extension for tools that require it.
- [ ] Remove all `workspace:*` dependencies between the former packages.
- [ ] In every fixture/example/app `package.json`, delete the standalone
  `@xui/theme`, `@xui/tailwind`, and `@xui/data-grid` dependencies (they are
  subpaths now) and replace `@xui/react` with `@xunserver/xui`. The docs app
  `noExternal` list keeps only `@xunserver/xui`.
- [ ] Bare package references in READMEs (`@xui/theme`, `@xui/tailwind`) become
  the new subpaths; no bare theme/tailwind package exists.
- [ ] Root `package.json` scripts: replace `@xui/docs`, `@xui/data-grid`,
  `@xui/example-trading-terminal` filters with the private package names;
  `bench:data-grid*` uses `--filter @xunserver/xui`.
- [ ] Private package names: `@xunserver/xui-docs`,
  `@xunserver/xui-docs-examples`, `@xunserver/xui-fixture-*`,
  `@xunserver/xui-example-trading-terminal`.

### 1c. Imports and docs

- [ ] Run `--write --scope packages`.
- [ ] After the codemod, verify every fixture/example/app `package.json`
  dependency is exactly `@xunserver/xui` (plus React/Tailwind as appropriate);
  no `@xunserver/xui/theme.css`, `/tailwind`, or `/data-grid` dependency keys.
- [ ] Manually verify the target subpaths table at the top of this plan.
- [ ] Update the **active** Phase 13 W1 implementation spec
  (`docs/superpowers/plans/2026-12-08-phase-13-w1-implementation.md`) to the new
  package/subpaths and `XDate`/`XTime`/`XOption`; historical plans keep old
  names.
- [ ] Update docs fragments/examples, `components.json` `package`/`imports`,
  `llms.txt`, Next RSC fixture, and `docs/release/RELEASE.md`.
- [ ] Update `apps/docs/vite.config.ts` alias/`noExternal` (only
  `@xunserver/xui`) and remove standalone theme/tailwind/data-grid package
  references.
- [ ] Update root/Playwright configs and scripts.

### 1d. Changesets, contracts, release wiring

- [ ] `.changeset/config.json` `ignore` private names.
- [ ] Every existing changeset key → `@xunserver/xui`.
- [ ] `tests/contracts/frozen-exports.json`: one package with all subpaths;
  DataGrid subpath included; delete old package keys; **no `workspace` subpath**.
  `frozen-data-grid.json` remains the DataGrid subpath surface; `frozen-props.json`
  includes `XDate`/`XTime`/`XOption`/`XVirtualizerEngine`.
- [ ] `tests/architecture/{public-surface,react-package,publish-metadata,release-workflow,workspace,package-graph}.test.ts`:
  - one non-private package `@xunserver/xui`;
  - no `@xunserver/x-theme`/`x-tailwind`/`x-data-grid`/`@xunserver/x`;
  - DataGrid not in root barrel; subpath only;
  - DataGrid source imports Core; Core never imports DataGrid;
  - tailwind is optional peer.
- [ ] `.github/workflows/release.yml`: single package, version assertion, tag,
  tarball `xunserver-xui-<v>.tgz`; remove `publish_data_grid`.
- [ ] `docs/release/RELEASE.md`: single package, theme/tailwind/data-grid
  subpaths, Trusted Publishing single.
- [ ] `scripts/release/verify-packed.mjs`: one tarball, one
  `node_modules/@xunserver/xui`; import root + component + data-grid + theme +
  tailwind subpaths; assert every theme/tailwind/data-grid CSS file exists;
  assert DataGrid public types (`DataGridHandle`, `DataGridColumn`, etc.) are in
  the `/data-grid` declaration closure; count `package.json` entries in the tar
  listing and require exactly one.
- [ ] `fixtures/release-consumer`: one file dependency; update styles/imports;
  verify the theme, tailwind, and data-grid subpaths from the single tarball.

### 1e. Lockfile and gates

- [ ] `pnpm install` (regenerate lockfile).
- [ ] Run the full gate; in particular `pnpm install` and `pnpm verify:release`
  must pass before starting the prefix batches.
- [ ] Grep for residual old package specifiers (current tree, including
  `docs/release`); expected none.
- [ ] Commit `refactor: merge into the single @xunserver/xui package`.

## Step 2 — Tokens, variables, layers, keyframes

- [ ] Run `--write --scope tokens`.
- [ ] Verify:
  - `@layer theme, base, x.tokens, x.base, x.components;` in every CSS entry;
  - `--x-*` in theme/components/DataGrid; bridge values `var(--x-*)` but keys
    stay `--color-xui-*` until step 4;
  - `@keyframes x-spin` / `animation: x-spin` in `styles.css` / `terminal.css`;
  - `scripts/docs/build.mjs` variable/layer regexes;
  - theme/css/layer tests; update `tailwind-bridge.test.ts` temporarily to old
    keys with new values.
- [ ] Regenerate contracts/docs in this batch; run the full gate.
- [ ] Commit `refactor(css): rename the xui token and layer prefix to x`.

## Step 3 — Classes, data attributes, identifiers, public types

- [ ] Run `--write --scope classes`.
- [ ] Verify:
  - `data-x-theme`/`data-x-density`, internal anchors;
  - `.x-*` selectors in Core/DataGrid/docs CSS and class strings;
  - `__x*` test globals, `X_*` env vars, `useXVirtualizer`,
    `isXDate`/`formatXDate`/`parseXDate`/`todayXDate`;
  - public types `XDate`/`XTime`/`XOption`/`XVirtualizerEngine` in source,
    manifest, docs, consumer typecheck, and packed artifact;
  - `scripts/docs/build.mjs` data-attribute regex.
- [ ] Regenerate contracts/docs in this batch; run the full gate.
- [ ] `pnpm test:visual` against unchanged baselines; any diff is a selector bug.
- [ ] Commit `refactor: rename xui classes, identifiers, and public types to x`.

## Step 4 — Tailwind bridge

- [ ] Run `--write --scope tailwind`.
- [ ] Update `--color-x-*`, `--radius-x-*`, `--shadow-x-*`, `--font-x-*` keys
  and `bg-x-*`/`text-x-*`/`border-x-*`/`shadow-x-*` utilities in fixtures,
  examples, docs, tests.
- [ ] Update `tailwind-bridge.test.ts` and `fixtures-vite.test.ts` to final keys.
- [ ] Regenerate docs/contracts if affected; run the full gate.
- [ ] Commit `refactor(tailwind): rename the bridge namespace to x`.

## Step 5 — DataGrid subpath verification

- [ ] Run `pnpm test -- tests/data-grid tests/components/data-grid.test.tsx`,
  `pnpm bench:data-grid:check`, `pnpm test:browser -- tests/browser/data-grid.spec.ts`.
- [ ] Extend `root-import-isolation.test.ts`: a Button-only root bundle must not
  contain `x-data-grid`, `DataGrid`, or `@tanstack` markers; bundle
  `dist/data-grid/index.js` as a positive control and assert those markers are
  present. Keep the byte comparison and static check as supplements.
- [ ] Confirm DataGrid is subpath-only (`@xunserver/xui/data-grid`), not in the
  root barrel; `.x-data-grid-*` and `--x-*` consistent; beta docs.
- [ ] Run the full gate.
- [ ] Record verification (commit only if a fix is needed).

## Step 6 — Examples, fixtures, docs, generated output

- [ ] Update the trading terminal (`data-x-theme`, `--x-*`, `bg-x-*`,
  `x-button` class strings) and `fixtures/release-consumer`.
- [ ] Update current docs/READMEs/fragments; regenerate `pnpm docs:build`.
- [ ] Verify `components.json` package/imports use `@xunserver/xui` and
  subpaths, classes/data/vars use `x`, `llms.txt` uses new imports.
- [ ] Run docs/terminal browser tests, `pnpm site:check`, then the full gate.
- [ ] Commit `docs(examples): migrate the current docs and examples to the xui package`.

## Step 7 — Contract snapshots, visual, release gates

- [ ] `pnpm contracts:update`; review `git diff tests/contracts` (one package;
  subpaths; classes/data/vars/types; mechanical).
- [ ] Add `tests/architecture/no-xui-prefix.test.ts`:
  - no `@xui/`, `--xui-`, `data-xui-`, `.xui-`, `@layer xui.`, `__xui`,
    `XUI_`, keyframes `xui-`, `useXui`, `Xui*` types, utility `-xui-`, or
    class strings;
  - exactly one non-private package `@xunserver/xui`; one tarball/one
    `package.json`;
  - no `@xunserver/x`, `x-theme`, `x-tailwind`, `x-data-grid`;
  - allowed: brand, repo/site URLs, project name, component/public hook names,
    old tarball names, historical docs.
- [ ] Run the full gate including `pnpm verify:release`.
- [ ] Commit `test(contracts): freeze the single xui package and x-prefixed names`.

## Step 8 — Architecture update, release notes

- [ ] `NAMING-001` is Accepted; apply the architecture table below in a
  dedicated commit.
- [ ] Add the reserved-namespace note to README/install guide, including the
  Tailwind `@theme` `--color-x-*` warning.
- [ ] Add errata where useful (`PRIM-003`, `COMP-002` type names); leave other
  historical ADRs as history.
- [ ] Do **not** add a version-bump changeset; `@xui/*` was never published.
  Rename package keys; next Version Packages advances the single version.
- [ ] Commit `docs: record the single xui package and x-prefix architecture`.

## Architecture Edits (after NAMING-001 acceptance)

| Section | Old | New |
| --- | --- | --- |
| §3 | `@xui/data-grid`, `@xui/workspace` | `@xunserver/xui/data-grid`, `@xunserver/xui/workspace` |
| §4.1 / §4.2 | `--xui-*` reference/semantic tokens | `--x-*` |
| §4.4 | `--xui-button-primary-hover` | `--x-button-primary-hover` |
| §5 | `--xui-control-height-sm` | `--x-control-height-sm` |
| §7 | `data-xui-theme`, `data-xui-density` | `data-x-theme`, `data-x-density` |
| §8.1 | `@import "@xui/theme/trading-dark.css"`, `@xui/react/styles.css`, `@xui/data-grid/styles.css`, `@xui/tailwind` | `@xunserver/xui/theme/trading-dark.css`, `@xunserver/xui/styles.css`, `@xunserver/xui/data-grid/styles.css`, `@xunserver/xui/tailwind` |
| §8.2 | `.xui-*` class examples | `.x-*` |
| §8.5 | `bg-xui-*`, `text-xui-*`, `border-xui-*`, `--color-xui-*` | `bg-x-*`, `text-x-*`, `border-x-*`, `--color-x-*` |
| §24 | `@xui/data-grid` | `@xunserver/xui/data-grid` |
| §29 | future `@xui/workspace` | future `@xunserver/xui/workspace` |
| §35 | `@xui/workspace` | `@xunserver/xui/workspace` |
| §45 | four published packages + unpublished placeholders | one published package `@xunserver/xui`; internal modules not exported; no other publish packages |
| §46 | four `packages/*` package dirs | one `packages/xui`; fixtures/examples/apps remain |
| §47 | package dependency direction `@xui/*` | one package; DataGrid imports Core; Core never imports DataGrid; Tailwind is a CSS subpath |
| §48 | per-package builds | one package build |
| §49 | root + subpaths per package | one package: root, component subpaths, `data-grid`, `styles.css`, `theme.css`, `theme/*`, `tailwind` |
| §50 | four CSS entries | `styles.css`, `data-grid/styles.css`, `theme.css`, `theme/*`, `tailwind` |
| §51 | `@xui/tailwind` package | `@xunserver/xui/tailwind` subpath + optional `tailwindcss` peer |
| §55 | per-package SemVer | one package SemVer; documented subpaths/classes/data/vars |
| §59 | independent SemVer; DataGrid 0.x | one SemVer; DataGrid beta is documented, not a version |
| §61 | “Core 1.0 can release independently of DataGrid beta” | DataGrid ships in the same package, documented beta; the package releases with it |
| §4 / §8 | no naming note | add the x-prefix / single-package note |

§53, §60, and §65 contain no `xui` prefix or package reference in the actual
document; unchanged. §8.3 is generic data attributes; unchanged.

Historical ADRs: `COMP-001` no change; `PRIM-001/002` no change; `PRIM-003`
erratum for `.xui-combobox-content`; `COMP-002` erratum for `XuiDate` →
`XDate` etc.; other old names stay as history.

## Recurrence Test

`tests/architecture/no-xui-prefix.test.ts`:

- Build patterns from fragments so the test does not match itself.
- Scan `packages`, `fixtures`, `examples`, `apps`, `tests`, `scripts`,
  `.github/workflows`, root `package.json`, `pnpm-workspace.yaml`, `.changeset`,
  `docs/components`, `docs/architecture.md` (after update),
  `docs/release/RELEASE.md`, current READMEs.
- Forbidden:
  - `@xui/` specifiers; `@xunserver/x`, `x-theme`, `x-tailwind`, `x-data-grid`;
  - `--xui-`, `data-xui-`, `.xui-`, `@layer xui.`, `__xui`, `XUI_`,
    `@keyframes\s+xui-`, `animation:\s*xui-`, `useXui`, `\bXui[A-Z]`,
    `-xui-` utilities, `xui-` class strings;
  - more than one non-private `packages/*/package.json`;
- Allowed: `XUI` brand, `xui` project/repository, repo/site URLs,
  `@xunserver/xui`, component/public hook names, old tarball names, historical
  `docs/superpowers/**`, `docs/adr/**`, `docs/reviews/**`.
- The packed gate (`verify-packed` / `packed-install`), not this architecture
  test, counts `package.json` entries in the tar listing and requires exactly
  one.
- Generated artifacts are validated by `contracts:check`/`docs:check`, not
  re-scanned here.

## First-Publish Checklist (single package)

- [ ] `@xunserver/xui` still unclaimed (404 on 2026-12-08).
- [ ] `@xunserver` scope access.
- [ ] One Trusted Publishing configuration for `@xunserver/xui` (repo
  `xunserver/xui`, workflow `release.yml`, environment `npm-publish`).
- [ ] OIDC + provenance; no `NPM_TOKEN`.
- [ ] Release workflow: one package, one version assertion, one tag.
- [ ] Tarball `xunserver-xui-<v>.tgz` contains exactly one `package.json` and
  no old package manifests.
- [ ] `pnpm verify:release` + registry smoke on root and subpaths.
- [ ] Old `@xui/*` names never published; no deprecate.

## Rollback

- Each batch is a separate commit/PR; `git revert` restores the previous state.
- The package merge commit is the largest; revert it and re-run `pnpm install`,
  `contracts:check`, `docs:check`, `verify:release`.
- No persisted data; package names, type names, CSS names, and generated docs
  are the only surfaces.

## Definition of Done

- [ ] Exactly one published package `@xunserver/xui`; one version/exports/tarball;
  DataGrid subpath beta, root Core-only.
- [ ] No `xui` code-prefix identifier, `Xui*` public type, or old `@xui/`
  specifier in current code/docs/tests/fixtures/examples/apps.
- [ ] Project/repository/site/brand/package/component/public-hook names
  unchanged.
- [ ] All gates pass on every batch; visual baselines pixel-identical; any change
  separately approved.
- [ ] Contract snapshots mechanical; docs/manifest/llms regenerated.
- [ ] Architecture updated after NAMING-001; §59/§61 amended for one package.
- [ ] First-publish checklist single package.

## Deferred

- Future `@xunserver/xui/workspace` implementation (documentation-only future
  name; not in `exports`).
- Renaming package directories? No: single `packages/xui` is the target.
- Historical plan filenames.
- Chinese-first docs content rewrite (parallel).
- Old `@xui/*` names/aliases; never published.

## Self-Review

- One package, one version, one tarball, one `package.json`; DataGrid subpath.
- Package scope and code prefix move in independently green batches.
- Protected: project/repo/site/brand/package/component/public hooks; changed:
  every code-internal `xui` identifier and `Xui*` public type.
- `docs/release` included; historical docs excluded; generated artifacts
  regenerated.
- Every batch full gate; visual baselines unchanged unless separately approved.
- Recurrence test enforces no old specifiers/prefixes and exactly one publish
  package.
