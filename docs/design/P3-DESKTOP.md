# XUI 2.0 P3 — navigation, desktop layout, and data display

**Issue:** [#80](https://github.com/xunserver/xui/issues/80) · **Umbrella:** [#53](https://github.com/xunserver/xui/issues/53)
**Design basis:** [#77](https://github.com/xunserver/xui/issues/77), [#78](https://github.com/xunserver/xui/issues/78), [#79](https://github.com/xunserver/xui/issues/79), [`DESIGN.md`](./DESIGN.md), [`TOKENS.md`](./TOKENS.md), [`COMPONENTS.md`](./COMPONENTS.md), [`MOTION.md`](./MOTION.md), and [ADR DS-007](../adr/DS-007-desktop-layout-refresh.md).
**Baseline:** `ce807e4d67a9ace69dc80c94ce00943b10340ad7` (`xunserver/xui-2-p3-desktop`, after the P2 overlay merge).
**Status:** Integration complete for review. T0–T22 landed; the independent review issues #125–#146 are addressed in the follow-up commits. Final integration code SHA: `520fbbc76ff22756b1d05d7b5416fd1bac182140`; before evidence comes from an isolated `ce807e4` snapshot; after evidence is `docs/release/xui-2.0-p3/after-520fbbc/` (264 images, 264 unique keys).

P3 does not add a palette, radius, density, or motion system. It applies the P0/P1/P2 surface and density contract to 15 published navigation, layout, and data-display components, and proves the result with the public package CSS, bilingual examples, browser assertions, and same-scene evidence. LocaleProvider and VisuallyHidden are compatibility-only.

## 1. Baseline and shared dependencies

| Dependency | Owner / source | Used by | Contract |
| --- | --- | --- | --- |
| Semantic tokens | `packages/xui/src/theme/trading-dark.css`, `trading-light.css` | all 15 | `--x-surface`, `--x-surface-raised`, `--x-surface-sunken`, `--x-muted`, `--x-border`, `--x-border-strong`, `--x-divider`, `--x-primary`, `--x-focus-ring`, `--x-radius-control`, `--x-radius-surface`. Components never read reference tokens. |
| P3 layout metrics | `packages/xui/src/theme/tokens.css` | Tabs, Accordion, Collapsible, Panel, Toolbar, Table, Card | Density-scoped `--x-nav-row-height`, `--x-chrome-row-height`, `--x-table-row-height`, `--x-cell-padding-inline`, `--x-panel-header-padding-inline`, `--x-card-padding`. Values are listed in section 3. |
| Control height | `tokens.css` | Toolbar actions, Pagination, Breadcrumb, Badge, Kbd | `--x-control-height-xs|sm|md|lg`; Toolbar actions and Pagination use `md` (28/32/36px). |
| Motion | `tokens.css`, [`MOTION.md`](./MOTION.md) | disclosure, tabs, resizing, hover/focus | 120ms micro, 180ms normal; reduced motion removes non-essential transitions while keeping state. |
| Surface recipe | [`DESIGN.md`](./DESIGN.md) | Panel, Card, Toolbar, Table | Page background < surface < raised. Panel and Toolbar are continuous working surfaces; Card is a single content surface; no card-inside-card and no heavy shadow. |
| Divider recipe | [`TOKENS.md`](./TOKENS.md) | Panel, Toolbar, Table, Accordion, Card, DescriptionList | `1px solid var(--x-divider, var(--x-border))` for decorative separators. A divider never carries the only state signal. |
| Focus recipe | [`COMPONENTS.md`](./COMPONENTS.md) | all interactive parts | 2px `--x-focus-ring`, offset outside for standalone controls and inside for full-row triggers; focus and selection are independent. |
| Docs showcase shell | `apps/docs/src/showcase/` | `#navigation`, `#desktop`, `#data`, `#display` | Page composition and deterministic demo state only; component appearance comes from package CSS. |
| Portable data | Doc examples and showcase fixtures | Table, Pagination, DescriptionList, Avatar, Badge | Deterministic in-repo data; no network, no generated runtime fixtures. |

Dependency order:

```text
semantic + density + P3 layout metrics
  └─ shared surface/divider/focus recipe
      ├─ D1: Tabs ─ Accordion ─ Collapsible ─ Breadcrumb ─ Pagination ─ Panel
      │        └─ P3NavigationShowcase + scene B
      ├─ D2: Toolbar ─ Resizable ─ Table ─ Card ─ DescriptionList
      │        ─ Avatar ─ Badge ─ Kbd ─ Separator
      │        └─ P3DesktopShowcase / P3DataShowcase + scene C
      └─ fixer: Locale/VisuallyHidden check, scene A, showcase assembly,
                 evidence, contracts, generation, final acceptance
```

## 2. Work split and file ownership

| Range | Owner | Tasks | CSS anchors in `packages/xui/src/styles.css` | Docs and browser tests |
| --- | --- | --- | --- | --- |
| Navigation and panel | D1 | T1–T6, T17 | `.x-tabs` … `.x-panel-body`; `.x-breadcrumb` … `.x-pagination-ellipsis` | `docs/components/{tabs,accordion,collapsible,breadcrumb,pagination,panel}/…`, `tests/browser/docs-p3-navigation.spec.ts`, `apps/docs/src/showcase/P3NavigationShowcase.{tsx,css}` |
| Layout and data display | D2 | T7–T15, T18 | `.x-toolbar` … `.x-table-footer`; `.x-card` … `.x-separator`; `.x-description-list` | `docs/components/{toolbar,resizable,table,card,description-list,avatar,badge,kbd,separator}/…`, `tests/browser/docs-p3-layout.spec.ts`, `docs-p3-data.spec.ts`, `docs-p3-display.spec.ts`, `P3DesktopShowcase.{tsx,css}`, `P3DataShowcase.{tsx,css}` |
| Integration | fixer | T0, T16, T19–T22 | shared recipe, conflict resolution | `P3Showcase.{tsx,css}`, `P3WorkbenchShowcase.{tsx,css}`, `tests/browser/docs-p3-workbench.spec.ts`, generated docs, frozen contracts, evidence |

Rules:

- D1 and D2 edit only their component CSS anchors and their own `docs/components/<slug>/` trees. They do not edit the root `index.ts`, `package.json`, public props, or the shared recipe.
- Neither development branch commits `apps/docs/src/generated/*`, `apps/docs/public/docs/*`, `tests/contracts/frozen-*`, or `tests/visual/__screenshots__/*`. The fixer regenerates and reviews them at integration.
- `apps/docs/src/pages/DesignSystemPage.tsx` is fixer-owned. D1/D2 export their showcase components; the fixer wires the page sections.
- New browser specs are split by domain (`docs-p3-navigation`, `docs-p3-layout`, `docs-p3-data`, `docs-p3-display`, `docs-p3-workbench`) so no two branches edit the same spec file.
- Conflicts in `styles.css` are resolved by the fixer with both ranges intact; a branch never resolves a conflict by deleting the other branch's section.
- Every acceptance assertion starts with its criterion ID (`TB-01`, `AC-01`, …) so `acceptance.md` and the evidence manifest can trace it.

## 3. Shared layout recipe

The six P3 metrics are density-scoped in `tokens.css`. They are additive and the token layer always defines them, so components use them directly without a fallback.

| Token | compact | default | comfortable |
| --- | --- | --- | --- |
| `--x-nav-row-height` | 32px | 36px | 40px |
| `--x-chrome-row-height` | 36px | 40px | 44px |
| `--x-table-row-height` | 28px | 32px | 36px |
| `--x-cell-padding-inline` | 8px | 10px | 12px |
| `--x-panel-header-padding-inline` | 12px | 12px | 16px |
| `--x-card-padding` | 12px | 16px | 20px |

Usage:

- Tabs and disclosure titles use `--x-nav-row-height`. Tabs keep their existing manual/auto, orientation, and wrapFocus behavior.
- Panel headers and Toolbar rows use `--x-chrome-row-height`; their content is vertically centered on the same axis. Toolbar actions use `--x-control-height-md`.
- Table headers and short rows use `--x-table-row-height`; cells use `--x-cell-padding-inline`. Rows may grow for long content; hover never changes geometry.
- Panel and Card use their density padding variables. Card has no default section borders; Panel body owns its scroll region in CSS (`overflow: auto; min-height: 0`) without inline styles.
- Surface: working surfaces use `--x-surface`; a raised band is reserved for overlays or a deliberately distinct header. Do not paint every region as a rounded card.
- Divider: use `1px solid var(--x-divider, var(--x-border))`; do not double the seam between adjacent Panels or use a divider as the sole status signal.
- Selection: small accent marker plus stronger text weight; hover uses a muted fill. Selection and keyboard focus must remain independently visible.
- Numbers: tabular numerals in Table samples; the component gains no alignment API.

## 4. Specification divergences

These are intentional resolutions of differences between #80, the existing public API, and the current code. They are accepted in [DS-007](../adr/DS-007-desktop-layout-refresh.md) and must be repeated in the P3 PR description.

| ID | Divergence | Resolution | Owner / follow-up |
| --- | --- | --- | --- |
| P3-D1 | #80 names Badge tone `info`; HEAD has `neutral/primary/success/warning/danger`. | Keep the existing public union. `primary` carries the informational sample; no `info` prop value is added. Record the deviation in the Badge docs and PR. | D2 (T13) |
| P3-D2 | #80 targets Avatar 20/28/36px; HEAD derives `sm/md/lg` from density (≈24/28/36 compact). | Fix `sm/md/lg` at 20/28/36px in published CSS, matching “size is independent of density”. This is an intentional visual change; review the affected baselines one by one. No prop or type change. | D2 (T12) |
| P3-D3 | Docs require a scrolling Panel body; `.x-panel-body` has no `overflow`, and `panel.test.tsx` forbids inline overflow. | Add `overflow: auto; min-height: 0` to `.x-panel-body` in CSS, keep no inline style, and regress the trading-terminal nested scroll and header visibility. | D1 (T6) |
| P3-D4 | Table numeric alignment has no public API. | Keep the component neutral. Samples use an application-level class/inline style (`text-align: right`, tabular numerals). A public alignment hook would need a separate ADR. | D2 (T9) |
| P3-D5 | Breadcrumb’s default separator is `/`; #80 asks for a low-noise 12–14px arrow. | D1 may restyle the existing separator and use the existing `children` slot; it must not add a routing or icon dependency. Preserve the separator’s `aria-hidden` and non-focusable behavior. | D1 (T4) |
| P3-D6 | Pagination uses text glyphs `‹`/`›`; #80 asks for a unified icon style. | Keep the existing DOM/API and align size/contrast in CSS. Do not introduce a new icon runtime or change labels. | D1 (T5) |
| P3-D7 | `styles.css` is a single file edited by both branches. | D1/D2 work in disjoint component anchors; the fixer owns `styles.css` conflict resolution, generated docs, and frozen snapshots. | fixer |
| P3-D8 | `docs/architecture.md` is absent from the tree. | Do not recreate it. Reference the ADRs, design docs, and architecture tests; record the gap in the evidence README. | fixer |
| P3-D9 | P3 metrics must not break custom themes that only provide the old semantic set. | The new metrics live in `tokens.css`, which every consumer loads, and do not change existing token values. Components use them without a fallback. | fixer |
| P3-D10 | #80 requires evidence of real interactions, not static mockups. | Showcase and examples use only published components and package CSS; no showcase-only CSS may mask a component defect. | all |
| P3-D11 | #80 AC-05 describes `keepMounted` for Accordion. | Accordion has no `keepMounted` API at `ce807e4`; the P3 example owns field state in the application and the acceptance wording records the existing limitation. No API is added. | D1 / T2, T21 |
| P3-D12 | #80 TL-01 targets 28px toolbar actions while `ce807e4` defaults `Toolbar.Item` to `sm`. | The public default stays `sm`; every P3 toolbar sample passes `size="md"` explicitly. This is a sample choice, not a default change. | D2 / T7 |
| P3-D13 | #80 AV-03 asks for recovery when `src` changes after a failure. | `ce807e4` keeps the failed fallback for the lifetime of the Avatar; #135 records this as an existing limitation. The P3 work does not change the public behavior or claim recovery. | D2 / T12, T20 |
| P3-D14 | Docs element styles are unlayered and can overrule published component CSS. | Docs typography and focus element rules now live in the `x.docs` cascade layer below `x.components`; showcase CSS is layout/data-only and does not restyle component internals. | fixer / T19 |
| P3-D15 | The review found hidden interaction/accessibility defects beyond the visual baseline. | Panel bodies get a visible keyboard focus ring only when scrollable; DescriptionList wraps by container width; Table last-row seams and Card borders use the shared divider; disabled contrast is fixed inside P3 components without changing the shared Button default. | fixer / T19–T21 |
| P3-D16 | #125–#146 are the independent review follow-ups. | Each issue maps to a focused browser/unit test and the final evidence recapture; unsupported “all PASS” claims are replaced by per-criterion results and explicit limitations. | fixer / T20–T22 |

## 5. Component map

| ID | Component | Public entry | Source | Acceptance | Owner |
| --- | --- | --- | --- | --- | --- |
| T1 | Tabs | `@xunserver/xui/tabs` | `src/tabs/` | TB-01..07 | D1 |
| T2 | Accordion | `@xunserver/xui/accordion` | `src/accordion/` | AC-01..06 | D1 |
| T3 | Collapsible | `@xunserver/xui/collapsible` | `src/collapsible/` | CO-01..05 | D1 |
| T4 | Breadcrumb | `@xunserver/xui/breadcrumb` | `src/breadcrumb/` | BC-01..05 | D1 |
| T5 | Pagination | `@xunserver/xui/pagination` | `src/pagination/` | PN-01..06 | D1 |
| T6 | Panel | `@xunserver/xui/panel` | `src/panel/` | PL-01..06 | D1 |
| T7 | Toolbar | `@xunserver/xui/toolbar` | `src/toolbar/` | TL-01..07 | D2 |
| T8 | Resizable | `@xunserver/xui/resizable` | `src/resizable/` | RS-01..08 | D2 |
| T9 | Table | `@xunserver/xui/table` | `src/table/` | TA-01..08 | D2 |
| T10 | Card | `@xunserver/xui/card` | `src/card/` | CA-01..05 | D2 |
| T11 | DescriptionList | `@xunserver/xui/description-list` | `src/description-list/` | DS-01..05 | D2 |
| T12 | Avatar | `@xunserver/xui/avatar` | `src/avatar/` | AV-01..05 | D2 |
| T13 | Badge | `@xunserver/xui/badge` | `src/badge/` | BD-01..04 | D2 |
| T14 | Kbd | `@xunserver/xui/kbd` | `src/kbd/` | KB-01..04 | D2 |
| T15 | Separator | `@xunserver/xui/separator` | `src/separator/` | SE-01..04 | D2 |
| T16 | LocaleProvider / VisuallyHidden | `./locale`, `./visually-hidden` | `src/locale/`, `src/visually-hidden/` | UT-01..03 | fixer |
| T17 | Navigation showcase + scene B | docs | `apps/docs/src/showcase/P3NavigationShowcase.*` | TB/AC/CO/BC/PN/PL + scene B | D1 |
| T18 | Layout/data showcase + scene C | docs | `apps/docs/src/showcase/P3DesktopShowcase.*`, `P3DataShowcase.*` | TL/RS/TA/CA/DS/AV/BD/KB/SE + scene C | D2 |
| T19 | Scene A + showcase assembly | docs | `P3Showcase.*`, `P3WorkbenchShowcase.*`, `DesignSystemPage.tsx` | scene A, scene D | fixer |
| T20 | Evidence and regression fixes | docs | `docs/release/xui-2.0-p3/` | all 88 criteria | fixer |
| T21 | Contracts, baselines, generated docs | repo | `tests/contracts/*`, `tests/visual/*`, generated docs | `contracts:check`, `docs:check` | fixer |
| T22 | Final acceptance | repo | command matrix | section 8 | fixer |

## 6. Showcase and documentation

- `/design-system/` and `/en/design-system/` keep `#foundations`, `#controls`, `#compositions`, `#overlays`, and `#workbench`, and add `#navigation`, `#desktop`, `#data`, `#display`.
- Scene A (three-column workbench) lives under `#navigation` / `#workbench`; scene B (compact settings/detail) under `#navigation` / `#desktop`; scene C (data browsing) under `#data`; scene D (state gallery) under `#display`.
- Each component keeps `docs/components/<slug>.md`, `docs/components/en/<slug>.md`, and `docs/components/examples/<slug>/*.tsx`. Existing examples and usage notes are preserved; no new public props are invented for a sample.
- Deterministic copy: Chinese examples use escaped code points where the docs pipeline requires English artifacts to stay CJK-free.
- Showcase CSS is layout/demo-only and lives next to each showcase component. It must not restyle public component internals.

## 7. Test entry points

- Shared recipe lock: `tests/architecture/p3-shared-recipe.test.ts`.
- LocaleProvider / VisuallyHidden compatibility: `tests/components/p3-locale-visually-hidden.test.tsx` (T16).
- Browser specs and owners:
  - `tests/browser/docs-p3-navigation.spec.ts` — D1 (TB/AC/CO/BC/PN/PL).
  - `tests/browser/docs-p3-layout.spec.ts` — D2 (TL/RS).
  - `tests/browser/docs-p3-data.spec.ts` — D2 (TA/CA/DS).
  - `tests/browser/docs-p3-display.spec.ts` — D2 (AV/BD/KB/SE).
  - `tests/browser/docs-p3-workbench.spec.ts` — fixer (scenes A–D, themes/densities, narrow viewports, 200%, axe).
- `playwright.config.ts` routes `docs-p3-*.spec.ts` to the docs project and excludes it from fixture projects. The shared `docsSpecPattern` is the single source of truth for `--project=docs` detection and `testIgnore`/`testMatch`.
- Existing suites remain the regression net: `tests/components/{tabs,disclosure,navigation-support,panel,resizable,table,toolbar,display,locale}.test.tsx`, `tests/browser/{phase-5,phase-6,phase-7,design-system-regressions,docs-showcase,docs-forms,docs-p2-overlays,axe,docs-a11y}.spec.ts`, and `trading-terminal`.
- `docs:check`, `pnpm verify`, `pnpm test:browser`, `pnpm test:visual`, `pnpm docs:visual:evidence`, `pnpm site:check`, `pnpm terminal:test`, `pnpm bench:data-grid:check`, and `pnpm contracts:check` are run at the integration points defined by #80.

## 8. Evidence plan (T20)

- Directory: `docs/release/xui-2.0-p3/` with `capture.mjs`, `before-ce807e4/`, `after-<sha>/`, `README.md`, `manifest.json`, `SHA256SUMS`, `pair-diff.json`, `counts.json`, `contrast-report.json`, and `acceptance.md`.
- Baseline captured: 166 images from the isolated `ce807e4` snapshot (15 components × 2 themes × 3 densities, 15 components × 2 themes × 320/390, bilingual design-system pages, and the existing `#workbench`). `manifest.json` records the source SHA/version, scene, criterion, route, theme, density, viewport, state, language, pixels, bytes, overflow, and SHA-256; `README.md` documents the comparable range because scenes A–D and the P3 showcase sections do not exist at that SHA.
- Final after capture: 264 images with 264 unique keys at the final integration SHA (166 comparable + 98 after-only). The capture script rejects duplicate keys, and `pair-diff.json` records all 166 pairs plus the 98 new scenes; `contrast-report.json` samples 24 text/non-text pairs across both themes.
- T16 evidence: [`T16-COMPATIBILITY.md`](../release/xui-2.0-p3/T16-COMPATIBILITY.md) records the UT-01..03 results and the focused test command.
- Capture settings match P1/P2: Playwright Chromium, DPR 1 (200% recorded separately), `reducedMotion: 'reduce'`, animations disabled, bundled Noto Sans SC, same route/theme/density/language/state.
- Before is the frozen baseline `ce807e4`; after is the integrated P3 SHA. Pair by manifest key, not filename order.
- `acceptance.md` lists all 88 criteria with pass/fail/N-A, observed result, and a screenshot or re-check entry.
- No npm publish, release, deployment permission change, or GitHub issue/PR update is performed by this baseline.

## 9. Known constraints and non-goals

- Single package `@xunserver/xui`; `x-` / `.x-*` / `data-x-*` naming; no new public props, exports, variants, sizes, density names, or behavior defaults.
- Table stays a native semantic table: no virtualization, row selection, sorting, filtering, or editing API. DataGrid remains P4.
- Toolbar keeps roving focus and is not refactored into ButtonGroup; Input/Combobox stay outside its action focus group.
- Tabs keep manual/auto, orientation, wrapFocus, and the no-default-selection behavior. Collapsible keeps controlled open and `keepMounted`; Accordion keeps controlled single/multiple behavior but has no `keepMounted` API at `ce807e4`, so applications own any state that must survive a collapse.
- Resizable keeps its units, min/max, keyboard contract, and no persistence engine. The hit area grows through CSS, not new props.
- No side navigation, router, Dock, window manager, draggable tabs, global shortcuts, command palette, or notification center.
- No npm publish; no release; no deployment permission change; #53 stays open.
- `docs/architecture.md` remains absent; this document and the ADRs are the working reference.
