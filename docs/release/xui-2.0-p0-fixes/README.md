# XUI 2.0 P0 review fixes — evidence (#85–#93)

**Code fix SHA:** `a29ab0b` (on PR #84). The evidence commit adds these files; the PR head is reported in the review thread.

**Baselines:**

- `039f5771936a0970c2a13f1fa6df9bf8d1ccc2b1` — post-PR #73, before XUI 2.0. Used for the core component pages.
- `fdd9dc098639ebf835cb15b8c6e26b639f484918` — reviewed P0 implementation before these fixes. Used for the workbench because the `/design-system/` route did not exist at `039f577`.

**Capture environment:** Playwright Chromium 1.55.0, DPR 1, `reducedMotion: 'reduce'`, bundled Noto Sans SC, animations disabled, same viewport/theme/density/state in each pair. Full-page screenshots may be 1425px wide at a 1440px viewport because the page scrollbar is part of the screenshot; every pair uses the same browser and viewport.

## Directory layout

- `baseline-039f577/` — 14 core-page screenshots (Button, Input, Select, Dialog, AlertDialog, DataGrid × dark/light, plus AlertDialog open).
- `before-fdd9dc0/` — 26 workbench screenshots (Chinese and English dark/light × compact/default/comfortable, 1280×800, filtered-empty, selected, 320/390 Dialog and Select open).
- `after-a29ab0b/` — 44 screenshots: 14 core, 26 workbench (Chinese and English, both themes × three densities, narrow open states, filtered/selected), 4 consumer fixtures.
- Each directory has `manifest.json` (scene, theme, density, viewport, pixel size, SHA-256) and `SHA256SUMS`.

## Paired before/after matrix

| Scene | Before | After | Config |
| --- | --- | --- | --- |
| alert-dialog | `before-039f577__alert-dialog__trading-dark__default__1440x900__full.png` | `after-a29ab0b__alert-dialog__trading-dark__default__1440x900__full.png` | Chromium 1.55, DPR 1, reduced-motion, same viewport/theme/density/state |
| alert-dialog | `before-039f577__alert-dialog__trading-dark__default__1440x900__open.png` | `after-a29ab0b__alert-dialog__trading-dark__default__1440x900__open.png` | Chromium 1.55, DPR 1, reduced-motion, same viewport/theme/density/state |
| alert-dialog | `before-039f577__alert-dialog__trading-light__default__1440x900__full.png` | `after-a29ab0b__alert-dialog__trading-light__default__1440x900__full.png` | Chromium 1.55, DPR 1, reduced-motion, same viewport/theme/density/state |
| alert-dialog | `before-039f577__alert-dialog__trading-light__default__1440x900__open.png` | `after-a29ab0b__alert-dialog__trading-light__default__1440x900__open.png` | Chromium 1.55, DPR 1, reduced-motion, same viewport/theme/density/state |
| button | `before-039f577__button__trading-dark__default__1440x900__full.png` | `after-a29ab0b__button__trading-dark__default__1440x900__full.png` | Chromium 1.55, DPR 1, reduced-motion, same viewport/theme/density/state |
| button | `before-039f577__button__trading-light__default__1440x900__full.png` | `after-a29ab0b__button__trading-light__default__1440x900__full.png` | Chromium 1.55, DPR 1, reduced-motion, same viewport/theme/density/state |
| data-grid | `before-039f577__data-grid__trading-dark__default__1440x900__full.png` | `after-a29ab0b__data-grid__trading-dark__default__1440x900__full.png` | Chromium 1.55, DPR 1, reduced-motion, same viewport/theme/density/state |
| data-grid | `before-039f577__data-grid__trading-light__default__1440x900__full.png` | `after-a29ab0b__data-grid__trading-light__default__1440x900__full.png` | Chromium 1.55, DPR 1, reduced-motion, same viewport/theme/density/state |
| dialog | `before-039f577__dialog__trading-dark__default__1440x900__full.png` | `after-a29ab0b__dialog__trading-dark__default__1440x900__full.png` | Chromium 1.55, DPR 1, reduced-motion, same viewport/theme/density/state |
| dialog | `before-039f577__dialog__trading-light__default__1440x900__full.png` | `after-a29ab0b__dialog__trading-light__default__1440x900__full.png` | Chromium 1.55, DPR 1, reduced-motion, same viewport/theme/density/state |
| input | `before-039f577__input__trading-dark__default__1440x900__full.png` | `after-a29ab0b__input__trading-dark__default__1440x900__full.png` | Chromium 1.55, DPR 1, reduced-motion, same viewport/theme/density/state |
| input | `before-039f577__input__trading-light__default__1440x900__full.png` | `after-a29ab0b__input__trading-light__default__1440x900__full.png` | Chromium 1.55, DPR 1, reduced-motion, same viewport/theme/density/state |
| select | `before-039f577__select__trading-dark__default__1440x900__full.png` | `after-a29ab0b__select__trading-dark__default__1440x900__full.png` | Chromium 1.55, DPR 1, reduced-motion, same viewport/theme/density/state |
| select | `before-039f577__select__trading-light__default__1440x900__full.png` | `after-a29ab0b__select__trading-light__default__1440x900__full.png` | Chromium 1.55, DPR 1, reduced-motion, same viewport/theme/density/state |
| design-system-dialog-open | `before-fdd9dc0__design-system-dialog-open__trading-dark__default__320x844__open.png` | `after-a29ab0b__design-system-dialog-open__trading-dark__default__320x844__open.png` | Chromium 1.55, DPR 1, reduced-motion, same viewport/theme/density/state |
| design-system-dialog-open | `before-fdd9dc0__design-system-dialog-open__trading-dark__default__390x844__open.png` | `after-a29ab0b__design-system-dialog-open__trading-dark__default__390x844__open.png` | Chromium 1.55, DPR 1, reduced-motion, same viewport/theme/density/state |
| design-system-dialog-open | `before-fdd9dc0__design-system-dialog-open__trading-light__default__320x844__open.png` | `after-a29ab0b__design-system-dialog-open__trading-light__default__320x844__open.png` | Chromium 1.55, DPR 1, reduced-motion, same viewport/theme/density/state |
| design-system-dialog-open | `before-fdd9dc0__design-system-dialog-open__trading-light__default__390x844__open.png` | `after-a29ab0b__design-system-dialog-open__trading-light__default__390x844__open.png` | Chromium 1.55, DPR 1, reduced-motion, same viewport/theme/density/state |
| design-system-select-open | `before-fdd9dc0__design-system-select-open__trading-dark__default__320x844__open.png` | `after-a29ab0b__design-system-select-open__trading-dark__default__320x844__open.png` | Chromium 1.55, DPR 1, reduced-motion, same viewport/theme/density/state |
| design-system-select-open | `before-fdd9dc0__design-system-select-open__trading-dark__default__390x844__open.png` | `after-a29ab0b__design-system-select-open__trading-dark__default__390x844__open.png` | Chromium 1.55, DPR 1, reduced-motion, same viewport/theme/density/state |
| design-system-select-open | `before-fdd9dc0__design-system-select-open__trading-light__default__320x844__open.png` | `after-a29ab0b__design-system-select-open__trading-light__default__320x844__open.png` | Chromium 1.55, DPR 1, reduced-motion, same viewport/theme/density/state |
| design-system-select-open | `before-fdd9dc0__design-system-select-open__trading-light__default__390x844__open.png` | `after-a29ab0b__design-system-select-open__trading-light__default__390x844__open.png` | Chromium 1.55, DPR 1, reduced-motion, same viewport/theme/density/state |
| workbench-en | `before-fdd9dc0__workbench-en__trading-dark__comfortable__1440x900__full.png` | `after-a29ab0b__workbench-en__trading-dark__comfortable__1440x900__full.png` | Chromium 1.55, DPR 1, reduced-motion, same viewport/theme/density/state |
| workbench-en | `before-fdd9dc0__workbench-en__trading-dark__compact__1440x900__full.png` | `after-a29ab0b__workbench-en__trading-dark__compact__1440x900__full.png` | Chromium 1.55, DPR 1, reduced-motion, same viewport/theme/density/state |
| workbench-en | `before-fdd9dc0__workbench-en__trading-dark__default__1440x900__full.png` | `after-a29ab0b__workbench-en__trading-dark__default__1440x900__full.png` | Chromium 1.55, DPR 1, reduced-motion, same viewport/theme/density/state |
| workbench-en | `before-fdd9dc0__workbench-en__trading-light__comfortable__1440x900__full.png` | `after-a29ab0b__workbench-en__trading-light__comfortable__1440x900__full.png` | Chromium 1.55, DPR 1, reduced-motion, same viewport/theme/density/state |
| workbench-en | `before-fdd9dc0__workbench-en__trading-light__compact__1440x900__full.png` | `after-a29ab0b__workbench-en__trading-light__compact__1440x900__full.png` | Chromium 1.55, DPR 1, reduced-motion, same viewport/theme/density/state |
| workbench-en | `before-fdd9dc0__workbench-en__trading-light__default__1440x900__full.png` | `after-a29ab0b__workbench-en__trading-light__default__1440x900__full.png` | Chromium 1.55, DPR 1, reduced-motion, same viewport/theme/density/state |
| workbench-filter-empty | `before-fdd9dc0__workbench-filter-empty__trading-dark__default__1440x900__filtered.png` | `after-a29ab0b__workbench-filter-empty__trading-dark__default__1440x900__filtered.png` | Chromium 1.55, DPR 1, reduced-motion, same viewport/theme/density/state |
| workbench-filter-empty | `before-fdd9dc0__workbench-filter-empty__trading-light__default__1440x900__filtered.png` | `after-a29ab0b__workbench-filter-empty__trading-light__default__1440x900__filtered.png` | Chromium 1.55, DPR 1, reduced-motion, same viewport/theme/density/state |
| workbench-selected | `before-fdd9dc0__workbench-selected__trading-dark__default__1440x900__selected.png` | `after-a29ab0b__workbench-selected__trading-dark__default__1440x900__selected.png` | Chromium 1.55, DPR 1, reduced-motion, same viewport/theme/density/state |
| workbench-selected | `before-fdd9dc0__workbench-selected__trading-light__default__1440x900__selected.png` | `after-a29ab0b__workbench-selected__trading-light__default__1440x900__selected.png` | Chromium 1.55, DPR 1, reduced-motion, same viewport/theme/density/state |
| workbench | `before-fdd9dc0__workbench__trading-dark__comfortable__1440x900__full.png` | `after-a29ab0b__workbench__trading-dark__comfortable__1440x900__full.png` | Chromium 1.55, DPR 1, reduced-motion, same viewport/theme/density/state |
| workbench | `before-fdd9dc0__workbench__trading-dark__compact__1440x900__full.png` | `after-a29ab0b__workbench__trading-dark__compact__1440x900__full.png` | Chromium 1.55, DPR 1, reduced-motion, same viewport/theme/density/state |
| workbench | `before-fdd9dc0__workbench__trading-dark__default__1280x800__full.png` | `after-a29ab0b__workbench__trading-dark__default__1280x800__full.png` | Chromium 1.55, DPR 1, reduced-motion, same viewport/theme/density/state |
| workbench | `before-fdd9dc0__workbench__trading-dark__default__1440x900__full.png` | `after-a29ab0b__workbench__trading-dark__default__1440x900__full.png` | Chromium 1.55, DPR 1, reduced-motion, same viewport/theme/density/state |
| workbench | `before-fdd9dc0__workbench__trading-light__comfortable__1440x900__full.png` | `after-a29ab0b__workbench__trading-light__comfortable__1440x900__full.png` | Chromium 1.55, DPR 1, reduced-motion, same viewport/theme/density/state |
| workbench | `before-fdd9dc0__workbench__trading-light__compact__1440x900__full.png` | `after-a29ab0b__workbench__trading-light__compact__1440x900__full.png` | Chromium 1.55, DPR 1, reduced-motion, same viewport/theme/density/state |
| workbench | `before-fdd9dc0__workbench__trading-light__default__1280x800__full.png` | `after-a29ab0b__workbench__trading-light__default__1280x800__full.png` | Chromium 1.55, DPR 1, reduced-motion, same viewport/theme/density/state |
| workbench | `before-fdd9dc0__workbench__trading-light__default__1440x900__full.png` | `after-a29ab0b__workbench__trading-light__default__1440x900__full.png` | Chromium 1.55, DPR 1, reduced-motion, same viewport/theme/density/state |

## Consumer fixtures (after `a29ab0b`)

| Fixture | Image | What it proves |
| --- | --- | --- |
| Vite + React + Tailwind | `after-a29ab0b__fixture-vite-react__1440x900__full.png` | Published package + official theme + Tailwind bridge |
| No Tailwind | `after-a29ab0b__fixture-no-tailwind__1440x900__full.png` | Component CSS works without Tailwind |
| Company theme | `after-a29ab0b__fixture-company-theme__1440x900__full.png` | Replacement theme, old divider fallback, portal scoping |
| Next RSC | `after-a29ab0b__fixture-next-rsc__1440x900__full.png` | Server page/SSR consumer |

## Issue-by-issue results

### #85 — light AlertDialog confirm contrast

- `packages/xui/src/styles.css`: `.x-alert-dialog-action:hover` / `:active` darken with `--x-ink-800` instead of mixing with the page background.
- Rendered contrast (white text / painted fill), both themes:

| State | Dark | Light |
| --- | --- | --- |
| default | 4.70:1 | 4.70:1 |
| hover | 5.31:1 | 5.31:1 |
| pressed | 5.87:1 | 5.87:1 |

- Test: `tests/browser/docs-showcase.spec.ts` — AlertDialog confirm action default/hover/pressed.
- Evidence: `alert-dialog__*__open.png` in baseline/after.

### #86 — old company theme divider fallback

- `packages/xui/src/theme/tokens.css`: non-official `[data-x-theme]` scopes get `--x-divider: var(--x-border)` at zero specificity. An explicit custom `--x-divider` wins at normal specificity; nested custom themes no longer inherit official dividers.
- Computed company colors: Dialog footer, menu separator, Table cell, DataGrid header, and portal Dialog footer all `rgb(15, 118, 110)`. Explicit divider override is `rgb(255, 0, 255)`. Official themes keep `#292a2e` / `#dfe1e5`.
- Tests: `tests/browser/design-system-regressions.spec.ts` (company fixture), `docs-showcase.spec.ts` (official dividers).
- Fixture: `fixtures/company-theme/src/DividerProbe.tsx`.

### #87 — old/new token table

- `docs/design/TOKENS.md` now lists every public semantic token with dark/light old → new values, unchanged/new markers, reasons, contrast, public/optional/internal classification, and the custom-theme fallback.
- Machine check: `tests/contracts/frozen-tokens.json`.

### #88 — full component migration matrix

- `docs/design/MIGRATION.md`: all 49 manifest entries with phase, P0 sample revalidation, source entry, spec/states, test entry; plus sample size × density matrix, combination states, and P1–P6 boundaries/dependencies. P6 is one integrated build covering all families.

### #89 — comparable visual matrix and baseline review

- 34 same-config before/after pairs above; 4 consumer fixture images; 320/390 open Dialog and Select; 1280×800; both themes × three densities.
- Snapshot review: **33** committed visual baselines changed. **All 33 are `company-theme/*` divider surfaces**. They changed from the inherited official divider to the company border, which is exactly #86; no unrelated visual drift was approved.
- Commands and exit codes are below.

### #90 — executable hot states, exact density, narrow open states

- Workbench controls: compact `28px`, default `32px`, comfortable `36px` (measured Input and Select boxes; `--x-control-height-md` `1.75rem` / `2rem` / `2.25rem`).
- Header density cycles `default → comfortable → compact → default`; the workbench follows every step.
- Hot-state contrast is measured from painted colors (canvas normalization for `oklab()`/`color(srgb …)`), including hover and pressed.
- 320/390 Dialog and Select open states: in-bounds, no page-level overflow, Escape closes and focus returns.
- Axe scans closed, Dialog-open, and Select-open states in both themes. Radix's modal `aria-hidden` isolation is covered by an explicit focus-containment assertion; that one third-party rule is disabled for open states.
- Tests: `tests/browser/docs-showcase.spec.ts` (8 tests), `tests/browser/design-system-regressions.spec.ts`.

### #91 — workbench follows all three global densities

- Removed the local `data-x-density` override and the two-state button. The workbench inherits the document/header density; the density samples section still demonstrates all three.
- Evidence: `workbench__*__{compact,default,comfortable}__1440x900__full.png` for both themes.

### #92 — workbench filters drive the real DataGrid

- Text filter + venue Select + Long/Short/Today filters update `rows`; reset clears all.
- Measured: 24 rows → 0 for `ZZZZ_DOES_NOT_EXIST` (visible empty state + `No rows`), `AAPL` 3 rows, `NASDAQ` 8 rows, reset 24; English route shows `0 of 24 positions`.
- Tests: `docs-showcase.spec.ts` filtering test; evidence `workbench-filter-empty__*`.

### #93 — selected row marker

- Selected rows add a 3px `--x-foreground` leading bar plus a `--x-border-strong` inset outline. The marker remains visible when focus moves to the filter, on another row, in multi-select, and after horizontal scroll; the status bar also reports "已选 N 行 / N selected".
- Marker contrast against the selected cell fill is ≥3:1; measured with the rendered colors.
- Evidence: `workbench-selected__*` dark/light.

## Commands and results

| Command | Result |
| --- | --- |
| `pnpm verify` | PASS (build, typecheck, 870 tests, consumer, pack, contracts, timezone) |
| `pnpm test:browser` | PASS (524 passed, 843 skipped) |
| `pnpm test:visual` | PASS (18 passed, 12 skipped after 33 reviewed baseline updates) |
| `pnpm docs:check` | PASS |
| `pnpm test:docs` | PASS (137 tests) |
| `pnpm docs:visual:evidence` | PASS (19 tests) |
| `pnpm site:check` | PASS (13 tests, `X_SITE_PORT=43192`) |
| `pnpm terminal:test` | PASS (16 tests) |
| `pnpm bench:data-grid:check` | PASS |
| `pnpm contracts:check` | PASS |

Local browser runs use `X_PW_PORT_OFFSET=3000`; site checks use `X_SITE_PORT=43192` to avoid sharing ports with other worktrees.

## Reproduce

```bash
# Current implementation
pnpm docs:build
pnpm docs:preview

# Baselines
git worktree add --detach /tmp/xui-039f577 039f577
git worktree add --detach /tmp/xui-fdd9dc0 fdd9dc0
# pnpm install --frozen-lockfile && pnpm docs:build in each
# serve each on its own port, then run the same Playwright capture script
```

The source of truth for the matrix is `manifest.json` + `SHA256SUMS` in each directory. No API changes, no npm publish, and no downstream phase work are part of these fixes.
