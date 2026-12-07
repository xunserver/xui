# Phase 8 Core Hardening Plan

**Goal:** Make Core release-quality without DataGrid. No new components. Every change is either a contract fix, a test, a fixture, CI, or documentation.

## Slices

### 1. API consistency audit

- Add `tests/architecture/api-consistency.test.ts`:
  - public prop names reject boolean aliases (`isDisabled`, `isOpen`, `isChecked`, `isInvalid`, `isLoading`, `isSelected`, `isPressed`, `isExpanded`) and `asChild` / `as` / `component`.
  - state vocabulary is exactly `open`, `value`, `checked`, `pressed`, `invalid`, `disabled`, `loading`, `selected`, `orientation`, `size`, `tone` where applicable.
  - class names are `.xui-*`; `data-*` attributes are lowercase kebab and do not contain engine prefixes (`radix`, `floating`, `react-resizable`).
  - public `.d.ts` does not reference engine packages or internal modules.
  - events are native or documented semantic events (`onOpenChange`, `onValueChange`, `onLayoutChange`, `onLayoutCommit`, `onPageChange`); no `onPress`/`onSelect` aliases.
- Fix any drift found; do not add aliases.

### 2. Accessibility

- Add `@axe-core/playwright` and `tests/browser/axe.spec.ts`:
  - scan `vite-react` gallery pages (probes), `no-tailwind`, `company-theme`, `next-rsc`, and `visual-theme` for `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`.
  - fail on violations; keep an explicit, documented exclusion list only for fixture-demo content that is not an XUI component (none planned).
- Add `tests/browser/phase-8-a11y.spec.ts` explicit keyboard/ARIA tests for Dialog, AlertDialog, DropdownMenu, ContextMenu, Select, Combobox, Tabs, Resizable: focus trap/return, Escape, arrow navigation, roles/states, resizable keyboard.

### 3. Visual regression

- Deduplicate the four Phase 6 `vite-react` captures in `visual.spec.ts` (the main grid’s vite branch).
- Baselines use the existing `snapshotPathTemplate: tests/visual/__screenshots__/{projectName}/{arg}{ext}` and `expect.toHaveScreenshot`; commit PNGs.
- Add `test:visual:regression` script; CI runs it, uploads `test-results` diff output on failure, and never runs `--update-snapshots`.
- State coverage: default/hover/focus-visible/active/disabled/invalid/open/checked/loading across Button/Input/Checkbox/Select/Dialog/AlertDialog/Toolbar/Resizable/Table/Toast where meaningful.
- Any baseline change in the PR is listed with before/after reasoning.

### 4. RSC / SSR / hydration / portal

- Extend `next-rsc` probes for Toast portal and Drawer/Dialog portals; assert SSR markup and no hydration errors.
- Add an engine-attribute policy test: SSR HTML may contain the documented Radix attributes (`data-radix-*`, `data-state`, `data-orientation`, `data-side`, `data-align`, `style="pointer-events: none"`); no other engine metadata. Document the accepted range in README.
- Assert subpath modules carry `'use client'` and index modules do not, from the built tarball.

### 5. company-theme / no-tailwind

- Add a test that `fixtures/visual-theme/src/company-theme.css` and `fixtures/company-theme/src/company-theme.css` are identical.
- Add a Tailwind-override browser test: a utility class on an XUI component wins over the XUI default, and the no-tailwind fixture computes the same XUI defaults.

### 6. Packed artifact

- In `packed-install.test.ts`, after installing tarballs, also:
  - run `tsc --noEmit` against a consumer `.tsx` importing public components/types from `@xui/react` and subpaths (install `@types/react`/`@types/react-dom` from the workspace).
  - render `Button`, `Field.Root`, `Card.Root`, `Toast.Provider` from the tarball with `react-dom/server` and assert XUI classes.
  - assert client directives in part modules and absence in server-safe index modules.
  - parse the shipped CSS with a brace/layer sanity check (no unresolved `@import`).

### 7. Review leftovers

- `isDevelopment`: keep the bundler-replaceable `process.env.NODE_ENV` expression; verify the production warning spec still passes and add a note in README.
- `guardedClose`: dedupe engine-first + XUI-second controlled `onOpenChange(false)` within the same Escape tick; add a browser test.
- `stopImmediatePropagation`: comment in `claimEscape` and README (“XUI claims Escape for the top layer; later document listeners do not run for that event”).
- README: XUI is consumed through a bundler; no-bundler native ESM is unsupported.
- Toast scope is captured at mount; document that dynamic theme/density changes require remounting the viewport; add a unit test.
- Submenu mixed hover→keyboard Escape within the hover delay is explicitly unsupported; document it.
- Remove the duplicate Phase 6 vite captures.
- Company theme copies drift test (slice 5).

### 8. Optional docs app

Deferred: a catalog app is not required to prove Core release quality; fixtures remain the source of truth.

## Gates

`pnpm verify`, `pnpm test:browser`, `pnpm test:visual:regression` (snapshots), axe, tarball install, clean `git status`. CI runs all of them.
