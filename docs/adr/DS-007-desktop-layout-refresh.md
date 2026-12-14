# DS-007 — Desktop navigation, layout, and data-display refresh (P3)

- **Status:** Accepted for P3
- **Date:** 2026-12-14
- **Issue:** [#80](https://github.com/xunserver/xui/issues/80), umbrella [#53](https://github.com/xunserver/xui/issues/53)
- **Design basis:** [`DESIGN.md`](../design/DESIGN.md), [`TOKENS.md`](../design/TOKENS.md), [`COMPONENTS.md`](../design/COMPONENTS.md), [`MOTION.md`](../design/MOTION.md), [`P3-DESKTOP.md`](../design/P3-DESKTOP.md), and [`DS-005`](./DS-005-xui-2-visual-language.md)
- **Baseline:** `ce807e4d67a9ace69dc80c94ce00943b10340ad7`

## Context

P0 defined the graphite surface language, P1 refreshed actions and forms, and P2 refreshed overlays, menus, and feedback. P3 covers 15 navigation, desktop-layout, and data-display components. They currently combine P0 tokens with older local recipes: raised card-like Tabs, bordered Accordion groups, card-style Panel headers, a bordered Toolbar, short Table rows, and density-derived Avatar sizes.

Two branches will implement P3 in parallel against one `styles.css`. Without a shared, density-scoped layout contract, each branch would invent its own row heights and paddings, and the two ranges would not compose into one desktop surface. T0 therefore lands the shared recipe, divergence record, documentation skeleton, and test entry before component work starts.

## Decisions

- **Density-scoped P3 metrics.** `tokens.css` gains six additive variables: `--x-nav-row-height` (32/36/40px), `--x-chrome-row-height` (36/40/44px), `--x-table-row-height` (28/32/36px), `--x-cell-padding-inline` (8/10/12px), `--x-panel-header-padding-inline` (12/12/16px), and `--x-card-padding` (12/16/20px). They are not theme-scoped and do not change any existing token value.
- **One surface and divider grammar.** Working surfaces use `--x-surface`; raised treatment is reserved for overlays or a deliberately distinct band. Decorative separators use `1px solid var(--x-divider, var(--x-border))`. A divider never carries the only state signal, and adjacent Panels share a single seam.
- **Selection is not focus.** Selection uses a small accent marker plus stronger text weight; hover uses a muted fill; focus uses the shared 2px ring. The three states remain independently visible.
- **Panel body owns its scroll.** `.x-panel-body` gains `overflow: auto; min-height: 0` in CSS, with no inline style, matching the published Body contract while preserving the existing DOM and props.
- **Table stays neutral.** No alignment, selection, sorting, or virtualization API is added. Numeric alignment is an application-level sample concern using tabular numerals.
- **Avatar size is independent of density.** The published `sm/md/lg` sizes become 20/28/36px instead of being derived from control-height tokens. This is an intentional visual change with no prop or type change.
- **Badge keeps its public tones.** The existing union is `neutral/primary/success/warning/danger`. The #80 `info` wording is mapped to `primary`; no new tone value is added.
- **Separator and Pagination stay on existing DOM.** Breadcrumb may restyle its existing separator slot; Pagination keeps its text controls and labels. Neither gains an icon runtime, routing, or new props.
- **Parallel ownership.** D1 owns the navigation/panel CSS anchors, D2 owns layout/data/display anchors, and the fixer owns the shared recipe, page wiring, generated docs, frozen contracts, and visual baselines. Development branches never commit generated docs or frozen snapshots.
- **Test routing is centralized.** `playwright.config.ts` uses one `docsSpecPattern` for docs detection and project filtering, covering `docs-p3-*.spec.ts`. `tests/architecture/p3-shared-recipe.test.ts` locks the metrics and the divergence record.
- **No public API change.** Props, exports, variants, sizes, density names, theme names, keyboard behavior, controlled/uncontrolled behavior, and DataGrid architecture are unchanged. The new variables are additive CSS contracts.

## Consequences

- `frozen-tokens.json` and `frozen-css.json` gain the six variables. No export, prop, or behavior snapshot changes.
- Existing component output is unchanged in T0; visual baselines move only when D1/D2 apply the recipe, and each changed image is reviewed before `frozen-visual.json` is updated.
- P3 browser coverage is added under domain-specific `docs-p3-*.spec.ts` files, with criterion IDs in the test titles and the evidence manifest.
- The bilingual showcase gains `#navigation`, `#desktop`, `#data`, and `#display` sections using only published package CSS.
- Custom themes that provide only the older semantic set continue to work: the new metrics are loaded from `tokens.css` and existing token values are untouched.
- `docs/architecture.md` remains absent and is not recreated; the ADRs, design docs, and architecture tests remain the reference.

## Review follow-ups

- T1–T6/T17 (D1) and T7–T15/T18 (D2) implement against the recipe; the fixer resolves `styles.css` conflicts and regenerates docs and contracts.
- T16 checks LocaleProvider and VisuallyHidden without visual or functional changes.
- T19–T22 assemble scenes A–D, capture same-SHA evidence, review every changed baseline, and run the full command matrix.
- Any additional divergence discovered during implementation is appended to `P3-DESKTOP.md` section 4 and repeated in the P3 PR description.
