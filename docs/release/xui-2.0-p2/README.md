# XUI 2.0 P2 — overlays, menus, and feedback evidence (#79)

**Issue:** [#79](https://github.com/xunserver/xui/issues/79) · **Umbrella:** [#53](https://github.com/xunserver/xui/issues/53)
**Review fixes:** [#112](https://github.com/xunserver/xui/issues/112)–[#123](https://github.com/xunserver/xui/issues/123)
**Design basis:** [#77](https://github.com/xunserver/xui/issues/77), [#78](https://github.com/xunserver/xui/issues/78), [`docs/design/P2-OVERLAYS.md`](../../design/P2-OVERLAYS.md), [`DS-006`](../../adr/DS-006-overlay-feedback-refresh.md).

| State | SHA | Directory |
| --- | --- | --- |
| Before (origin/main with #109) | `5c4f74b466841b49d1e0529ee290f84dea152f76` | [`before-5c4f74b/`](./before-5c4f74b/) |
| After (review-fix capture) | `46247718c33d3e3bca3b58213ece9b915cc763de` | [`after-4624771/`](./after-4624771/) |

Both sets use the same capture script, browser, viewport, theme, density, locale, fonts, and reduced-motion setting. Each directory has `manifest.json` and `SHA256SUMS` with route, scene, theme, density, viewport, state, language, pixels, bytes, and SHA-256. Counts are recomputed from those manifests and `pair-diff.json` by [`summarize.mjs`](./summarize.mjs); the machine output is [`counts.json`](./counts.json). `pair-diff.mjs` recomputes the pairs and extras from the two manifests, decoding PNG pixels and counting a pixel as changed when any channel differs by more than 8/255 (rerun rasterizer noise stays at ratio 0, while layout and color changes are flagged).

`after-4624771/` was captured from commit `46247718c33d3e3bca3b58213ece9b915cc763de`. The evidence commit that adds this directory and README follows it; product rendering source is identical between the two, while the later commit only adds tests and release evidence.

- **304** after images: **76** same-scene pairs plus **228** after-only review scenes.
- **76** pairs: 26 component examples, 14 desktop open states, 24 narrow states, 12 design-system pages.
- Browser: Playwright Chromium `140.0.7339.16`; DPR 1 unless noted; `reducedMotion: reduce`; animations disabled; bundled Noto Sans SC.

## What changed

- **Menu grammar.** Dropdown Menu and Context Menu use `md` density rows (28/32/36px), 4px container padding (6px comfortable), 8/12px item inline padding, one 16px leading icon/check column, `.x-menu-shortcut`, and a restrained `data-tone="danger"` item. Checked state survives focus movement; disabled items never paint the highlight. Root and submenu text axes align across icon, plain, checkbox, radio, and both leading-icon and plain SubTriggers. Menu and submenu height is capped by the Radix available height (mapped as `--x-menu-available-height`, including `ContextMenu.SubContent`) with `box-sizing: border-box`, so the outer box stays inside all four viewport edges and scrolls internally even without a consumer box-sizing reset.
- **Modal families.** Dialog, Alert Dialog, and Drawer share the raised surface, 20/24px content padding, divider hairlines, and header close alignment. Alert Dialog backdrop presses no longer move focus to `body`. Text close buttons size to their label instead of overflowing; icon closes keep the 28/32/36px target.
- **Density scoping.** Overlay spacing is density-scoped (`--x-overlay-padding`, `--x-menu-*`, `--x-popover-padding`, `--x-alert-padding`, `--x-toast-padding`), so an inner compact/default/comfortable scope controls both direct rendering and portals without leaking the outer scope.
- **Triggers and feedback.** Plain trigger styling excludes `.x-button` and `.x-icon-button`; Alert and Toast keep neutral borders/surfaces with a 3px tone accent; Progress uses a 6px `--x-muted` track; Toast wraps unbroken IDs inside its content column.
- **Showcase and examples.** `/design-system/#overlays` and `/en/design-system/#overlays` contain Menus, Overlays, Inline feedback, Notifications, the Integrated workspace, and static nested-density probes. The new examples localize visible text and accessible names, restore EmptyState records, add Dialog Combobox, Drawer DatePicker/error, Progress indeterminate→determinate→complete, and correct the corner Popover copy.

No public prop, export, variant, density token, theme name, queue rule, auto-close rule, portal, focus, or keyboard contract changed.

## Same-scene pairs (76)

Every before image has an after counterpart with the same name after the prefix. Twenty of the 26 component-example crops are pixel-identical (ratio 0.000). The six non-zero examples are Alert, Empty State, and Progress in both themes: their closed-state cargo repaints because the P2 surface, padding, track, and fill changed. Open, state, and narrow scenes carry the intentional changes. The exact per-pair numbers come from `pair-diff.json` and `counts.json`.

| Group | Count | What it proves |
| --- | --- | --- |
| 13 component example crops | 26 | Each published component renders from package CSS in both themes |
| Open overlays | 14 | Dialog, Alert Dialog, Drawer, Dropdown Menu, Context Menu, Popover, Tooltip at 1440×900 |
| Narrow overlays | 24 | 320/390 in both themes; menu, tooltip, dialog, alert dialog, drawer |
| Design-system pages | 12 | zh/en × 2 themes × 3 densities; full page composition |

Representative pairs:

| Scene | Before | After |
| --- | --- | --- |
| Alert · dark | `before-5c4f74b/before-5c4f74b__alert-example__zh__trading-dark__default__1440x900__state.png` | `after-4624771/after-4624771__alert-example__zh__trading-dark__default__1440x900__state.png` |
| Alert Dialog open · dark | `before-5c4f74b/before-5c4f74b__alert-dialog-open__zh__trading-dark__default__1440x900__open.png` | `after-4624771/after-4624771__alert-dialog-open__zh__trading-dark__default__1440x900__open.png` |
| Context Menu narrow · dark | `before-5c4f74b/before-5c4f74b__context-menu-narrow__zh__trading-dark__default__390x844__open.png` | `after-4624771/after-4624771__context-menu-narrow__zh__trading-dark__default__390x844__open.png` |
| Dropdown Menu open · dark | `before-5c4f74b/before-5c4f74b__dropdown-menu-open__zh__trading-dark__default__1440x900__open.png` | `after-4624771/after-4624771__dropdown-menu-open__zh__trading-dark__default__1440x900__open.png` |
| Drawer open · dark | `before-5c4f74b/before-5c4f74b__drawer-open__zh__trading-dark__default__1440x900__open.png` | `after-4624771/after-4624771__drawer-open__zh__trading-dark__default__1440x900__open.png` |
| Empty State · dark | `before-5c4f74b/before-5c4f74b__empty-state-example__zh__trading-dark__default__1440x900__state.png` | `after-4624771/after-4624771__empty-state-example__zh__trading-dark__default__1440x900__state.png` |
| Progress · dark | `before-5c4f74b/before-5c4f74b__progress-example__zh__trading-dark__default__1440x900__state.png` | `after-4624771/after-4624771__progress-example__zh__trading-dark__default__1440x900__state.png` |
| Toast · dark | `before-5c4f74b/before-5c4f74b__toast-example__zh__trading-dark__default__1440x900__state.png` | `after-4624771/after-4624771__toast-example__zh__trading-dark__default__1440x900__state.png` |
| Tooltip narrow · dark | `before-5c4f74b/before-5c4f74b__tooltip-narrow__zh__trading-dark__default__390x844__open.png` | `after-4624771/after-4624771__tooltip-narrow__zh__trading-dark__default__390x844__open.png` |
| Design system · dark default | `before-5c4f74b/before-5c4f74b__design-system__zh__trading-dark__default__1280x800__full.png` | `after-4624771/after-4624771__design-system__zh__trading-dark__default__1280x800__full.png` |

## After-only scenes (228)

| Scene group | Count | What it proves |
| --- | --- | --- |
| `p2-density-*-example` | 78 | 13 components × 2 themes × 3 densities at 1440×900 |
| `p2-narrow-*-example` | 52 | 13 components × 2 themes × 320/390 |
| `p2-showcase` | 16 | zh/en × 2 themes × 3 densities plus 4 narrow sections |
| `p2-menu-open` | 4 | Groups, checks, radios, shortcut, submenu, disabled, danger |
| `p2-dialog-open` | 4 | Header close alignment, long copy, nested Select/Combobox/Popover/Tooltip |
| `p2-alert-dialog-open` | 4 | Destructive action, neutral cancel, divider footer |
| `p2-drawer-open` | 4 | Raised panel, body scroll, DatePicker/error-ready form |
| `p2-popover-open` | 4 | Quick filter width, check rows, actions |
| `p2-toast-queue` | 4 | FIFO limit 2, neutral surface, small accent |
| `p2-context-submenu` | 4 | Long submenu inside 320/390 |
| `p2-toast-unbroken` | 4 | Unbroken ID inside the content column at 320/390 |
| `p2-zoom-200` | 6 | 720×450 CSS viewport at DPR 2 (**equivalent viewport**, not native browser zoom), dialog/menu/toast open |
| `p2-touch` | 6 | Touch-tap Popover, Dialog, Toast at 390×844 |
| `p2-workbench` / `p2-integrated-workspace` | 4 | Full workbench and integrated workspace sections in both themes |
| `p2-workspace-sync` / `p2-workspace-empty` | 8 | Sync success and delete-to-empty states |
| `p2-showcase-after-flow` | 4 | Full section after the workspace flow |
| `p2-review-*` | 22 | #112–#122 follow-ups: launcher vs workspace delete focus, clipboard success/denied, long header close labels, localized Tooltip edge, indeterminate Progress label, Dialog-nested Tooltip, and the 320×844 right-edge submenu open/End states |

The review scenes carry extra manifest fields: `focus`, `expectation`, `clipboard`, `titleClientWidth`, `titleRight`, `closeLeft`, `tooltipText`, `progressAriaLabel`, `progressState`, `submenu`, and `textVisible` (per-glyph `total` / `visible` for the first and last submenu rows). They are captured by `capture.mjs --mode review` and included in the normal after run.

## Native browser 200% (capture commit 4624771)

[`native-zoom-4624771/`](./native-zoom-4624771/) contains 32 openable PNGs and a manifest produced by [`native-capture.mjs`](./native-capture.mjs): real Chromium browser page zoom set with `chrome.tabs.setZoom(2)` (`getZoom()` returned 2), `devicePixelRatio` 2, a 720×450 CSS viewport, and 1440×900 PNG pixels. It covers zh/en × both themes × eight states: long Dialog, Dropdown Menu anatomy, a 30-item long menu below the trigger, the same menu scrolled to its last 80-character unbroken item, the above-trigger long menu, its right-edge submenu, that submenu after `End`, and the Toast FIFO queue. The long menu carries a Chinese long label, a shortcut, and a SubTrigger. The above-trigger long menu sits at x=424–712, so its submenu collides with the right edge and flips left to x=269–429; the manifest records `parentFocus` (`p2-menu-long-top-sub-trigger`) and `triggerFocus` (`p2-menu-long-top-trigger`) after the stepwise Escape. Each menu scene records `rect`, `clientHeight`, `scrollHeight`, `scrollTop`, item count, first/last item bounds, available height, viewport, DPR, and focus; the submenu scenes also record `textVisible` per-glyph totals and hits. The capture asserts every panel edge stays inside `0…720 × 0…450` and that the 30-item panels scroll internally; the long menu's last row is inside the panel after scrolling. Each SHA-256 is in [`manifest.json`](./native-zoom-4624771/manifest.json) and [`SHA256SUMS`](./native-zoom-4624771/SHA256SUMS).

This is **native** browser zoom. It is deliberately separate from the `p2-zoom-200` scenes in `after-4624771/`, which are **equivalent-viewport** captures (720×450 CSS at DPR 2 with a fixed device-metrics viewport) produced by `capture.mjs`. The earlier [`native-zoom-0600381/`](./native-zoom-0600381/) set from the independent review is retained for provenance, but its menu scene predates the available-height fix and is superseded by the 4624771 set. The intermediate `after-0ce6c4e/`, `native-zoom-0ce6c4e/`, `after-2a9bec2/`, `native-zoom-2a9bec2/`, `after-5b43383/`, and `native-zoom-5b43383/` sets are also retained for review provenance; the 5b43383 capture predates the adapter move and renders identically.

```bash
pnpm docs:build
pnpm --filter @xunserver/xui-docs exec vite preview --host 127.0.0.1 --port 43210 --strictPort
node docs/release/xui-2.0-p2/native-capture.mjs \
  --base http://127.0.0.1:43210 \
  --out docs/release/xui-2.0-p2/native-zoom-4624771 \
  --prefix 4624771 --sha 46247718c33d3e3bca3b58213ece9b915cc763de
```

The host needs a Chromium channel that can load extensions and its browser dependencies (`pnpm exec playwright install-deps chromium`). `native-capture.mjs` creates its own temporary Manifest V3 extension and removes it afterwards.

The before design-system full-page image contains the pre-P2 P0 workbench; the after set adds the same `#workbench` section and the new integrated workspace. A true before/after of the new integrated flow is not possible because that composition did not exist at `5c4f74b`; the shared P0 workbench is the same-scene reference.

## Packed-consumer lifecycle evidence (2f9f78d)

[`lifecycle-2f9f78d/`](./lifecycle-2f9f78d/) contains 16 PNGs and `independent-trajectory.json` from the packed tarball consumer, captured by [`lifecycle-capture.mjs`](./lifecycle-capture.mjs) and [`resize-timing-probe.mjs`](./resize-timing-probe.mjs). The consumer loads only the published CSS with no Tailwind or global reset. The independent probe entry is committed under [`independent-probe/`](./independent-probe/); the timing script bundles it against `artifacts/release/consumer` and serves it on an ephemeral loopback port, so no host-specific probe files are needed.

| Scene | Files | What it proves |
| --- | --- | --- |
| Same-value wide | 2 | A consumer `maxWidth: 160px` equal to the fallback survives exit: `maxWidth=160px`, `minWidth=""`, `transform=translateY(2px)` on both menu families |
| Valid side width | 4 | With 120px side paddings the 80px box sits at x=120–200; with 100px paddings the 120px box sits at x=100–220 |
| Resize while open | 6 | Single-menu StrictMode probe at the independent 35%/46% position: 360→320→360 keeps the menu open at x=120–240/120px, x=120–200/80px, x=120–240/120px for both families, with no repeated animation frames after settling |
| Frame timing | 2 JSON runs | [`resize-timing-probe.mjs`](./resize-timing-probe.mjs) samples every animation frame across 360→320→360→320→360. The archived run records 55/55 frames per family; reruns vary with wall-clock sampling (for example 54–56), but every run records 0 outside the side paddings and 0 clipped |
| Context Home | 4 | 320/390 × both themes: Home after the resize/clear cycle focuses the first item, `scrollTop=0`, first-row glyphs 4/4 visible and hit-testable |

Representative images:

- [Dropdown · same-value wide](./lifecycle-2f9f78d/2f9f78d__packed-lifecycle__dropdown__same-value-wide__320x400-to-900x450.png)
- [Context · 80px at x=120](./lifecycle-2f9f78d/2f9f78d__packed-lifecycle__context__valid-80px__320x400.png)
- [Context · Home 320 dark](./lifecycle-2f9f78d/2f9f78d__packed-lifecycle__context__home-320__trading-dark.png)
- [Context · 360→320 resize to 80px](./lifecycle-2f9f78d/2f9f78d__packed-lifecycle__context__resize-narrow-80px__320x400.png)

Each file's SHA-256 is in [`manifest.json`](./lifecycle-2f9f78d/manifest.json) and [`SHA256SUMS`](./lifecycle-2f9f78d/SHA256SUMS); the per-frame probe result is [`independent-trajectory.json`](./lifecycle-2f9f78d/independent-trajectory.json). Reproduce:

```bash
pnpm verify:release
pnpm --dir artifacts/release/consumer exec vite preview \
  --host 127.0.0.1 --port 4191 --strictPort
node docs/release/xui-2.0-p2/lifecycle-capture.mjs \
  --base http://127.0.0.1:4191 \
  --out docs/release/xui-2.0-p2/lifecycle-2f9f78d \
  --prefix 2f9f78d --sha 2f9f78d7c4367c35c5ef2737ac7e3547f87da6f8

# Builds/serves independent-probe/ from the packed consumer, then samples both kinds.
node docs/release/xui-2.0-p2/resize-timing-probe.mjs \
  --out docs/release/xui-2.0-p2/lifecycle-2f9f78d/independent-trajectory.json \
  --sha 2f9f78d7c4367c35c5ef2737ac7e3547f87da6f8
```

## Visual-baseline review (69 files)

`pnpm test:visual` compared 382 committed baselines. **57** changed in the P2 implementation and were reviewed by category before `frozen-visual.json` was updated. The review-fix commits were re-run against the same baselines and introduced **no new visual drift**. The menu `border-box` fix then changed **12** further open-menu baselines (Dropdown/Context in no-tailwind, company-theme, next-rsc, and visual-theme). They were reviewed: the outer width shrinks by the container padding and border (170→160 compact/default, 174→160 comfortable) while text, colors, and row heights stay unchanged; the updated baselines are committed.

| Category | Files | Size / diff | Explanation |
| --- | --- | --- | --- |
| `alert--*` | 8 | 1280×88→96, full repaint | Padding moved from 8/12 to 12; border is neutral with a 3px tone accent |
| `alert-dialog--*--open` | 6 | 450×162→182 / 170→210 / 166→186 | 16→20px padding and divider footer; composed danger Button keeps its variant |
| `context-menu--*--open` | 6 | +12px height (3 rows) / +4px width comfortable | Menu rows 24→28 compact; comfortable container padding 4→6 |
| `drawer--*--open` | 6 | 385→449 wide | 24rem→28rem; raised surface replaces the tinted header band |
| `dropdown-menu--*--open` | 6 | +24px height (6 rows) / +4px width comfortable | Menu rows 24→28 compact; stable leading column and container padding |
| `context-menu` / `dropdown-menu` open (border-box) | 12 | Width 170→160 compact/default, 174→160 comfortable; height unchanged | Outer box now includes container padding and border; content and colors identical |
| `empty-state--*` | 7 | 1280×145→129, full repaint | Block padding 32→24; icon 36→32 |
| `progress--*` | 8 | Same box; fill/track repaint | 8→6px track; `--x-surface-sunken`→`--x-muted`; foreground-mixed fill |
| `toast--*` | 4 | 352×55→63 | 8→12px padding; neutral border with a 3px tone accent |
| `tooltip--*` | 6 | 146×33→138×29 | Padding 8×12→6×8; same 12px text |

No other size change occurred in Dialog, Popover, Skeleton, Spinner, or non-open menu baselines.

## Rendered contrast

[`contrast-report.json`](./contrast-report.json) is generated by [`contrast-report.mjs`](./contrast-report.mjs) from the rendered CSS and progress pixels.

| Theme | All pairs | Minimum normal text | Minimum non-text |
| --- | --- | --- | --- |
| trading-dark | Pass | 6.70:1 | 3.30:1 |
| trading-light | Pass | 5.81:1 | 3.51:1 |

Progress fill vs track: dark 4.12:1 start / 3.47:1 middle; light 4.69:1 / 4.13:1. Alert, Dialog, Menu, Toast title text and boundaries, and the focus ring on `--x-surface` all pass their thresholds in both themes.

## B01–B13 acceptance record

All rows passed in both official themes; `N/A` items are noted.

| ID | Component | Result | Evidence / test |
| --- | --- | --- | --- |
| B01 | Alert Dialog | **Pass** | Basic/destructive/long examples; open/narrow pairs; `AlertDialog keeps focus inside when the backdrop is pressed`; `showcase overlay delete returns focus to its own launcher`; danger action color in visual review |
| B02 | Dialog | **Pass** | Form/scroll examples; open/narrow pairs; `Dialog nests Combobox, Drawer opens DatePicker and errors`; `Dialog form Help tooltip opens across themes, densities, and narrow widths`; `text close buttons fit...`; `a long header close label...`; existing focus-trap/restore tests |
| B03 | Drawer | **Pass** | Four-side example in both themes; open/narrow pairs; `drawer sides attach ... 390`; `Dialog nests Combobox, Drawer opens DatePicker and errors` asserts the Drawer Combobox listbox open/Escape plus DatePicker/error in both themes; long header-close label test; Drawer opened in the 200% equivalent test |
| B04 | Dropdown Menu | **Pass** | `states` + `alignment` examples; density/axis tests; submenu and disabled/focus tests; 30-item DM-05 long menu with a Chinese long label, shortcut, 80-character unbroken row, right-edge submenu, and parent refocus in both themes; 320/390 readable side fallback with Range/hit glyph assertions; tarball consumer boundary tests; native 200% captures |
| B05 | Context Menu | **Pass** | `selection`, `long-label`, `alignment`; narrow submenu capture; #70 re-verified |
| B06 | Popover | **Pass** | `filter`, corner grid, nested density probes; open pair; non-modal focus test; copy matches arrowless panel |
| B07 | Tooltip | **Pass** | `edge` example in both languages; arrow containment test at both edges; `Tooltip edge opens localized copy behind both trigger names`; #71 re-verified |
| B08 | Alert | **Pass** | Five tones with icons; long-copy example; neutral-border/accent test; rendered contrast report |
| B09 | Empty State | **Pass** | No-data, search (functional clear/restore), no-permission; workspace empty; height delta ≤1px |
| B10 | Progress | **Pass** | 0/1/5/25/60/99/100/3-of-12/indeterminate; mode switch test in both themes asserts `不确定进度` instead of a stale percent; painted contrast report; #68 re-verified |
| B11 | Skeleton | **Pass** | Shapes/list/card; height test; reduced-motion static shimmer test |
| B12 | Spinner | **Pass** | sm/md/lg + inline/panel/button; reduced-motion static ring; workspace sync |
| B13 | Toast | **Pass** | Four tones, queue/FIFO, unbroken/default+custom container, focus retention, reduced motion; clipboard success/denied feedback is delivered through the queue |

### Review follow-ups

- **#68:** painted progress fill vs track measured 3.47–4.69:1 across both themes at low, middle, and full values.
- **#70:** Context Menu root and submenu fit inside 320 and 390; the submenu has its own after-only capture.
- **#71:** Tooltip fits both edges; the engine arrow stays inside the trigger range at 320 and 390.
- **#106:** An open menu follows a live root theme switch; the P2 test asserts the computed background changes.
- **#109:** The Combobox narrow-popover and focus-ring tests remain green in `docs-forms.spec.ts`.
- **#112:** Menu height follows the Radix available height in both families (`ContextMenu.SubContent` now maps it as well) and `box-sizing: border-box` keeps the published outer box inside `max-height` without a consumer reset. At the reported native-200% anchor (720×450 CSS, DPR 2) the menu stays at `top 8 / bottom 207.2`; without a reset the Dropdown root is 199px high (was 209px), and the 30-item Context submenu with `viewportPadding={{top:100,bottom:100}}` is `y=100–350` (was 100–415). `long menus stay inside the 200% viewport and scroll to every item` adds a Chinese long label, shortcut, right-edge submenu, `End`, and parent refocus. The no-Tailwind tarball consumer page [`fixtures/release-consumer/menu.html`](../../../fixtures/release-consumer/menu.html) asserts both families' root/submenu bounds at 720×450 and 320×400, internal scroll, `End` reachability, and stepwise Escape focus; `pnpm verify:release` passes 12 tests. 304 after images were recaptured at `4624771` (76 pairs + 228 after-only, including 22 review scenes); `counts.json` and `pair-diff.json` were regenerated; native 200% evidence is 32 PNGs in `native-zoom-4624771/`; the packed lifecycle scenes are 16 PNGs in `lifecycle-2f9f78d/`. The 320×844 right-edge submenu now keeps a 160px readable width and shifts to x=8–168 when the side space is below 96px; `narrow right-edge submenus stay readable for mouse and keyboard` and the packed-consumer tests assert the first/last glyphs with Range bounds plus hit testing at 320/390. The lifecycle follow-up keeps the menu open while the consumer updates or removes inline width/transform and while the viewport resizes, restoring the newest consumer style on exit, including a consumer value equal to the fallback. When the fallback recomputes its width it restores the consumer base transform before measuring and applies the corrected shift in the same animation frame, so neither the old temporary shift nor the freshly sized unshifted box becomes a painted frame. A follow-up also positions an 80px valid box at its side padding without scheduling animation frames forever, recomputes the fallback width when the target shrinks while the menu stays open, and scrolls a resized Context submenu Home target into view. A final follow-up commit adds those regressions; the captured rendering is unchanged. The D table below records actual theme coverage or N/A, including DM-05 and the Drawer Combobox citation.
- **#113:** The 14 new examples, including Tooltip `edge`, follow `useLocale()`. The localization test covers 18 example entrances (17 body markers plus the new Tooltip edge entry) and the separate Skeleton aria-label; the open Tooltip body and trigger names are asserted in both languages, and the English #71 reproduction copy is unchanged.
- **#114:** Copy ID reports the actual clipboard result. The success path writes and reads back `4812`; a denied `writeText` shows `Copy failed` and leaves the sentinel unchanged. Reset, sync, rename, delete, and right-click flows stay green.
- **#116:** The indeterminate Progress switch uses the bilingual `不确定进度` / `Indeterminate progress` label instead of the previous percent; the Dialog form Help tooltip is opened across both themes, three densities, and 320/390.
- **#117/#122:** Backdrop presses keep AlertDialog focus on the modal control. The overlay section's own `Confirm deletion` launcher regains focus on Escape, while the workspace right-click/toolbar entry still restores the live row (both asserted).
- **#118:** Static nested compact/comfortable probes verify direct rendering and portal spacing from the nearest density scope.
- **#119:** Text close buttons stay inside their 320/390 box and clear of the title in both themes and all densities. The title column now keeps `min-content` plus a `fit-content(45%)` close column; a 320 comfortable long Chinese label leaves a non-zero title column (123–141px) and the title/description text bounds stay left of the close column.
- **#120:** Root and submenu text axes differ by ≤1px across icon/plain/checked/unchecked/SubTrigger items in both themes and all densities.
- **#121:** ≥100-character unbroken Toast text stays inside the content column in default and custom containers at 320/390.
- **#123:** Functional EmptyState search and arrowless Popover copy are covered by the follow-up spec.
- **#115:** Dialog/Drawer/Progress acceptance samples (Combobox, DatePicker/error, mode switch) remain covered by `Dialog nests Combobox, Drawer opens DatePicker and errors, Progress switches modes`.

## D per-state coverage

Each row lists the applicable state from [`docs/design/P2-OVERLAYS.md`](../../design/P2-OVERLAYS.md), the executable assertion, and the capture that shows it. The density/narrow captures cover both themes; the menu, header-close, and Tooltip tests loop both themes and all three densities where noted. The long-menu tests run at 720×450 CSS with DPR 2 and at 320/390 in both themes and languages. `N/A` states give the reason.

| ID | Applicable state | Assertion / capture | Themes × densities | N/A or limit |
| --- | --- | --- | --- | --- |
| B01 | basic, destructive, long title/body | `basic` / `destructive` / `long` examples; `alert-dialog-open` pair | both × default (examples); density captures | — |
| B01 | 320/390 narrow | `AlertDialog keeps focus inside when the backdrop is pressed`; narrow pair | both × default | — |
| B01 | keyboard initial focus, Shift+Tab/Tab | same backdrop test | both × default | — |
| B01 | backdrop press ignored | same test; no Action callback | both × default | — |
| B01 | Escape focus restore | `showcase overlay delete returns focus to its own launcher`; workspace Save/Cancel/delete test | both themes | — |
| B01 | 200% | `touch taps and the 200% zoom equivalent...` opens AlertDialog | light × default | Native 200% capture opens Dialog, not AlertDialog; equivalent viewport covers AlertDialog |
| B01 | reduced motion | Shared modal adapter; `entry and loading animations stop when reduced motion is requested` covers Dialog/Drawer/Popover/Toast | both themes | No AlertDialog-specific reduced-motion assertion; it uses the same adapter path |
| B02 | basic, controlled, long scroll, form | `basic` / `controlled` / `scroll` / `form` examples; `dialog opens from the keyboard...` | both × default (examples) | — |
| B02 | nested Select, Combobox, Popover, Tooltip | `Dialog nests Combobox, Drawer opens DatePicker and errors`; `Dialog form Help tooltip opens...` | both × all three densities for the Tooltip test | — |
| B02 | header long text close | `text close buttons fit...`; `a long header close label...`; review long-close scenes | both × all three densities | Public `Dialog.Close` has no `asChild`; custom children stay inside the button |
| B02 | 320/390 | both header-close tests; narrow pair | both × all three densities | — |
| B02 | 200% | equivalent test + native-200 long Dialog | light/dark native; equivalent light | — |
| B03 | right/left/top/bottom | `drawer sides attach to the viewport at 390...` (test loops both themes) | both × default | — |
| B03 | long form, Combobox portal, DatePicker, error | `Dialog nests Combobox, Drawer opens DatePicker and errors` (test loops both themes; includes the Drawer Combobox listbox) | both × default | — |
| B03 | header long text close | `text close buttons fit...`; `a long header close label...`; review long-close scenes | both × all three densities | Public `Drawer.Close` has no `asChild` |
| B03 | 320/390 scroll and focus restore | drawer-sides and header-close tests | both × all three densities | — |
| B03 | 200% | equivalent test opens Drawer | light × default | Native 200% capture does not include Drawer; equivalent viewport does |
| B04 | density rows 28/32/36, one text axis | `menu rows follow density and keep one text axis...` | both × all three densities | — |
| B04 | checked, checked+focus, focus, disabled | `checked state survives focus movement...`; committed visual baselines | both × all three densities | hover paint is reviewed through the visual baseline, not a scripted hover assertion |
| B04 | danger, shortcut, submenu | menu grammar test; alignment test; `open` pair | both × all three densities | — |
| B04 | DM-05 long menu: 30 items, Chinese long label, shortcut, 80-char unbroken row, right-edge submenu, 320/390 readable side fallback, internal scroll, parent refocus | `long menus stay inside the 200% viewport and scroll to every item`; `narrow right-edge submenus stay readable for mouse and keyboard`; `p2-menu-long-*` native scenes | both × default at 720×450 CSS / DPR 2 and 320/390; native zh/en × both | — |
| B04 | global shortcut | — | — | N/A: `.x-menu-shortcut` is display-only; no shortcut registration is part of P2 |
| B05 | pointer position, keyboard Context key | `context menu opens from the keyboard...`; narrow submenu test | both × default | — |
| B05 | selection, long zh/en, submenu, danger | `context menu long labels and submenus stay inside 320 and 390`; `long-label` example | both × default | — |
| B06 | simple, filter, controlled, side/align/offset, four corners | `popover opens from the keyboard...`; `corner Popover copy...`; `popover... inside the viewport` | both × default | — |
| B06 | nested in a modal | nested dialog overlay test | both × default | — |
| B06 | narrow | `showcase pages stay inside 320, 390...`; narrow captures | both × default | — |
| B07 | hover, keyboard focus, Escape | `tooltip opens on trigger focus...`; `tooltip stays in the viewport...` | both × default | — |
| B07 | short/long, four sides, align/offset, edge shift/flip, arrow | `tooltip arrow points at the anchor...`; `Tooltip edge opens localized copy...` | both × default; edge capture 390 | — |
| B08 | neutral/info/success/warning/danger, icon, action | `alert and toast keep a neutral surface...`; five-tone example | both × all three densities (captures) | — |
| B08 | long copy, narrow | `long` example; narrow captures | both × default | — |
| B08 | rendered contrast | `contrast-report.json` (text, border, focus ring) | both themes | — |
| B09 | no data, no search result, no permission | `basic`/`search`/`no-permission` examples; EmptyState search test | both × default | — |
| B09 | icon/no icon, one/two actions, small/large container | examples; `showcase pages stay inside...` | both × default | — |
| B09 | workspace empty | `rename, sync success/failure, delete to empty, create, and reset` | both × default | — |
| B10 | 0/1/5/25/60/99/100/3-of-12, widths | `values` / `low` examples; painted contrast test | both × all three densities (captures) | — |
| B10 | indeterminate label, mode switch | `Dialog nests Combobox... Progress switches modes` asserts `不确定进度` in both themes; review indeterminate scene | both × default | — |
| B10 | reduced motion | `reduced motion keeps skeleton, spinner, progress, and toast identifiable` | both × default | — |
| B11 | text/rect/circle, five-row list, loading→ready height | `basic`/`card`/`list` examples; `skeleton loading and ready rows...` | both × all three densities (captures) | — |
| B11 | reduced motion | reduced-motion test | both × default | — |
| B12 | sm/md/lg, inline/panel/button | `basic`/`sizes`/`scenes` examples; workspace sync | both × all three densities (captures) | — |
| B12 | reduced motion | reduced-motion test | both × default | — |
| B13 | four tones, queue/FIFO, auto/manual close | `toast queue is FIFO...`; `toast/queue` example | both × default | — |
| B13 | long/unbroken text, default/custom container | `unbroken Toast text stays inside...` | both × default | — |
| B13 | no focus steal, reduced motion | `toast keeps focus out of the live region...`; reduced-motion test | both × default | — |
| B13 | clipboard result feedback | `right-click rename, copy...` reads back `4812`; `right-click Copy ID reports a denied clipboard write...` | light/dark | — |
| All | published CSS without a Tailwind/reset (packed tarball) | `tests/release/release.spec.ts` packed Dropdown/Context long menus, live-style lifecycle, same-value fallback, 80/120px side padding, open 360↔320 resize with per-frame bounds, and Context Home reveal | 720×450 and 320×400, plus 320/390→900 and 360↔320 resizes; lifecycle across both themes | — |
| All | native browser 200% | [`native-zoom-4624771/`](./native-zoom-4624771/) `chrome.tabs.setZoom(2)` | zh/en × both | Native evidence covers long Dialog, Menu, 30-item long menus, right-edge submenu with End/parent refocus, and Toast at 4624771; equivalent viewport covers Dialog/AlertDialog/Drawer/Menu/Toast at 4624771 |
| All | OS-native Select/NumberField menus | — | — | N/A: platform menus and steppers remain OS-owned |
| All | DataGrid | — | — | N/A: DataGrid remains P4 |
| All | before/after of the new integrated flow | — | — | N/A: the composition did not exist at `5c4f74b`; the shared P0 workbench is the same-scene reference |

### D matrix summary

| Matrix | Result |
| --- | --- |
| 2 themes × 3 densities | 78 component example captures + showcase sections; menu rows measured 28/32/36 |
| 1440×900, 1280×800, 390×844, 320×844 | Same-scene pairs and 52 narrow component captures; page overflow 0 |
| 200% zoom | Native: 32 PNGs via `chrome.tabs.setZoom(2)` at 4624771, including bottom/top 30-item long menus, the 80-character last row, and the right-edge submenu open/End/refocus. Equivalent viewport: 720×450 CSS at DPR 2 with Dialog, AlertDialog, Drawer, Menu, long menus, and Toast opened at 4624771 |
| Touch | `hasTouch` context at 390×844; tap Popover, Dialog, Toast; 6 captures + test |
| zh/en, long zh, long en, unbroken ID | Localized examples, long record IDs, unbroken Toast, long context labels |
| Mouse / keyboard / reduced motion | Playwright keyboard paths; reduced-motion test for skeleton/spinner/progress/toast |
| Four edges/corners, side/align/offset, scroll, submenu, nested modal | Corner Popovers, edge Tooltip, narrow submenu, Dialog-nested Select/Combobox/Popover/Tooltip |
| AlertDialog outside press ignored; focus trap/restore; scroll lock | Focus tests plus the existing overlay suite |
| Toast tones, auto/manual close, queue cap, long text, no focus steal | `toast/queue` + `toast/container` examples and P2 queue test |
| Alert 5 tones, Empty 3 semantics, Progress values, Skeleton shapes, Spinner sizes | Inline feedback section and per-component examples |

## Commands and results

Environment: Node 24.21.0, pnpm 11.25.0, Playwright Chromium 140.0.7339.16.

```text
pnpm verify                 -> PASS (892 unit/architecture/docs tests, build, typecheck, consumer, pack, contracts, four timezones)
pnpm docs:check             -> PASS
pnpm test:docs              -> PASS (157 tests)
pnpm test:visual            -> PASS (18 passed, 12 skipped; 69 reviewed baselines, no new drift)
pnpm test:browser           -> PASS (585 passed, 843 skipped, 0 failed)
pnpm verify:release         -> PASS (packed consumer build, SSR, 12 release tests)
node capture.mjs --mode after        -> 304 images
node pair-diff.mjs --after after-4624771 -> 76 pairs, 228 extras, 48 non-zero pairs
node summarize.mjs --after after-4624771 -> counts.json
node contrast-report.mjs    -> PASS (minimum text 6.70/5.81, non-text 3.30/3.51)
```

The authoritative browser run used `X_PW_PORT_OFFSET=12000`. The P2 spec alone passes 34/34; `docs-overlays.spec.ts` passes 16/16; `docs-showcase.spec.ts` passes 12/12; `docs-forms.spec.ts`, `docs-a11y.spec.ts`, and `docs.spec.ts` pass 111/111 together. PR #111 CI additionally runs `terminal:build`, `bench:data-grid:check`, `verify:release` (packed package), and `site:check` in the verify, release, and site jobs. `verify:release` builds `fixtures/release-consumer/menu.html` from the packed tarball without Tailwind or a box-sizing reset and runs 12 release tests, including long-menu boundaries, the live-style lifecycle regression, same-value fallback widths, the 80/120px side-padding cases, the open 360↔320 resize cycle with per-frame bounds, and the Context Home reveal.

## Reproduce

```bash
pnpm install --frozen-lockfile
pnpm docs:build

pnpm --filter @xunserver/xui-docs exec vite preview \
  --host 127.0.0.1 --port 43210 --strictPort

node docs/release/xui-2.0-p2/capture.mjs \
  --base http://127.0.0.1:43210 \
  --out docs/release/xui-2.0-p2/after-4624771 \
  --prefix after-4624771 --sha 46247718c33d3e3bca3b58213ece9b915cc763de --mode after

node docs/release/xui-2.0-p2/native-capture.mjs \
  --base http://127.0.0.1:43210 \
  --out docs/release/xui-2.0-p2/native-zoom-4624771 \
  --prefix 4624771 --sha 46247718c33d3e3bca3b58213ece9b915cc763de

node docs/release/xui-2.0-p2/pair-diff.mjs --after docs/release/xui-2.0-p2/after-4624771
node docs/release/xui-2.0-p2/summarize.mjs --after after-4624771
node docs/release/xui-2.0-p2/contrast-report.mjs http://127.0.0.1:43210
```

`--mode review` captures only the 14 #112–#122 follow-up scenes (for example while iterating on one issue). `--mode after` includes them in the full set.

For the before set, build/serve `5c4f74b` and run the same script with `--mode before`.

## Known constraints

- The showcase sets the toast queue limit to 2 to demonstrate FIFO; the public default remains `max = 4`.
- Menu shortcut text is display-only; no global shortcut registration was added.
- When a submenu has less than 96px of usable side space, it keeps a 160px in-viewport overlay width and shifts horizontally. This is internal layout, not a public prop.
- Native Select/NumberField platform menus and steppers remain OS-owned.
- DataGrid remains P4; the integrated workspace uses public layout primitives while every overlay/feedback component is real.
- The new integrated workspace did not exist before P2; the before workbench evidence is the shared P0 workbench full-page capture.
- `docs/architecture.md` remains absent (recorded in #77).
- No npm publish, release, or #80–#83 work was performed; #53 stays open.
