# XUI 2.0 P3 acceptance — #80

**Integration SHA:** `f6354026dae672fe7076efc8eabf0792611c64b2`
**Baseline SHA:** `ce807e4d67a9ace69dc80c94ce00943b10340ad7`
**Package:** `@xunserver/xui` `1.0.0-rc.0` · **Branch:** `xunserver/xui-2-p3-desktop`
**Evidence:** [`manifest.json`](./after-f635402/manifest.json), [`pair-diff.json`](./pair-diff.json), [`contrast-report.json`](./contrast-report.json), [`before-ce807e4/`](./before-ce807e4/)

All 88 criteria from #80 are listed. `PASS` means the behavior is covered by the named browser/unit test and, where applicable, the after capture scene. No criterion is marked N/A.

## Environment

- Playwright Chromium `140.0.7339.16`, `@playwright/test` `1.55.0`, Node `v24.21.0`, Linux `6.8.0-151-generic`.
- DPR 1 (200% runs at 720×450 with DPR 2), `reducedMotion: 'reduce'`, animations disabled, bundled Noto Sans SC.
- Both themes: `trading-dark`, `trading-light`; densities: `compact`, `default`, `comfortable`.
- Browser specs: `docs-p3-navigation` (36), `docs-p3-layout` (15), `docs-p3-data` (21), `docs-p3-display` (13), `docs-p3-workbench` (8). Counts include grouped criteria.

## Navigation

| Criterion | Result | Evidence |
| --- | --- | --- |
| TB-01 thin underline, shared header axis | PASS | `docs-p3-navigation` TB-01; `after-f635402/p3-navigation__zh__trading-dark__default__1440x900__section.png`; `tabs-basic` pair |
| TB-02 six states, geometry stable | PASS | TB-02 test; visual `visual-theme/tabs--trading-dark--default--active.png` |
| TB-03 manual/auto, Home/End, wrapFocus | PASS | TB-03 test |
| TB-04 horizontal/vertical, 200px column, no default selection | PASS | TB-04 test; `tabs-vertical` example |
| TB-05 controlled/non-controlled, content association | PASS | TB-05 test; `tabs-controlled` example |
| TB-06 3/6/10 tabs, long zh/en, 320/390/640/960 | PASS | TB-06 test; component narrow crops |
| TB-07 workbench in-place switching | PASS | TB-07 test; `p3-scene-a-tabs__zh__trading-dark__default__1440x900__filtered.png` |
| AC-01 navigation row, hairline group, 13px medium | PASS | `docs-p3-navigation` AC-01; `accordion-basic` pair |
| AC-02 closed/open/hover/focus/disabled, aria-expanded | PASS | AC-02 test; `accordion--trading-dark--compact--open.png` |
| AC-03 single/allowCollapse/multiple | PASS | AC-03 test; `accordion-multiple` example |
| AC-04 keyboard moves headers and enters content | PASS | AC-04 test |
| AC-05 Field/Switch/Textarea and keepMounted | PASS | AC-05 test; `accordion-settings` example |
| AC-06 320px long content, 10 groups, reduced motion | PASS | AC-06 test; `accordion-dense` example |
| CO-01 closed by default, full-row trigger, no group card | PASS | `docs-p3-navigation` CO-01; `collapsible-basic` pair |
| CO-02 aria/hover/focus/indicator | PASS | CO-02 test |
| CO-03 controlled open and keepMounted input | PASS | CO-03 test; `collapsible-keep-mounted` example |
| CO-04 independent regions, narrow containers | PASS | CO-04 test; `collapsible-independent` example |
| CO-05 scene B advanced settings, no overlay | PASS | CO-05 test; `p3-scene-b__zh__trading-dark__default__1440x900__expanded.png` |
| BC-01 path semantics, arrow separators, current weight | PASS | `docs-p3-navigation` BC-01; `breadcrumb-basic` pair |
| BC-02 hover stable, separators hidden from focus | PASS | BC-02 test; `docs-p3-workbench` link-ink test |
| BC-03 1/3/6 levels, long IDs, narrow containers | PASS | BC-03 test; `breadcrumb-long-path` example |
| BC-04 breadcrumb beside page chrome | PASS | BC-04/05 test; scene B capture |
| BC-05 native links and tab order | PASS | BC-04/05 test |
| PN-01 28px neutral current marker | PASS | `docs-p3-navigation` PN-01; `pagination-basic` pair |
| PN-02 boundaries and sibling counts | PASS | PN-02 test; `pagination-boundaries` example |
| PN-03 hover/focus/disabled/ellipsis | PASS | PN-03 test |
| PN-04 Enter/Space, one change notification | PASS | PN-04 test |
| PN-05 320/390 and long ranges | PASS | PN-05 test |
| PN-06 53 records, stable header | PASS | PN-06 test; `p3-scene-a-pagination__zh__trading-dark__default__1440x900__page-2.png` |

## Desktop layout

| Criterion | Result | Evidence |
| --- | --- | --- |
| PL-01 shared surface and left axis | PASS | `docs-p3-navigation` PL-01; `panel-basic` pair |
| PL-02 header variants and actions | PASS | PL-02 test; `panel-no-header` / `panel-header-actions` examples |
| PL-03 body-only scroll, header visible | PASS | PL-03 test; `panel-scrolling` example |
| PL-04 adjacent Panels share one seam | PASS | PL-04 test; scene A capture |
| PL-05 240px, 480px, full width, 200%, overlays | PASS | PL-05 test; `panel` narrow crops |
| PL-06 composes P1/P2 without size jumps | PASS | PL-06 test; scene B capture |
| TL-01 chrome row, 28px actions, group separators | PASS | `docs-p3-layout` TL-01/02; `toolbar-basic` pair |
| TL-02 item/link/separator states | PASS | TL-01/02 test |
| TL-03 one roving tab stop, arrow/Home/End | PASS | TL-03 test |
| TL-04 vertical orientation | PASS | TL-04 test; `toolbar-vertical` example |
| TL-05 separate from ButtonGroup and inputs | PASS | TL-05 test |
| TL-06 280/480/960, long labels, no page overflow | PASS | TL-06 test; narrow crops |
| TL-07 sits in Panel header/above table | PASS | TL-07 test; scene A capture |
| RS-01 30/70, 1px line, ≥8px hit area | PASS | `docs-p3-layout` RS-01; `resizable-basic` pair |
| RS-02 vertical/disabled states | PASS | RS-02 test; `resizable-vertical` example |
| RS-03 drag follows pointer, min/max | PASS | RS-03 test; `p3-scene-a-resize__zh__trading-dark__default__1440x900__resized.png` |
| RS-04 keyboard and aria values | PASS | RS-04 test |
| RS-05 units, one commit per drag | PASS | RS-05 test |
| RS-06 three columns + nested panes | PASS | RS-06 test; scene A resize capture |
| RS-07 narrow/200%, no page overflow | PASS | RS-07 test; `p3-scene-a-narrow__*` and `p3-scene-a-zoom__*` captures |
| RS-08 pane content, overlays, reduced motion | PASS | RS-08 test |

## Data and display

| Criterion | Result | Evidence |
| --- | --- | --- |
| TA-01 8 columns, 12px header, 13px body, hairline rows | PASS | `docs-p3-data` TA-01; `table-basic` pair |
| TA-02 alignment, tabular numerals, Badge baseline | PASS | TA-02 test |
| TA-03 hover/focus/signs/missing values | PASS | TA-03 test |
| TA-04 native semantics, caption, footer | PASS | TA-04 test |
| TA-05 long values and missing data | PASS | TA-05 test; `table-wide` example |
| TA-06 narrow local scroll, actions reachable | PASS | TA-06 test; narrow crops |
| TA-07 53 records, pagination, four states | PASS | TA-07 test; `p3-scene-c-{ready,loading,empty,error}__*.png` |
| TA-08 native table, not DataGrid | PASS | TA-08 test |
| CA-01 statistics card hierarchy | PASS | `docs-p3-data` CA-01; `card-basic` pair |
| CA-02 optional parts without ghost spacing | PASS | CA-02 test; `card-stats` example |
| CA-03 sibling cards align | PASS | CA-03 test |
| CA-04 static, not nested | PASS | CA-04 test; scene A/B captures |
| CA-05 narrow card content | PASS | CA-05 test |
| DS-01 8 pairs, term/value hierarchy | PASS | `docs-p3-data` DS-01; `description-list-basic` pair |
| DS-02 wide two columns, narrow stack | PASS | DS-02 test; `description-list-detail` example |
| DS-03 long labels, IDs, empty values | PASS | DS-03 test |
| DS-04 240/320/480 without page overflow | PASS | DS-04 test |
| DS-05 no meaningless tab stops | PASS | DS-05 test |
| AV-01 3 sizes × 2 shapes × three sources | PASS | `docs-p3-display` AV-01; `avatar-basic` pair; matrix example |
| AV-02 fallback initials and contrast | PASS | AV-02 test |
| AV-03 error source stability | PASS | AV-03 test |
| AV-04 composition and non-interactive | PASS | AV-04 test |
| AV-05 fixed sizes across densities | PASS | AV-05 test; density matrix captures |
| BD-01 five tones, one small low-saturation size | PASS | `docs-p3-display` BD-01; `badge-basic` pair; `contrast-report.json` |
| BD-02 counts and long text height | PASS | BD-02 test; `badge-long` example |
| BD-03 composition without interaction | PASS | BD-03 test; scene A/C captures |
| BD-04 both-theme painted contrast | PASS | BD-04 test; `contrast-report.json` badge rows ≥12.43:1 |
| KB-01 mono keys at 20px | PASS | `docs-p3-display` KB-01; `kbd-basic` pair |
| KB-02 platform labels and long keys | PASS | KB-02 test; `kbd-platforms` example |
| KB-03 consistent in menus/details | PASS | KB-03 test; scene A/B captures |
| KB-04 no focus or key listeners | PASS | KB-04 test |
| SE-01 horizontal/vertical 1px lines | PASS | `docs-p3-display` SE-01; `separator-basic` pair |
| SE-02 vertical rule inside toolbar | PASS | SE-02 test; `separator-toolbar` example |
| SE-03 decorative vs semantic | PASS | SE-03 test |
| SE-04 no duplicate seams, theme/density stable | PASS | SE-04 test; scene A/B captures |

## Locale and hidden content

| Criterion | Result | Evidence |
| --- | --- | --- |
| UT-01 default en, zh-CN/de-DE, nested, no document mutation, Calendar | PASS | `tests/components/p3-locale-visually-hidden.test.tsx`; T16 report |
| UT-02 accessible name, no layout, internal focus order | PASS | T16 test; `.x-visually-hidden` CSS contract |
| UT-03 no visual/functional change, differences recorded | PASS | T16 report; no `.x-locale` rule; public exports unchanged |

## Notes

- **Badge tone divergence:** #80 names `info`; the published union remains `neutral/primary/success/warning/danger`. `primary` is used for the informational sample (P3-D1 in [P3-DESKTOP.md](../../design/P3-DESKTOP.md)).
- **Avatar size divergence:** `sm/md/lg` are fixed at 20/28/36px instead of density-derived (P3-D2).
- **Panel body divergence:** `.x-panel-body` owns `overflow: auto; min-height: 0` in CSS, with no inline style (P3-D3).
- **Table alignment divergence:** numeric alignment is application-level; Table gains no alignment API (P3-D4).
- **Axe:** the assembled P3 sections pass axe with only `landmark-unique` disabled, because the gallery intentionally repeats Breadcrumb/Pagination/Accordion examples with their default labels.
