# XUI 2.0 P2 — overlays, menus, and feedback evidence (#79)

**Issue:** [#79](https://github.com/xunserver/xui/issues/79) · **Umbrella:** [#53](https://github.com/xunserver/xui/issues/53)
**Review fixes:** [#112](https://github.com/xunserver/xui/issues/112)–[#123](https://github.com/xunserver/xui/issues/123)
**Design basis:** [#77](https://github.com/xunserver/xui/issues/77), [#78](https://github.com/xunserver/xui/issues/78), [`docs/design/P2-OVERLAYS.md`](../../design/P2-OVERLAYS.md), [`DS-006`](../../adr/DS-006-overlay-feedback-refresh.md).

| State | SHA | Directory |
| --- | --- | --- |
| Before (origin/main with #109) | `5c4f74b466841b49d1e0529ee290f84dea152f76` | [`before-5c4f74b/`](./before-5c4f74b/) |
| After (review-fix capture) | `7e90b9729b4790ee7fbe53e1d1cae44bd733b1c7` | [`after-7e90b97/`](./after-7e90b97/) |

Both sets use the same capture script, browser, viewport, theme, density, locale, fonts, and reduced-motion setting. Each directory has `manifest.json` and `SHA256SUMS` with route, scene, theme, density, viewport, state, language, pixels, bytes, and SHA-256. Counts are recomputed from those manifests and `pair-diff.json` by [`summarize.mjs`](./summarize.mjs); the machine output is [`counts.json`](./counts.json).

- **282** after images: **76** same-scene pairs plus **206** after-only review scenes.
- **76** pairs: 26 component examples, 14 desktop open states, 24 narrow states, 12 design-system pages.
- Browser: Playwright Chromium `140.0.7339.16`; DPR 1 unless noted; `reducedMotion: reduce`; animations disabled; bundled Noto Sans SC.

## What changed

- **Menu grammar.** Dropdown Menu and Context Menu use `md` density rows (28/32/36px), 4px container padding (6px comfortable), 8/12px item inline padding, one 16px leading icon/check column, `.x-menu-shortcut`, and a restrained `data-tone="danger"` item. Checked state survives focus movement; disabled items never paint the highlight. Root and submenu text axes align across icon, plain, checkbox, radio, and both leading-icon and plain SubTriggers.
- **Modal families.** Dialog, Alert Dialog, and Drawer share the raised surface, 20/24px content padding, divider hairlines, and header close alignment. Alert Dialog backdrop presses no longer move focus to `body`. Text close buttons size to their label instead of overflowing; icon closes keep the 28/32/36px target.
- **Density scoping.** Overlay spacing is density-scoped (`--x-overlay-padding`, `--x-menu-*`, `--x-popover-padding`, `--x-alert-padding`, `--x-toast-padding`), so an inner compact/default/comfortable scope controls both direct rendering and portals without leaking the outer scope.
- **Triggers and feedback.** Plain trigger styling excludes `.x-button` and `.x-icon-button`; Alert and Toast keep neutral borders/surfaces with a 3px tone accent; Progress uses a 6px `--x-muted` track; Toast wraps unbroken IDs inside its content column.
- **Showcase and examples.** `/design-system/#overlays` and `/en/design-system/#overlays` contain Menus, Overlays, Inline feedback, Notifications, the Integrated workspace, and static nested-density probes. The new examples localize visible text and accessible names, restore EmptyState records, add Dialog Combobox, Drawer DatePicker/error, Progress indeterminate→determinate→complete, and correct the corner Popover copy.

No public prop, export, variant, density token, theme name, queue rule, auto-close rule, portal, focus, or keyboard contract changed.

## Same-scene pairs (76)

Every before image has an after counterpart with the same name after the prefix. Component examples that do not show an open state are pixel-identical (ratio 0.000); state, open, and narrow scenes carry the intentional changes.

| Group | Count | What it proves |
| --- | --- | --- |
| 13 component example crops | 26 | Each published component renders from package CSS in both themes |
| Open overlays | 14 | Dialog, Alert Dialog, Drawer, Dropdown Menu, Context Menu, Popover, Tooltip at 1440×900 |
| Narrow overlays | 24 | 320/390 in both themes; menu, tooltip, dialog, alert dialog, drawer |
| Design-system pages | 12 | zh/en × 2 themes × 3 densities; full page composition |

Representative pairs:

| Scene | Before | After |
| --- | --- | --- |
| Alert · dark | `before-5c4f74b/before-5c4f74b__alert-example__zh__trading-dark__default__1440x900__state.png` | `after-7e90b97/after-7e90b97__alert-example__zh__trading-dark__default__1440x900__state.png` |
| Alert Dialog open · dark | `before-5c4f74b/before-5c4f74b__alert-dialog-open__zh__trading-dark__default__1440x900__open.png` | `after-7e90b97/after-7e90b97__alert-dialog-open__zh__trading-dark__default__1440x900__open.png` |
| Context Menu narrow · dark | `before-5c4f74b/before-5c4f74b__context-menu-narrow__zh__trading-dark__default__390x844__open.png` | `after-7e90b97/after-7e90b97__context-menu-narrow__zh__trading-dark__default__390x844__open.png` |
| Dropdown Menu open · dark | `before-5c4f74b/before-5c4f74b__dropdown-menu-open__zh__trading-dark__default__1440x900__open.png` | `after-7e90b97/after-7e90b97__dropdown-menu-open__zh__trading-dark__default__1440x900__open.png` |
| Drawer open · dark | `before-5c4f74b/before-5c4f74b__drawer-open__zh__trading-dark__default__1440x900__open.png` | `after-7e90b97/after-7e90b97__drawer-open__zh__trading-dark__default__1440x900__open.png` |
| Empty State · dark | `before-5c4f74b/before-5c4f74b__empty-state-example__zh__trading-dark__default__1440x900__state.png` | `after-7e90b97/after-7e90b97__empty-state-example__zh__trading-dark__default__1440x900__state.png` |
| Progress · dark | `before-5c4f74b/before-5c4f74b__progress-example__zh__trading-dark__default__1440x900__state.png` | `after-7e90b97/after-7e90b97__progress-example__zh__trading-dark__default__1440x900__state.png` |
| Toast · dark | `before-5c4f74b/before-5c4f74b__toast-example__zh__trading-dark__default__1440x900__state.png` | `after-7e90b97/after-7e90b97__toast-example__zh__trading-dark__default__1440x900__state.png` |
| Tooltip narrow · dark | `before-5c4f74b/before-5c4f74b__tooltip-narrow__zh__trading-dark__default__390x844__open.png` | `after-7e90b97/after-7e90b97__tooltip-narrow__zh__trading-dark__default__390x844__open.png` |
| Design system · dark default | `before-5c4f74b/before-5c4f74b__design-system__zh__trading-dark__default__1280x800__full.png` | `after-7e90b97/after-7e90b97__design-system__zh__trading-dark__default__1280x800__full.png` |

## After-only scenes (206)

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
| `p2-zoom-200` | 6 | 720×450 CSS viewport at DPR 2 (200% equivalent), dialog/menu/toast open |
| `p2-touch` | 6 | Touch-tap Popover, Dialog, Toast at 390×844 |
| `p2-workbench` / `p2-integrated-workspace` | 4 | Full workbench and integrated workspace sections in both themes |
| `p2-workspace-sync` / `p2-workspace-empty` | 8 | Sync success and delete-to-empty states |
| `p2-showcase-after-flow` | 4 | Full section after the workspace flow |

The before design-system full-page image contains the pre-P2 P0 workbench; the after set adds the same `#workbench` section and the new integrated workspace. A true before/after of the new integrated flow is not possible because that composition did not exist at `5c4f74b`; the shared P0 workbench is the same-scene reference.

## Visual-baseline review (57 files)

`pnpm test:visual` compared 382 committed baselines. **57** changed in the P2 implementation and were reviewed by category before `frozen-visual.json` was updated. The review-fix commit was re-run against the same baselines and introduced **no new visual drift**.

| Category | Files | Size / diff | Explanation |
| --- | --- | --- | --- |
| `alert--*` | 8 | 1280×88→96, full repaint | Padding moved from 8/12 to 12; border is neutral with a 3px tone accent |
| `alert-dialog--*--open` | 6 | 450×162→182 / 170→210 / 166→186 | 16→20px padding and divider footer; composed danger Button keeps its variant |
| `context-menu--*--open` | 6 | +12px height (3 rows) / +4px width comfortable | Menu rows 24→28 compact; comfortable container padding 4→6 |
| `drawer--*--open` | 6 | 385→449 wide | 24rem→28rem; raised surface replaces the tinted header band |
| `dropdown-menu--*--open` | 6 | +24px height (6 rows) / +4px width comfortable | Menu rows 24→28 compact; stable leading column and container padding |
| `empty-state--*` | 7 | 1280×145→129, full repaint | Block padding 32→24; icon 36→32 |
| `progress--*` | 8 | Same box; fill/track repaint | 8→6px track; `--x-surface-sunken`→`--x-muted`; foreground-mixed fill |
| `toast--*` | 4 | 352×55→63 | 8→12px padding; neutral border with a 3px tone accent |
| `tooltip--*` | 6 | 146×33→138×29 | Padding 8×12→6×8; same 12px text |

No size change occurred in Dialog, Popover, Skeleton, Spinner, or non-open menu baselines.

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
| B01 | Alert Dialog | **Pass** | Basic/destructive/long examples; open/narrow pairs; `AlertDialog keeps focus inside when the backdrop is pressed`; danger action color in visual review |
| B02 | Dialog | **Pass** | Form/scroll examples; open/narrow pairs; `Dialog nests Combobox, Drawer opens DatePicker and errors`; existing focus-trap/restore tests |
| B03 | Drawer | **Pass** | Four-side example; open/narrow pairs; `P2 drawer sides attach ... 390`; Combobox portal and DatePicker/error sample |
| B04 | Dropdown Menu | **Pass** | `states` + `alignment` examples; density/axis tests; submenu and disabled/focus tests |
| B05 | Context Menu | **Pass** | `selection`, `long-label`, `alignment`; narrow submenu capture; #70 re-verified |
| B06 | Popover | **Pass** | `filter`, corner grid, nested density probes; open pair; non-modal focus test; copy matches arrowless panel |
| B07 | Tooltip | **Pass** | `edge` example; arrow containment test at both edges; #71 re-verified |
| B08 | Alert | **Pass** | Five tones with icons; long-copy example; neutral-border/accent test; rendered contrast report |
| B09 | Empty State | **Pass** | No-data, search (functional clear/restore), no-permission; workspace empty; height delta ≤1px |
| B10 | Progress | **Pass** | 0/1/5/25/60/99/100/3-of-12/indeterminate; mode switch test; painted contrast report; #68 re-verified |
| B11 | Skeleton | **Pass** | Shapes/list/card; height test; reduced-motion static shimmer test |
| B12 | Spinner | **Pass** | sm/md/lg + inline/panel/button; reduced-motion static ring; workspace sync |
| B13 | Toast | **Pass** | Four tones, queue/FIFO, unbroken/default+custom container, focus retention, reduced motion |

### Review follow-ups

- **#68:** painted progress fill vs track measured 3.47–4.69:1 across both themes at low, middle, and full values.
- **#70:** Context Menu root and submenu fit inside 320 and 390; the submenu has its own after-only capture.
- **#71:** Tooltip fits both edges; the engine arrow stays inside the trigger range at 320 and 390.
- **#106:** An open menu follows a live root theme switch; the P2 test asserts the computed background changes.
- **#109:** The Combobox narrow-popover and focus-ring tests remain green in `docs-forms.spec.ts`.
- **#117/#122:** Backdrop presses keep AlertDialog focus on the modal control; Save/Cancel/confirm return focus to the live row or workspace control.
- **#118:** Static nested compact/comfortable probes verify direct rendering and portal spacing from the nearest density scope.
- **#119:** Text close buttons stay inside their 320/390 button box and clear of the title in both themes and all densities.
- **#120:** Root and submenu text axes differ by ≤1px across icon/plain/checked/unchecked/SubTrigger items in both themes and all densities.
- **#121:** ≥100-character unbroken Toast text stays inside the content column in default and custom containers at 320/390.
- **#113/#115/#116/#123:** Localized examples, functional EmptyState search, Dialog/Drawer/Progress samples, and arrowless Popover copy are covered by the follow-up spec.

## D matrix

| Matrix | Result |
| --- | --- |
| 2 themes × 3 densities | 78 component example captures + showcase sections; menu rows measured 28/32/36 |
| 1440×900, 1280×800, 390×844, 320×844 | Same-scene pairs and 52 narrow component captures; page overflow 0 |
| 200% zoom | 720×450 CSS viewport at DPR 2 with dialog, menu, and toast interacted; 6 captures + test |
| Touch | `hasTouch` context at 390×844; tap Popover, Dialog, Toast; 6 captures + test |
| zh/en, long zh, long en, unbroken ID | Localized examples, long record IDs, unbroken Toast, long context labels |
| Mouse / keyboard / reduced motion | Playwright keyboard paths; reduced-motion test for skeleton/spinner/progress/toast |
| Four edges/corners, side/align/offset, scroll, submenu, nested modal | Corner Popovers, edge Tooltip, narrow submenu, Dialog-nested Select/Combobox/Popover/Tooltip |
| AlertDialog outside press ignored; focus trap/restore; scroll lock | Focus test plus existing overlay suite |
| Toast tones, auto/manual close, queue cap, long text, no focus steal | `toast/queue` + `toast/container` examples and P2 queue test |
| Alert 5 tones, Empty 3 semantics, Progress values, Skeleton shapes, Spinner sizes | Inline feedback section and per-component examples |

## Commands and results

Environment: Node 24.21.0, pnpm 11.25.0, Playwright Chromium 140.0.7339.16.

```text
pnpm verify                 -> PASS (892 unit/architecture/docs tests, build, typecheck, consumer, pack, contracts, four timezones)
pnpm docs:check             -> PASS
pnpm test:docs              -> PASS (157 tests)
pnpm docs:visual:evidence   -> PASS (19 tests)
pnpm site:check             -> PASS (13 tests, X_SITE_PORT=14192)
pnpm test:visual            -> PASS (18 passed, 12 skipped; 57 reviewed baselines, no new drift)
pnpm test:browser           -> PASS (578 passed, 843 skipped, 0 failed)
pnpm test:artifact          -> PASS (2 tests)
```

The authoritative browser run used `X_PW_PORT_OFFSET=12000`. The P2 spec alone passes 27/27; `docs-overlays.spec.ts` passes 16/16; `docs-showcase.spec.ts` passes 12/12; `docs-forms.spec.ts`, `docs-a11y.spec.ts`, and `docs.spec.ts` pass 111/111 together.

## Reproduce

```bash
pnpm install --frozen-lockfile
pnpm docs:build

pnpm --filter @xunserver/xui-docs exec vite preview \
  --host 127.0.0.1 --port 43210 --strictPort

node docs/release/xui-2.0-p2/capture.mjs \
  --base http://127.0.0.1:43210 \
  --out docs/release/xui-2.0-p2/after-7e90b97 \
  --prefix after-7e90b97 --sha 7e90b97 --mode after

node docs/release/xui-2.0-p2/summarize.mjs
node docs/release/xui-2.0-p2/contrast-report.mjs http://127.0.0.1:43210
```

For the before set, build/serve `5c4f74b` and run the same script with `--mode before`.

## Known constraints

- The showcase sets the toast queue limit to 2 to demonstrate FIFO; the public default remains `max = 4`.
- Menu shortcut text is display-only; no global shortcut registration was added.
- Native Select/NumberField platform menus and steppers remain OS-owned.
- DataGrid remains P4; the integrated workspace uses public layout primitives while every overlay/feedback component is real.
- The new integrated workspace did not exist before P2; the before workbench evidence is the shared P0 workbench full-page capture.
- `docs/architecture.md` remains absent (recorded in #77).
- No npm publish, release, or #80–#83 work was performed; #53 stays open.
