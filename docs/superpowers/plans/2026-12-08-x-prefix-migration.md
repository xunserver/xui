# X-Prefix and Package Scope Migration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** In one migration, move the npm scope from `@xui/*` to `@xunserver/x*` and rename every code-internal `xui` prefix to `x` — imports, package names, CSS classes, `data-xui-*` attributes, `--xui-*` variables, `@layer xui.*`, Tailwind utilities, generated docs/manifest, tests, fixtures, examples, release consumer, and contract snapshots. Component names, the XUI brand, the repository name, and the site URL stay unchanged.

**Architecture:** One codemod (`scripts/codemod/x-prefix.mjs`) with two independently green steps: **packages** (`@xui/*` → `@xunserver/x*`, mechanical) and **prefix** (`xui-` → `x-`). Protected spans keep the brand, repo URLs, site URL/base, component names, and historical docs untouched. Each step runs every gate before the next: `pnpm verify`, `pnpm test:browser`, `pnpm test:visual`, `pnpm verify:release`, `pnpm contracts:check`, `pnpm docs:check`, `pnpm site:check`.

**Tech Stack:** Node 22, pnpm 11.25, TypeScript 5.9, the existing Vitest/Playwright/esbuild gates, the docs generator (`scripts/docs/build.mjs`), the contract snapshot generator, the release packing script, and the site assembler.

**Spec:** `docs/architecture.md` §§4–8, 45–51, 54–55, 59, 63–64; ARCH-015; ADR `NAMING-001`; inventory `docs/reviews/2026-12-08-x-prefix-inventory.md`.

## Global Constraints

- Package names change; directory names and subpaths do not (`packages/react` stays, `/button` stays).
- Component names, the `XUI` brand, `xunserver/xui`, `https://xunserver.cn/xui/`, and `/xui/` do not change.
- No aliases and no dual package names. The old `@xui/*` names are not published again.
- The codemod is deterministic and scoped; no generic `xui` → `x` replacement.
- Each batch must pass the full gate independently and is its own PR or an
  independently revertible commit sequence. Merge order: packages → tokens/
  variables/layers → classes/data → Tailwind bridge → docs/examples/contracts.
- Visual baselines are not regenerated to hide a diff; the rename must preserve
  pixels. Any baseline that changes needs a separate explanation and test-side
  approval, never a bulk update.
- Contract snapshots are regenerated in the final batch (or in a batch that
  changes their inputs); the diff must be mechanical.
- Historical ADRs/plans/reviews keep the old names and are excluded from the codemod.
- Start after DatePicker PR #46 is merged and `main` is green. Re-run the inventory after the merge.
- Do not modify `docs/architecture.md` in this docs-only PR; the migration implementation applies the architecture table after `NAMING-001` is accepted.
- Do not touch mutable git config. Commit with `git -c user.name='xunserver' -c user.email='16137311+xunserver@users.noreply.github.com' commit ...`.
- Do not disable, skip, or `--no-verify` a gate.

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

- `--scope packages` only changes package names/specifiers.
- `--scope tokens` only changes `--xui-*` values/names and layer names.
- `--scope classes` only changes `.xui-*`, `data-xui-*`, and class strings/test
  ids.
- `--scope tailwind` only changes the bridge theme keys and utility names.
- `--scope all` runs packages → tokens → classes → tailwind.
- `--dry-run` writes `artifacts/x-prefix-report.json` (gitignored) and prints a
  per-file summary.
- Skip `node_modules`, `dist`, `.next`, `test-results`, `playwright-report`,
  `coverage`, `.git`, `pnpm-lock.yaml`, `apps/docs/dist`, `site-dist`,
  `artifacts`, `*.tgz`, images.
- Skip historical docs: `docs/superpowers/plans/**`, `docs/adr/**`,
  `docs/reviews/**` (except the new inventory), `docs/release/**`.

### Protected spans (both scopes)

```text
XUI                                  brand
xunserver/xui                        repo
github.com/xunserver/xui             repo URL
https://xunserver.cn/xui/            site URL
/xui/                                site base
xui/                                 repo-root tree in paths
xui-*.tgz                            old tarball names (recomputed by the release script)
```

### Package scope replacements

Apply in this order:

```text
@xui/react    -> @xunserver/x
@xui/         -> @xunserver/x-
@xui          -> @xunserver           (bare scope reference)
```

The first rule is special because the main Core package drops `/react`. The
second maps `@xui/theme` → `@xunserver/x-theme`, `@xui/data-grid` →
`@xunserver/x-data-grid`, `@xui/fixture-*` → `@xunserver/x-fixture-*`,
`@xui/docs` → `@xunserver/x-docs`, `@xui/example-trading-terminal` →
`@xunserver/x-example-trading-terminal`, and the future/unpublished names.

Do not replace `@xunserver` (already new). A bare `@xui` (not followed by `/` or
a word character) is a scope reference and becomes `@xunserver`; it must run
after the `/` rule so package specifiers are not double-replaced. Do not touch
`xui` words, `XUI`, repo URLs, or site paths.

### Prefix scope replacements

Apply per scope, longest/most specific first:

**tokens** (variables and layers only; leaves classes/data/utilities for later):

```text
--xui-                              -> --x-
@layer xui.                         -> @layer x.
\bxui\.(tokens|base|components)\b   -> x.$1
```

This changes the bridge's `var(--xui-*)` values but not its
`--color-xui-*`/`--radius-xui-*` keys or its `bg-xui-*` utilities.

**classes** (selectors, attributes, class strings):

```text
\.xui-                              -> .x-
data-xui-                           -> data-x-
\bxuiLayers\b                       -> xLayers
\bxuiTheme\b                        -> xTheme
(?<!-)xui-                          -> x-            (class strings/test ids; avoids bg-xui- and --xui-)
```

**tailwind** (bridge keys and utilities):

```text
(--color|--radius|--shadow|--font)-xui-  -> $1-x-
(bg|text|border|ring|fill|stroke|from|to|via|outline|divide|accent|caret|decoration|shadow|placeholder|space|gap)-xui-  -> $1-x-
\b(bg|text|border|shadow)-xui-       -> $1-x-        (catch any remaining utility)
```

No generic `xui` → `x`; package specifiers were already handled by the packages
scope.

### File scopes

| Scope | Includes |
| --- | --- |
| `packages` | every `package.json` (`name`, `workspace:*` deps), every import/export specifier in `packages`, `fixtures`, `examples`, `apps`, `tests`, `scripts`, `docs` (current docs only), root configs (`playwright*.config.ts`, `vitest.config.ts`, `tsconfig*.json`), root scripts, changesets, release workflow, `RELEASE.md`, contract snapshots, docs generator constants |
| `tokens` | `packages/theme/src/*.css`, `packages/react/src/styles.css`, `packages/data-grid/src/styles.css`, `packages/tailwind/src/index.css`, theme/token/layer/tailwind tests, `apps/docs/src/styles.css`, `scripts/docs/build.mjs` variable/layer regexes |
| `classes` | `packages/**/*.{ts,tsx}`, `tests/**`, `fixtures/**`, `examples/**`, `apps/**`, class/data selectors in CSS, `scripts/docs/build.mjs` data-attribute regexes |
| `tailwind` | `packages/tailwind/src/index.css`, README/docs/install examples, `fixtures/**` utilities, `tests/architecture/tailwind-bridge.test.ts`, `tests/architecture/fixtures-vite.test.ts` |

## Full Gate After Every Step

The owner requires each step to pass all gates independently. After every step
below, before the next step:

```bash
pnpm verify
pnpm test:browser
pnpm test:visual
pnpm verify:release
pnpm contracts:check
pnpm docs:check
pnpm site:check
```

If a step changes public names (packages, tokens, classes), regenerate the
affected snapshots and generated docs **in that step** (`pnpm contracts:update`,
`pnpm docs:build`) so `contracts:check`/`docs:check` pass, and include those
generated diffs in the same commit. Do not carry a failing gate into the next
step.

## Step 0 — Preflight

- [ ] Confirm DatePicker PR #46 is merged; `main` green.
- [ ] Re-run the inventory; update counts for any calendar additions.
- [ ] Record baseline gates:

  ```bash
  pnpm verify
  pnpm test:browser
  pnpm test:visual
  pnpm verify:release
  pnpm contracts:check
  pnpm docs:check
  pnpm site:check
  ```

- [ ] Run `node scripts/codemod/x-prefix.mjs --dry-run --scope all`; review the
  report and exclusions.
- [ ] Branch from latest `main` as `chore/x-scope-and-prefix`.
- [ ] Commit the codemod and the inventory.

## Step 1 — Package scope (`@xui/*` → `@xunserver/x*`)

**Why first:** exact string replacement, no CSS behavior. A failure isolates to
resolution, typecheck, docs, or release wiring.

### 1a. Package manifests

- [ ] `packages/react/package.json`: `"name": "@xunserver/x"`.
- [ ] `packages/theme/package.json`: `"name": "@xunserver/x-theme"`.
- [ ] `packages/tailwind/package.json`: `"name": "@xunserver/x-tailwind"`.
- [ ] `packages/data-grid/package.json`: `"name": "@xunserver/x-data-grid"`;
  dependency `@xui/react` → `@xunserver/x`.
- [ ] `apps/docs/package.json`: `@xunserver/x-docs`.
- [ ] `examples/trading-terminal/package.json`:
  `@xunserver/x-example-trading-terminal`; its `@xui/*` deps → new names.
- [ ] Every `fixtures/*/package.json`: `@xunserver/x-fixture-*`; deps → new
  names.
- [ ] `fixtures/release-consumer/package.json`: file deps point at the new
  tarball names (computed by the release script; see 1d).
- [ ] `exports` subpath keys are unchanged.

### 1b. Imports and docs

- [ ] Run `--write --scope packages` across current source, tests, fixtures,
  examples, apps, scripts, and current docs.
- [ ] Manually verify:
  - `packages/react/src/index.ts` and every subpath import;
  - `packages/data-grid/src/index.ts` / `data-grid.tsx`;
  - `apps/docs/vite.config.ts` alias `@xui/docs-examples` →
    `@xunserver/x-docs-examples` and `noExternal` package names;
  - docs fragments/examples, `components.json` `package`/`imports`, `llms.txt`;
  - Next RSC fixture imports;
  - `scripts/docs/build.mjs` `@xui/data-grid` constant and import paths.
- [ ] Root `package.json` scripts:
  - `typecheck` / `docs:build` `--filter @xunserver/x-docs`;
  - `terminal:build` / `terminal:preview` / `site:build`
    `--filter @xunserver/x-example-trading-terminal`;
  - `bench:data-grid*` `--filter @xunserver/x-data-grid`.
- [ ] Root/Playwright configs:
  - `playwright.config.ts` / `playwright.site.config.ts` fixture filters
    (`@xui/fixture-*` → `@xunserver/x-fixture-*`);
  - any `tsconfig`/Vitest path aliases that name a package.

### 1c. Changesets and contract snapshots

- [ ] `.changeset/config.json` `ignore` entries → new fixture names.
- [ ] Every existing `.changeset/*.md` package key → new names (old keys would
  not apply).
- [ ] `tests/contracts/frozen-exports.json`: package keys and subpaths.
- [ ] Regenerate `pnpm contracts:update`; confirm only package keys changed.
- [ ] `tests/architecture/{public-surface,react-package,publish-metadata,release-workflow,workspace,package-graph}.test.ts` expected names.

### 1d. Release wiring

- [ ] `.github/workflows/release.yml`:
  - explicit Core list `@xunserver/x`, `@xunserver/x-theme`,
    `@xunserver/x-tailwind`;
  - DataGrid `@xunserver/x-data-grid`;
  - directory mapping: `@xunserver/x` → `packages/react`,
    `@xunserver/x-theme` → `packages/theme`,
    `@xunserver/x-tailwind` → `packages/tailwind`,
    `@xunserver/x-data-grid` → `packages/data-grid`;
  - version/preflight error strings.
- [ ] `docs/release/RELEASE.md`: package tables, commands, dist-tags.
- [ ] `scripts/release/verify-packed.mjs`:
  - package names and tarball names (`xunserver-x-<v>.tgz`,
    `xunserver-x-theme-<v>.tgz`, `xunserver-x-tailwind-<v>.tgz`,
    `xunserver-x-data-grid-<v>.tgz`);
  - `node_modules/@xui` → `node_modules/@xunserver`;
  - import list.
- [ ] `fixtures/release-consumer` package deps and `node_modules` assertions.
- [ ] `tests/package-artifact/packed-install.test.ts` names/subpaths.

### 1e. Lockfile and gates

- [ ] `pnpm install` (regenerates `pnpm-lock.yaml`; do not hand-edit).
- [ ] Run:

  ```bash
  pnpm verify
  pnpm test:browser
  pnpm test:visual
  pnpm contracts:check
  pnpm docs:check
  pnpm site:check
  pnpm verify:release
  ```

- [ ] Grep for residual old package specifiers in current files:

  ```bash
  rg -n '@xui/' packages fixtures examples apps tests scripts docs/components README.md
  ```

  Expected: none. Historical docs are allowed.
- [ ] Commit `refactor: move the npm scope to @xunserver/x`.

## Step 2 — Tokens, variables, layers

**Why second:** variables are referenced by every component; layer names
establish cascade order. Classes/data attributes stay unchanged, so selectors and
DOM still match. The Tailwind bridge's **values** move here (`var(--x-*)`), but
its theme keys and utility names stay until step 4 so the utilities keep working.

- [ ] Run `--write --scope tokens` (it changes the bridge's `var(--x-*)` values
  but leaves its keys and utilities for step 4).
- [ ] Verify:
  - `@layer theme, base, x.tokens, x.base, x.components;` in every CSS entry;
  - `packages/theme/src/*.css`: `--x-*` names/values;
  - `packages/react/src/styles.css` / `packages/data-grid/src/styles.css`:
    `var(--x-*)`;
  - `packages/tailwind/src/index.css`: values are `var(--x-*)`; keys stay
    `--color-xui-*` / `--radius-xui-*` / `--shadow-xui-*` / `--font-xui-*` until
    step 4;
  - `scripts/docs/build.mjs` variable/layer regexes;
  - theme/css/layer tests; update `tests/architecture/tailwind-bridge.test.ts`
    temporarily to expect old keys with new values.
- [ ] Run:

  ```bash
  pnpm build
  pnpm test -- tests/architecture/css-layers.test.ts tests/architecture/theme-exports.test.ts tests/architecture/theme-semantics.test.ts tests/architecture/tailwind-bridge.test.ts tests/architecture/reference-tokens.test.ts tests/architecture/palette-contrast.test.ts
  pnpm test:browser -- tests/browser/theme.spec.ts tests/browser/css-layer-order.spec.ts
  pnpm test:visual:evidence
  pnpm contracts:update
  pnpm docs:build
  pnpm verify
  pnpm test:browser
  pnpm test:visual
  pnpm verify:release
  pnpm contracts:check
  pnpm docs:check
  pnpm site:check
  ```

- [ ] Commit `refactor(css): rename the xui token and layer prefix to x`.

## Step 3 — Classes and data attributes

- [ ] Run `--write --scope classes`.
- [ ] Verify:
  - `data-x-theme` / `data-x-density` in theme CSS, fixtures, examples, release
    consumer, `portal-scope.tsx`, `scoped-portal.tsx`;
  - internal anchors `data-x-scope-anchor`, `data-x-toast-anchor`;
  - every `.x-*` selector in `styles.css`, DataGrid CSS, docs app CSS;
  - class strings in components and test selectors;
  - `scripts/docs/build.mjs` `data-x-density` regex.
- [ ] Run:

  ```bash
  pnpm verify
  pnpm test:browser
  pnpm test:visual
  pnpm contracts:update
  pnpm docs:build
  pnpm verify:release
  pnpm contracts:check
  pnpm docs:check
  pnpm site:check
  ```

  `pnpm test:visual` must pass against the unchanged baselines. A diff is a
  missed selector; do not update snapshots.
- [ ] Commit `refactor(react): rename xui classes and data attributes to x`.

## Step 4 — Tailwind bridge

**Why fourth:** the token values are stable from step 2; now rename the Tailwind
theme keys and utility names together with every consumer so utilities never
break.

- [ ] Run `--write --scope tailwind`.
- [ ] Update:
  - `packages/tailwind/src/index.css`: `--color-x-*`, `--radius-x-*`,
    `--shadow-x-*`, `--font-x-*` keys;
  - `bg-x-*`, `text-x-*`, `border-x-*`, `shadow-x-*` utilities in fixtures,
    examples, docs, tests;
  - `tests/architecture/tailwind-bridge.test.ts` to the final keys/values;
  - `tests/architecture/fixtures-vite.test.ts` `bg-x-surface`.
- [ ] Run the full gate from "Full Gate After Every Step".
- [ ] Commit `refactor(tailwind): rename the bridge namespace to x`.

## Step 5 — DataGrid verification

DataGrid moved with the packages in steps 1–3. Prove the independent package.

- [ ] Run:

  ```bash
  pnpm test -- tests/data-grid tests/components/data-grid.test.tsx
  pnpm bench:data-grid:check
  pnpm test:browser -- tests/browser/data-grid.spec.ts
  ```

- [ ] Confirm `.x-data-grid-*` and `--x-*` are consistent; no
  `.xui-data-grid-*` remains.
- [ ] Record the verification (commit only if a DataGrid-specific fix is needed).

## Step 6 — Examples, fixtures, docs, generated output

- [ ] Update the trading terminal:
  - `data-x-theme` / `data-x-density` in `App.tsx`;
  - `--x-*` in `styles/company.css`;
  - `bg-x-*` in `TopToolbar`/`SymbolPicker`;
  - `x-button` class strings.
- [ ] Update `fixtures/release-consumer` (`data-x-theme`, `--x-*`, company CSS)
  and `scripts/release` references that are not package names.
- [ ] Update current docs/READMEs/fragments:
  - `README.md`, `packages/*/README.md`, `docs/components/**`;
  - `apps/docs/src/styles.css`;
  - docs examples and `components.json` theming hooks.
- [ ] Regenerate:

  ```bash
  pnpm docs:build
  pnpm docs:check
  ```

- [ ] Verify:
  - `components.json` `package`/`imports` use `@xunserver/x*`;
  - classes/data/vars use `x-`;
  - `llms.txt` uses new package imports and `x-` names;
  - no `xui-` in current fragments/examples.
- [ ] Run:

  ```bash
  pnpm test:browser -- tests/browser/docs.spec.ts tests/browser/trading-terminal.spec.ts
  pnpm terminal:visual:evidence
  pnpm site:check
  ```

- [ ] Commit `docs(examples): migrate the current docs and examples to the x scope`.

## Step 7 — Contract snapshots, visual, release gates

- [ ] Run:

  ```bash
  pnpm contracts:update
  pnpm contracts:check
  ```

- [ ] Review `git diff tests/contracts`:
  - `frozen-exports.json`: package names; subpaths unchanged;
  - `frozen-css.json`: `.xui-*` → `.x-*`, `data-xui-*` → `data-x-*`,
    `--xui-*` → `--x-*`;
  - `frozen-tokens.json`: variable names; values unchanged;
  - `frozen-props.json` / `frozen-behavior.md` / `frozen-visual.json`: update
    only renamed references;
  - any unrelated change is a bug.
- [ ] Add `tests/architecture/no-xui-prefix.test.ts`:
  - forbidden: `@xui/`, `--xui-`, `data-xui-`, `.xui-`, `-xui-` utilities,
    `@layer xui.`, `xui-` class strings;
  - allowed: `XUI`, `xunserver/xui`, `github.com/xunserver/xui`,
    `https://xunserver.cn/xui/`, `/xui/`, old tarball names, historical
    ADRs/plans/reviews;
  - build prefixes from fragments so the test does not match itself.
- [ ] Run the full gate:

  ```bash
  pnpm verify
  pnpm test:browser
  pnpm test:visual
  pnpm bench:data-grid:check
  pnpm docs:build
  pnpm docs:check
  pnpm site:check
  pnpm verify:release
  ```

- [ ] Commit `test(contracts): freeze the @xunserver/x names and x-prefixed classes`.

## Step 8 — Architecture update, release notes

- [ ] After `NAMING-001` is accepted, apply the architecture table below to
  `docs/architecture.md` in a dedicated commit.
- [ ] Add the reserved-namespace note to the root README and docs install guide:
  `@xunserver/x*`, `.x-*`, `--x-*`, `data-x-*`, `bg-x-*`, `@layer x.*` are
  reserved by XUI.
- [ ] Add a one-line erratum to `PRIM-003` (it names `.xui-combobox-content`);
  leave other historical ADRs as history.
- [ ] Do **not** add a version-bump changeset for the rename. `@xui/*` was never
  published, so there are no old consumers and no old-name deprecate step.
  Rename the package keys in the existing changesets so they still apply; Core
  stays on the `1.0.0-rc` line, DataGrid on `0.1.0`, and the next normal Version
  Packages run advances them naturally. Do not hand-edit versions.
- [ ] Record the change in the release notes/changelog text (no version bump):
  scope/prefix break, the codemod, and the reserved namespaces.
- [ ] Contract snapshots are regenerated in step 7 (not here). If any visual
  baseline changes during the migration, stop and document the exact reason and
  get test-side approval; never mix a baseline change into the bulk update.
- [ ] Commit `docs: record the x scope and prefix architecture and release notes`.

## Architecture Edits (after NAMING-001 acceptance)

| Section | Old | New |
| --- | --- | --- |
| §3/§35/§60 | `@xui/data-grid`, `@xui/workspace` | `@xunserver/x-data-grid`, `@xunserver/x-workspace` |
| §4.1 / §4.2 | `--xui-*` reference/semantic tokens | `--x-*` |
| §4.4 | `--xui-button-primary-hover` | `--x-button-primary-hover` |
| §5 | `--xui-control-height-sm` | `--x-control-height-sm` |
| §7 | `data-xui-theme`, `data-xui-density` | `data-x-theme`, `data-x-density` |
| §8.1 | `@import "@xui/react/styles.css"` | `@import "@xunserver/x/styles.css"` |
| §8.2 | `.xui-*` class examples | `.x-*` |
| §8.3 | theme examples | add `data-x-theme`/`data-x-density` if listed |
| §8.5 | `bg-xui-*`, `--color-xui-*` | `bg-x-*`, `--color-x-*` |
| §45–51 | package lists, dependency direction, exports, CSS distribution, Tailwind package, package invariants | `@xunserver/x`, `@xunserver/x-theme`, `@xunserver/x-tailwind`, `@xunserver/x-data-grid`; "publish only these four" |
| §53 | `@xui/*` dependency-policy references | `@xunserver/x*` |
| §55 | `documented .xui-* classes`, token/CSS variable names | `documented .x-* classes`, `--x-*` |
| §59 | version examples `@xui/*` | `@xunserver/x*` |
| §61/§65 | package names in the summary | new names |
| §4/§8 | no naming note | add the `x-` prefix / `@xunserver/x*` scope note |

`COMP-001`: no prefix/package references; no change.
`PRIM-001`/`PRIM-002`: no prefix references; no change.
`PRIM-003`: `.xui-combobox-content` → erratum or historical text.

## Recurrence Test

`tests/architecture/no-xui-prefix.test.ts`:

- Build `@xui/` and `xui-` patterns from fragments (`'@x' + 'ui/'`,
  `'x' + 'ui-'`) so the test does not match itself.
- Scan `packages`, `fixtures`, `examples`, `apps`, `tests`, `scripts`,
  `docs/components`, `docs/architecture.md` (after update), and current READMEs.
- Forbidden: `@xui/` specifiers, `--xui-`, `data-xui-`, `.xui-`, `-xui-`
  utilities, `@layer xui.`, `xui-` class strings.
- Allowed: `XUI`, `xunserver/xui`, `github.com/xunserver/xui`,
  `https://xunserver.cn/xui/`, `/xui/`, old tarball names, historical
  ADRs/plans/reviews.
- Report file/line and fail with the full list.

## First-Publish Checklist (owner side)

- [ ] `@xunserver/x`, `@xunserver/x-theme`, `@xunserver/x-tailwind`,
  `@xunserver/x-data-grid` are still unclaimed (404 on 2026-12-08).
- [ ] `@xunserver` scope access confirmed.
- [ ] Trusted Publishing configured for each new package name (repo
  `xunserver/xui`, workflow `release.yml`, environment `npm-publish`). The four
  names and links have been given to the owner; confirm before first publish.
- [ ] OIDC + provenance; no `NPM_TOKEN`.
- [ ] Release workflow directory mapping and explicit package list verified.
- [ ] Tarball names verified: `xunserver-x-<v>.tgz`,
  `xunserver-x-theme-<v>.tgz`, `xunserver-x-tailwind-<v>.tgz`,
  `xunserver-x-data-grid-<v>.tgz`.
- [ ] First publish follows the next normal Version Packages run on the
  `1.0.0-rc` / `0.1.x` lines; the rename does not force a version.
- [ ] The old `@xui/*` names were never published; no deprecate step, and never
  publish them.
- [ ] `pnpm verify:release` and registry smoke on the new names.

## Rollback

- Step 1 and each prefix batch are separate commits/PRs; `git revert <sha>`
  restores the previous names.
- Re-run `pnpm install`, `contracts:check`, `docs:check`, and `verify:release`
  after a revert.
- No persisted user data or runtime state is involved; package names, CSS names,
  and generated docs are the only surfaces.

## Definition of Done

- [ ] No `@xui/` specifier, `xui-` class/data/variable/utility/layer name in
  current code, current docs, tests, fixtures, examples, apps, or generated
  artifacts.
- [ ] Component names, XUI brand, repo, site URL/base, directory names, and
  subpaths unchanged.
- [ ] All gates pass on every batch: `pnpm verify`, `pnpm test:browser`,
  `pnpm test:visual`, `pnpm verify:release`, `pnpm contracts:check`,
  `pnpm docs:check`, `pnpm site:check`.
- [ ] Visual baselines unchanged; no unexplained diff. Any changed baseline is
  documented and approved separately by the test side.
- [ ] `no-xui-prefix` test passes and would fail on a reintroduced old name.
- [ ] Contract snapshots regenerated; diff mechanical.
- [ ] Architecture updated after NAMING-001 acceptance; historical docs keep old
  text.
- [ ] The rename adds no version bump; release notes record the scope/prefix
  break, and the first-publish checklist is handed to the owner/运维.

## Deferred

- Renaming package directories (`packages/react` etc.) or component names.
- Renaming the two historical plan filenames.
- Chinese-first docs content rewrite (parallel; identifiers only here).
- Publishing the old `@xui/*` names or shipping aliases.
- A standalone migration CLI/npm package; the repo codemod and changeset are
  enough for the pre-1.0 window.

## Self-Review

- The package scope batch is mechanical and independent; the prefix batch runs
  only after the package graph is green.
- Protected spans keep the brand, repo, site URL/base, and historical docs.
- Every step has a full gate and a rollback.
- Snapshots/docs are regenerated, never hand-edited.
- Visual baselines detect selector mistakes instead of being regenerated.
- The recurrence test prevents both `@xui/` and `xui-` from returning.
- Open questions (variables/layers exception, historical filenames, RC path) are
  explicit in NAMING-001; do not start the codemod before the owner confirms.
