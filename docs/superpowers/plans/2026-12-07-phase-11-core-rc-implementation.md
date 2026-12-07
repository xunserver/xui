# Phase 11 Core 1.0 RC Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Freeze the Core public contract and cut `1.0.0-rc.0` for `@xui/react`, `@xui/theme`, and `@xui/tailwind` while `@xui/data-grid` remains an independent `0.x` beta. Every frozen item — exports, props, unions, semantic tokens, documented CSS variables, `.xui-*` classes, `data-*` states, behavior defaults, keyboard behavior — is locked by a machine snapshot or an explicit test, and the whole §61 evidence set is re-run on packed tarballs, not workspace source.

**Architecture:** Contract snapshots live in `tests/contracts/` and are regenerated from the built package by `scripts/contracts/snapshot.mjs`. `pnpm contracts:check` fails on any drift. Versions move through changesets pre mode (`rc`); DataGrid versions independently. A release gate installs the packed tarballs into clean consumers (Vite, no-Tailwind, company theme, Next RSC, visual) and runs the same interaction/a11y/visual evidence against them. Publishing itself is 运维-owned; Phase 11 delivers verified tarballs, the checklist, and exact commands.

**Tech Stack:** Node 22, pnpm 11.25, TypeScript 5.9 compiler API, changesets 3.0.3, Vitest, Playwright 1.55, Vite 7.1.12, Next 15.5.25, npm CLI. No new runtime dependency.

**Spec:** `docs/architecture.md` §§54–55, 59, 61, 62 Phase 11; Phase 11 scope; release audit `docs/release/2026-12-06-ci-release-readiness-audit.md`; ADRs `DS-001`, `PRIM-001`–`003`, `GRID-001`, `LAYOUT-001`, `NAV-001`, `COMP-001`, `ENG-001`.

## Global Constraints

- No new components. No catalog expansion. §23, §18.4, Workspace, form frameworks, chart engines, and realtime stores stay out.
- No React 18 compatibility layer, no CJS, no UMD.
- Public contracts are frozen, not "roughly stable": a deliberate change needs a changeset plus an ADR, and a snapshot update.
- Engine names, engine types, engine CSS variables, and `asChild` stay out of public types, docs, and the manifest.
- Compound namespaces stay server-safe; part-level exports stay available.
- `@xui/react` must not depend on `@xui/data-grid` or `@xui/tailwind`; `@xui/data-grid` may depend on `@xui/react`.
- Versions are written only by `changeset version`. No hand-edited `package.json` versions.
- The release gate runs on tarballs. Workspace tests alone do not close the phase.
- Phase 11 starts only after Phase 8 is green and Phase 10 is merged. Phase 12 may run in parallel; if its manifest exists, it is an input to the freeze, not a replacement for it.
- Visual acceptance is part of the gate: the frozen component matrix must be covered by committed Phase 8 baselines, and the same baselines must pass against the release tarballs.
- Do not modify `docs/architecture.md`. New decisions are ADRs (`COMP-001`, `ENG-001`).
- Do not touch mutable git config. Commit with `git -c user.name='xunserver' -c user.email='16137311+xunserver@users.noreply.github.com' commit ...`.
- Do not disable, skip, or `--no-verify` a check.

## Prerequisites

1. Phase 8 is merged and green: `pnpm verify`, `pnpm test:browser`, `pnpm test:visual`.
2. `COMP-001` is implemented as a separate small PR **immediately after Phase 8 and
   before Phase 10**: unified floating vocabulary, rebuilt visual baselines approved
   by 测试 Bot. If it is not merged, Task 1 performs it before any snapshot.
3. Phase 10 is merged: `examples/trading-terminal` passes its contract, E2E, and
   visual evidence, built against the final vocabulary.
4. Phase 12 may be merged in parallel. If it is, its docs and manifest must cover
   every frozen API and use generated data; its manifest is a freeze **input**, not
   a replacement for `frozen-*.json`. If Phase 12 is not merged, Task 6 adds the
   missing frozen-API coverage or the phase blocks.
5. The release audit's P0 items are either fixed in Phase 8/10 or are Task 4 items:
   provenance, LICENSE, repository, release workflow handoff.
6. The 运维 release draft (PR #27, `docs/release/RELEASE.md`) is the workflow
   contract: explicit Core package list, separate `publish_data_grid` step with a
   `0.x` guard and `beta` tag, no `changeset publish`, no npm token in the repo.
7. No Core API is currently marked experimental. If one appears before RC, it follows
   the experimental policy below.

## Contract Freeze Inventory

| Contract area | Source of truth | Snapshot / test |
| --- | --- | --- |
| JavaScript exports | built `dist/index.d.ts` + `package.json#exports` | `tests/contracts/frozen-exports.json` |
| React props | built public interfaces | `tests/contracts/frozen-props.json` + `tests/architecture/public-props.test.ts` |
| TypeScript types/unions | declaration closure (`*Variant`, `*Size`, `*Orientation`, …) | `frozen-props.json` unions + consumer typecheck |
| Semantic token names/values | `@xui/theme` CSS | `tests/contracts/frozen-tokens.json` |
| Documented CSS variables | `styles.css` + docs theming hooks | `tests/contracts/frozen-css.json` |
| Documented `.xui-*` classes | `styles.css` | `frozen-css.json` |
| Documented `data-*` states | component source + CSS selectors | `frozen-css.json` |
| Behavior defaults | docs fragment + tests | `tests/contracts/frozen-behavior.md` + `phase-11-behavior.test.ts` |
| Keyboard behavior | browser tests | named tests in `tests/browser/*` + the behavior table |
| DataGrid 0.x surface | `packages/data-grid/dist/index.d.ts` | `tests/contracts/frozen-data-grid.json` |
| Visual coverage | `tests/browser/visual.spec.ts` + baselines | `tests/contracts/frozen-visual.json` |

### Snapshot format

`frozen-exports.json`:

```json
{
  "schemaVersion": 1,
  "packages": {
    "@xui/react": {
      "root": ["Accordion", "Alert", "…"],
      "subpaths": { "./button": ["Button"], "./dropdown-menu": ["DropdownMenu"], "…": [] }
    },
    "@xui/theme": { "subpaths": ["./tokens.css", "./trading-dark.css", "./trading-light.css"] },
    "@xui/tailwind": { "subpaths": [".", "./index.css"] },
    "@xui/data-grid": { "root": ["DataGrid"], "subpaths": [".", "./styles.css"] }
  }
}
```

`frozen-props.json` (key sets + literal unions + optionality; not full type text):

```json
{
  "ButtonProps": {
    "keys": ["variant", "size", "loading", "onClick", "…"],
    "optional": ["variant", "size", "loading", "…"],
    "unions": { "variant": ["primary", "secondary", "outline", "ghost", "danger"] }
  }
}
```

`frozen-css.json`:

```json
{
  "classes": [".xui-accordion", ".xui-button", "…"],
  "dataAttributes": ["data-disabled", "data-invalid", "data-loading", "data-orientation", "data-side", "data-align", "data-state", "…"],
  "semanticVariables": ["--xui-background", "…"],
  "componentVariables": ["--button-bg", "--button-border", "--button-fg", "…"]
}
```

`frozen-tokens.json` records each semantic token's value per theme:

```json
{ "trading-dark": { "--xui-background": "#0b0f14", "…": "" }, "trading-light": { "…": "" } }
```

`frozen-visual.json` records the committed baseline IDs per component and the
themes/densities each baseline covers. `frozen-behavior.md` is the human-readable
default/keyboard table; every row names the test that locks it.

### Generator

`scripts/contracts/snapshot.mjs`:

- reads `packages/*/dist` and `package.json` exports;
- uses the TypeScript compiler API to walk the public declaration closure and
  collect interface keys, optionality, and literal-union aliases;
- parses `styles.css` and the theme CSS;
- writes the JSON files with sorted keys and stable formatting;
- never writes timestamps.

`pnpm contracts:check` regenerates into a temp directory and diffs. On drift it
prints the diff and: "If intentional, add a changeset and an ADR, then run
`pnpm contracts:update`." `pnpm contracts:update` rewrites the committed files.

## Version Path

```bash
# 1. enter RC pre mode
pnpm changeset pre enter rc

# 2. add the Core RC changeset (one file)
cat > .changeset/core-1-0-rc.md <<'EOF'
---
"@xui/react": major
"@xui/theme": major
"@xui/tailwind": major
---

XUI Core 1.0 release candidate: freeze the component catalog, public props and
types, semantic tokens, documented CSS variables/classes/data states, behavior
defaults, and keyboard contracts. DataGrid remains an independent 0.x beta.
EOF

# 3. DataGrid stays on its own line. Its changeset may be applied by
#    `changeset version`, but the Core release never publishes it. The 运维
#    workflow publishes it only through the separate `publish_data_grid` step,
#    under the beta tag, with a 0.x version guard.

# 4. apply versions + changelogs + internal dependency updates
pnpm changeset version
pnpm install
pnpm build
```

Expected:

```text
@xui/react       1.0.0-rc.0
@xui/theme       1.0.0-rc.0
@xui/tailwind    1.0.0-rc.0
@xui/data-grid   0.x (independent; may be versioned, never published by the Core step)
```

- `.changeset/pre.json` is committed while in RC mode.
- The final `1.0.0` is a later release: `pnpm changeset pre exit`,
  `pnpm changeset version`, then the same gate. The frozen snapshots must not
  change between `1.0.0-rc.0` and `1.0.0` except for bug fixes that preserve the
  public contract.
- Core publish uses the explicit package list `@xui/theme`, `@xui/react`,
  `@xui/tailwind`. Never use `changeset publish`, `pnpm -r publish`, or a wildcard
  filter. DataGrid releases independently under `beta`.

## Experimental API Policy

- No Core API is experimental at RC. If one is added before the freeze, mark it
  `@experimental` in JSDoc, `status: experimental` in the docs fragment, and list
  it in `docs/release/experimental.md`.
- Experimental APIs appear in the manifest with `stability: "experimental"` and
  in `frozen-exports.json`, but the SemVer freeze promise does not cover them
  until they are marked stable.
- `@xui/data-grid` is beta by package version (`0.x`), not by the experimental
  tag.

## Release Gate on Packed Artifacts

`pnpm verify:release` is the only release gate. It must be runnable locally and
in CI and must not rely on workspace resolution.

### Packaging prerequisites

- Each package ships `LICENSE` (copy the root file into the package and add it to
  `files`).
- `publishConfig.provenance: true` on all four packages.
- `repository` is present on all four packages (already true).
- `@xui/react` and `@xui/data-grid` include `src` in `files` **or** disable
  `sourceMap`/`declarationMap` in the published build. Choose one and prove it:
  every `.map` in the tarball must point at a file that exists in the tarball.
- `@xui/tailwind` keeps `tailwindcss` as an optional peer.
- `.changeset/config.json` ignores the fixtures and does not ignore DataGrid.

### Script

`scripts/release/verify-packed.mjs`:

1. `rm -rf artifacts/release && mkdir -p artifacts/release`.
2. Pack each package into `artifacts/release/` (`npm pack`).
3. Create `artifacts/release/consumers/` from the release fixtures:
   - `release-vite` (Tailwind, trading-dark/company/light),
   - `release-no-tailwind`,
   - `release-visual` (the Phase 8 visual probes),
   - `release-next` (RSC/SSR/hydration).
   Replace their `@xui/*` dependencies with `file:../<tarball>`.
4. Install with a clean lockfile (`pnpm install --ignore-workspace`).
5. Run:
   - `tsc` consumer typecheck for every subpath,
   - Vite/Next builds,
   - `playwright test -c playwright.release.config.ts` for behavior, a11y,
     no-Tailwind, company theme, RSC SSR/hydration, and the visual baseline
     suite,
   - `npm publish --dry-run --tag rc --provenance` for each tarball.
6. Write `artifacts/release/report.json` with versions, tarball SHA-256, commands,
   and results.

Release fixtures are committed under `fixtures/release-*` and are private. They
import only public packages; the visual fixture reuses the Phase 5–7 probes so
the committed baselines are meaningful.

### Release checklist

`docs/release/1.0.0-rc.0-checklist.md` records:

- the four versions and tarball hashes;
- every command and its result;
- the §61 evidence map;
- the experimental list (none);
- the provenance/dist-tag plan (`rc`, never `latest`);
- the rollback plan (unpublish/deprecate the RC, keep `latest` untouched);
- the handoff message for 运维.

## 运维 Handoff

Phase 11 does not publish. It delivers:

1. `artifacts/release/*.tgz` and `report.json`.
2. `pnpm verify:release` green.
3. `docs/release/1.0.0-rc.0-checklist.md`.
4. The exact workflow contract 运维 implements:

```yaml
# .github/workflows/release.yml (owned by 运维; draft PR #27)
on:
  workflow_dispatch:
    inputs:
      dist_tag: { type: choice, options: [rc, latest], default: rc }
      dry_run: { type: boolean, default: true }
      publish_data_grid: { type: boolean, default: false }
permissions:
  contents: read
  id-token: write          # npm provenance via OIDC
environment: npm-publish
steps:
  - checkout / pnpm / node 22 / install
  - pnpm verify
  - pnpm test:browser
  - pnpm test:visual
  - guard: rc requires .changeset/pre.json; latest requires it absent
  - pnpm changeset version
  - pnpm build
  - pnpm test:artifact
  - explicit Core loop:
      pnpm --filter @xui/theme   exec npm publish --provenance --access public --tag $DIST_TAG
      pnpm --filter @xui/react   exec npm publish --provenance --access public --tag $DIST_TAG
      pnpm --filter @xui/tailwind exec npm publish --provenance --access public --tag $DIST_TAG
  - if publish_data_grid: assert 0.x, then publish @xui/data-grid --tag beta
```

- `rc` is a prerelease dist-tag; `latest` is not touched by the RC.
- The workflow does **not** use `changeset publish`, wildcard filters, or an
  `NPM_TOKEN`. It publishes explicit package names only; DataGrid is a separate
  opt-in step with a `0.x` guard.
- The workflow does not create tags or a GitHub Release; tagging is a separate
  owner decision if desired.
- Post-publish verification: `npm view @xui/react@1.0.0-rc.0`, install the
  published tarball in a temp consumer, run the release smoke, and record the
  provenance attestation link.
- 运维 owns npm credentials/OIDC; none are stored in the repository.

---

### Task 1: API consistency and `COMP-001`

- [ ] **Step 1: Verify the unified floating vocabulary.** Run the public props
  test and grep public interfaces. If `placement`/`offset`/`alignment` or
  `'escape-key'` remains, apply `COMP-001`:
  - `Tooltip`/`DropdownMenu`: `placement→side`, `alignment→align`,
    `offset→distance`;
  - `Popover`/`Select`: add `keepInView`, `viewportPadding`;
  - `Popover`: `'escape-key'→'escape'`.
- [ ] **Step 2: Update components, tests, docs, and examples** in one change.
  Add a `minor` changeset describing the pre-1.0 rename.
- [ ] **Step 3: Run** `pnpm verify && pnpm test:browser`; commit
  (`refactor: align the floating prop vocabulary before the 1.0 freeze`).

### Task 2: Freeze generator and snapshots

- [ ] **Step 1: Implement `scripts/contracts/snapshot.mjs`** per the formats
  above. Add `contracts:check` / `contracts:update` root scripts.
- [ ] **Step 2: Generate and commit** `tests/contracts/frozen-*.json`.
- [ ] **Step 3: Write `tests/contracts/contracts.test.ts`:**
  - every snapshot matches a fresh generation;
  - every public export has a subpath;
  - every engine-private prop name is absent;
  - every documented class/`data-*`/CSS variable exists in the built CSS;
  - every token in the theme files is present;
  - DataGrid stays `0.x` and outside the Core root barrel.
- [ ] **Step 4: Commit** (`chore: freeze the Core public contract snapshots`).

### Task 3: Behavior and keyboard freeze

- [ ] **Step 1: Write `tests/contracts/frozen-behavior.md`** with one row per
  documented default/keyboard contract and the test that locks it. Cover at
  least: Button defaults/loading, Toggle pressed, Checkbox tri-state, Switch,
  Select/Combobox open/value, Dialog/AlertDialog/Drawer focus/escape/outside,
  Menu keyboard/typeahead, Tabs no implicit selection/mounted-hidden/arrows,
  Accordion single/multiple/allowCollapse, Resizable units/callbacks/keyboard,
  Table native semantics, Toast live region, DataGrid roving tabindex/realtime.
- [ ] **Step 2: Write `tests/architecture/phase-11-behavior.test.ts`** for the
  machine-checkable defaults (defaults, unions, `type="button"`, `modal`
  absence, `onDismiss` reason names, Resizable callback contract).
- [ ] **Step 3: Run** `pnpm test -- tests/architecture/phase-11-behavior.test.ts`;
  commit (`test: lock the frozen behavior and keyboard contracts`).

### Task 4: RC version, changelog, and packaging metadata

- [ ] **Step 1: Fix packaging prerequisites:** LICENSE in every package,
  `publishConfig.provenance: true`, source-map consistency, DataGrid version
  independent.
- [ ] **Step 2: Enter pre mode and apply versions** per the version path.
- [ ] **Step 3: Inspect** every `package.json` version, `CHANGELOG.md`, internal
  dependency ranges, and the lockfile. Build and run `pnpm verify`.
- [ ] **Step 4: Commit** (`chore: version the Core packages for 1.0.0-rc.0`).

### Task 5: Release fixtures and packed gate

- [ ] **Step 1: Create `fixtures/release-{vite,no-tailwind,visual,next}`** from
  the existing fixtures/probes, with placeholder workspace deps.
- [ ] **Step 2: Implement `scripts/release/verify-packed.mjs`** and
  `playwright.release.config.ts`; add `pnpm verify:release`.
- [ ] **Step 3: Write `tests/browser/release-packed.spec.ts`:**
  - every subpath imports from the tarball;
  - a Dialog/Menu/Tabs interaction works;
  - no-Tailwind default paint matches the documented defaults;
  - company theme replaces the trading theme;
  - Next server HTML contains component markup, no hydration errors;
  - the visual baseline suite passes against the tarball consumer.
- [ ] **Step 4: Run** `pnpm verify:release`; inspect
  `artifacts/release/report.json`; commit
  (`test(release): verify the packed artifacts end to end`).

### Task 6: §61 evidence pack and release checklist

- [ ] **Step 1: Write `docs/release/1.0.0-rc.0-contract.md`** mapping each of the
  §61 lines to a command/test and its result, and `docs/release/experimental.md`
  (empty at RC, with the policy). If Phase 12 is merged, confirm its docs and
  manifest cover every frozen API and use generated data; if not, add the
  missing coverage here before the freeze.
- [ ] **Step 2: Write `docs/release/1.0.0-rc.0-checklist.md`** with versions,
  hashes, commands, rollback, and the 运维 handoff.
- [ ] **Step 3: Commit** (`docs(release): record the 1.0.0-rc.0 evidence and checklist`).

### Task 7: Tag, PR, and handoff

- [ ] **Step 1: Run the full gate.**

  ```bash
  pnpm install
  pnpm verify
  pnpm test:browser
  pnpm test:visual
  pnpm verify:release
  pnpm contracts:check
  git status --short
  ```

- [ ] **Step 2: Open the PR** (`Phase 11: Core 1.0.0-rc.0 contract freeze`) with
  the §61 checklist, versions, snapshot summaries, packed-gate report, visual
  results, and the 运维 handoff. End with the generated-with line.
- [ ] **Step 3: Watch checks** (`gh pr checks --watch`), fix, push, do not merge.
- [ ] **Step 4: After merge, hand off to 运维** with the tarballs, checklist, and
  the release workflow contract; do not publish from this phase.

---

## Frozen Visual Matrix

Phase 11 adds no components. The visual gate is the Phase 8 baseline suite plus
the packed-artifact re-run. Every row must have committed baselines and a passing
release re-run.

Themes: `trading-dark`, `trading-light`, `company`. Densities: `compact`,
`default`, `comfortable` (N/A for geometry-only components). States follow the
component family: `default`, `hover`, `focus-visible`, `active`, `disabled`,
`loading`, `invalid`, `open/closed`, `checked`, `active/inactive`.

| Category | Components | Required states | Themes/densities | Baseline pattern |
| --- | --- | --- | --- | --- |
| Actions | Button, IconButton, ButtonGroup, Toggle, ToggleGroup | default, hover, focus-visible, active, disabled, loading, pressed | 3×3 | `<component>--<theme>--<density>--<state>--1280x800.png` |
| Forms | Field, Input, InputGroup, Textarea, NumberField, Checkbox, RadioGroup, Switch, NativeSelect, Select, Combobox | default, hover, focus-visible, invalid, disabled, readOnly, open/checked/pressed | 3×3 | same |
| Overlay | Popover, Dialog, Tooltip, DropdownMenu, ContextMenu, AlertDialog, Drawer | closed, open, hover/focus-visible, disabled (where applicable) | 3×3 (Tooltip density N/A) | same |
| Navigation | Tabs, Accordion, Collapsible, Breadcrumb, Pagination | default, hover, focus-visible, active/open, disabled, active/inactive | 3×3 | same |
| Feedback | Alert, Toast, Progress, Spinner, Skeleton, EmptyState | default, tones/values, loading/empty | 3×3 | same |
| Display | Badge, Avatar, Card, Kbd, Separator, DescriptionList | default, variants/shapes | 3×3 | same |
| Desktop | Toolbar, Panel, Resizable | default, hover/focus-visible, active drag, disabled, vertical/nested | 3×3 (Resizable density N/A) | same |
| Data | Table | default, row hover, caption/footer | 3×3 | same |
| Utility | VisuallyHidden | default (visible sibling + hidden text) | N/A | semantic assertion |
| DataGrid (beta) | DataGrid | default, sorted, selected, resized column, realtime tick, disabled/inactive | separate suite | `data-grid--*` |

`tests/contracts/frozen-visual.json` lists the baseline IDs that exist; a test
fails if a component in `frozen-exports.json` has no baseline. The release gate
re-runs the same IDs against `fixtures/release-visual`.

## Definition of Done Evidence Map

| §61 line | Evidence |
| --- | --- |
| Dark/light/company themes all work | Phase 8 theme/company fixture tests + visual baselines; packed company-theme consumer |
| Semantic token contract is stable | `frozen-tokens.json` + `contracts:check` |
| Tailwind utilities naturally override XUI defaults | `tests/browser/css-layer-order.spec.ts` + visual override evidence + packed Tailwind consumer |
| Core works without Tailwind | packed `release-no-tailwind` consumer + visual/default paint |
| Primitive engine details do not leak publicly | `public-surface`, `internal-contract`, `public-props`, declaration-closure checks |
| Forms are compositionally complete | Phase 4 contract tests + packed consumer form interaction |
| Overlay focus/keyboard behavior is reliable | `tests/browser/overlay*.spec.ts`, phase-5 tests, packed Dialog/Menu interaction |
| Desktop layouts compose into complex applications | Phase 10 E2E + visual evidence |
| RSC/SSR packaging is valid | packed `release-next` build/start + server HTML/hydration assertions |
| Package exports/types/CSS work from the real published artifact | `verify:release` typecheck/build/`npm publish --dry-run` on tarballs |
| Accessibility-critical patterns have real browser tests | Playwright a11y/focus/keyboard suites + packed re-run |
| Trading terminal reference app can be built without forking XUI | Phase 10 contract test + Phase 10 packed dependency proof |
| Core 1.0 can release independently of DataGrid beta | Core publishes an explicit three-package list; DataGrid stays `0.x` and is published only through the separate `publish_data_grid` step under `beta`; no DataGrid dependency in `@xui/react`; package graph test |
| Contract freeze is machine-checkable | `frozen-*.json` + `contracts:check` + `phase-11-behavior.test.ts` + `frozen-visual.json` |
| Visual acceptance | Phase 8 baselines green + packed visual re-run + written conclusions in the PR |

## Deferred

- Final `1.0.0` (after RC soak; same gate, same snapshots).
- DataGrid 1.0 and any DataGrid feature work.
- `@xui/workspace`, docking, floating windows, popout.
- New catalog components and §23 items.
- Docs site publication (Phase 12); Phase 11 only consumes the manifest if it
  exists.
- Automated npm publishing from the phase branch; 运维 owns the release workflow.

## Self-Review

- Every frozen area has a snapshot or a named test; no prose-only freeze.
- Versions come from changesets; DataGrid stays independent.
- The release gate runs on tarballs, including no-Tailwind, company theme, RSC,
  a11y, and the visual baselines.
- `COMP-001` is resolved before snapshots; no engine names survive.
- The §61 checklist is complete and evidence-backed.
- The visual matrix covers every component family and the packed re-run.
- Publishing is explicitly handed to 运维; no credentials are in the repo.
