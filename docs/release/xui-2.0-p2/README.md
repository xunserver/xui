# XUI 2.0 P2 — overlays, menus, and feedback evidence (#79)

**Issue:** [#79](https://github.com/xunserver/xui/issues/79) · **Umbrella:** [#53](https://github.com/xunserver/xui/issues/53)
**Design basis:** [#77](https://github.com/xunserver/xui/issues/77), [#78](https://github.com/xunserver/xui/issues/78), [`docs/design/P2-OVERLAYS.md`](../../design/P2-OVERLAYS.md), [`DS-006`](../../adr/DS-006-overlay-feedback-refresh.md).

| State | SHA | Directory |
| --- | --- | --- |
| Before (origin/main with #109) | `5c4f74b466841b49d1e0529ee290f84dea152f76` | [`before-5c4f74b/`](./before-5c4f74b/) |
| After (P2 implementation) | `695af17f91c83c8bfbdaaae8a92a7ad7f81391b1` | [`after-695af17/`](./after-695af17/) |

Both sets use the same script, browser, viewport, theme, density, locale, fonts, and reduced-motion setting. Each directory has `manifest.json` and `SHA256SUMS` with route, scene, theme, density, viewport, state, language, pixels, bytes, and SHA-256. The after set was regenerated after the locale-clean and five-row showcase follow-ups; component CSS is identical to `695af17`.

- **128** after images: **76** same-scene pairs plus **52** after-only P2 scenes.
- Pair pixel statistics: [`pair-diff.json`](./pair-diff.json) (ratio and diff bounding box per pair; after-only scene list).
- Browser: Playwright Chromium `140.0.7339.16`; DPR 1; `reducedMotion: reduce`; animations disabled; bundled Noto Sans SC.

## What changed

- **Menu grammar.** Dropdown Menu and Context Menu use `md` density rows (28/32/36px), 4px container padding (6px comfortable), 8/12px item inline padding, one leading icon/check column, `.x-menu-shortcut`, and a restrained `data-tone="danger"` item. Checked state survives focus movement; disabled items never paint the highlight.
- **Modal families.** Dialog, Alert Dialog, and Drawer share the raised surface, 20/24px content padding, divider hairlines, and header close alignment. Drawer loses the tinted header band and moves to 28rem. Alert Dialog Action/Cancel preserve a composed Button variant.
- **Triggers.** Plain trigger styling excludes `.x-button` and `.x-icon-button`, so Tooltip/Popover/Menu triggers composed onto IconButton keep their own shell.
- **Feedback.** Alert and Toast keep neutral borders/surfaces and add only a 3px tone accent. Progress uses a 6px `--x-muted` track. Empty State uses a 32px icon and 24px block padding. Skeleton/Spinner remain quiet and reduced-motion-safe.
- **Showcase.** `/design-system/#overlays` and `/en/design-system/#overlays` now contain Menus, Overlays, Inline feedback, Notifications, and the Integrated workspace, with a narrow-container preview toggle.
- **Examples.** 14 new bilingual examples: menu states, context long labels, tooltip edges, popover filter, dialog form, alert dialog long content, drawer sides, alert long copy, empty search/no-permission, low progress, skeleton list, spinner scenes, and toast queue.

No public prop, export, variant, density token, theme name, queue rule, auto-close rule, portal, focus, or keyboard contract changed.

## Same-scene pairs (76)

Every before image has an after counterpart with the same name after the prefix. The component examples that do not show an open state are pixel-identical (ratio 0.000); the state, open, and narrow scenes carry the intentional changes.

| Group | Count | What it proves |
| --- | --- | --- |
| 13 component example crops | 26 | Each published component renders from package CSS in both themes |
| Open overlays | 18 | Dialog, Alert Dialog, Drawer, Dropdown Menu, Context Menu, Popover, Tooltip at 1440×900 |
| Narrow overlays | 24 | 320/390 in both themes; menu, tooltip, dialog, alert dialog, drawer |
| Design-system pages | 12 | zh/en × 2 themes × 3 densities; full page composition |

Representative pairs:

| Scene | Before | After |
| --- | --- | --- |
| Alert · dark | `before-5c4f74b/before-5c4f74b__alert-example__zh__trading-dark__default__1440x900__state.png` | `after-695af17/after-695af17__alert-example__zh__trading-dark__default__1440x900__state.png` |
| Alert Dialog open · dark | `before-5c4f74b/before-5c4f74b__alert-dialog-open__zh__trading-dark__default__1440x900__open.png` | `after-695af17/after-695af17__alert-dialog-open__zh__trading-dark__default__1440x900__open.png` |
| Context Menu narrow · dark | `before-5c4f74b/before-5c4f74b__context-menu-narrow__zh__trading-dark__default__390x844__open.png` | `after-695af17/after-695af17__context-menu-narrow__zh__trading-dark__default__390x844__open.png` |
| Dropdown Menu open · dark | `before-5c4f74b/before-5c4f74b__dropdown-menu-open__zh__trading-dark__default__1440x900__open.png` | `after-695af17/after-695af17__dropdown-menu-open__zh__trading-dark__default__1440x900__open.png` |
| Drawer open · dark | `before-5c4f74b/before-5c4f74b__drawer-open__zh__trading-dark__default__1440x900__open.png` | `after-695af17/after-695af17__drawer-open__zh__trading-dark__default__1440x900__open.png` |
| Empty State · dark | `before-5c4f74b/before-5c4f74b__empty-state-example__zh__trading-dark__default__1440x900__state.png` | `after-695af17/after-695af17__empty-state-example__zh__trading-dark__default__1440x900__state.png` |
| Progress · dark | `before-5c4f74b/before-5c4f74b__progress-example__zh__trading-dark__default__1440x900__state.png` | `after-695af17/after-695af17__progress-example__zh__trading-dark__default__1440x900__state.png` |
| Toast · dark | `before-5c4f74b/before-5c4f74b__toast-example__zh__trading-dark__default__1440x900__state.png` | `after-695af17/after-695af17__toast-example__zh__trading-dark__default__1440x900__state.png` |
| Tooltip narrow · dark | `before-5c4f74b/before-5c4f74b__tooltip-narrow__zh__trading-dark__default__390x844__open.png` | `after-695af17/after-695af17__tooltip-narrow__zh__trading-dark__default__390x844__open.png` |
| Design system · dark default | `before-5c4f74b/before-5c4f74b__design-system__zh__trading-dark__default__1280x800__full.png` | `after-695af17/after-695af17__design-system__zh__trading-dark__default__1280x800__full.png` |

## After-only P2 scenes (52)

| Scene | Count | What it proves |
| --- | --- | --- |
| `p2-showcase` sections | 12 | zh/en × 2 themes × 3 densities; full Overlays & Feedback section |
| `p2-showcase` narrow | 4 | 320/390 × 2 themes; no page-level overflow |
| `p2-menu-open` | 4 | zh/en × 2 themes; groups, checks, radios, shortcut, submenu, disabled, danger |
| `p2-dialog-open` | 4 | Header close alignment, long copy, nested Select/Popover/Tooltip |
| `p2-alert-dialog-open` | 4 | Destructive action, neutral cancel, divider footer |
| `p2-drawer-open` | 4 | Raised panel, body scroll, header/footer, Combobox value |
| `p2-popover-open` | 4 | Quick filter width, check rows, actions |
| `p2-toast-queue` | 4 | FIFO limit 2, neutral surface, small accent |
| `p2-workspace-sync` | 4 | Spinner → progress → success Alert |
| `p2-workspace-empty` | 4 | Last deletion shows Empty State |
| `p2-showcase-after-flow` | 4 | Full section after the workspace flow |

## Visual-baseline review (57 files)

`pnpm test:visual` compared 382 committed baselines. **57** changed and were reviewed by category before `frozen-visual.json` was updated. No other baseline changed.

| Category | Files | Size / diff | Explanation |
| --- | --- | --- | --- |
| `alert--*` | 8 | 1280×88→96, full repaint | Padding moved from 8/12 to 12; border is neutral with a 3px tone accent |
| `alert-dialog--*--open` | 6 | 450×162→182 / 170→210 / 166→186 | 16→20px padding and divider footer; composed danger Button now keeps its variant |
| `context-menu--*--open` | 6 | +12px height (3 rows) / +4px width comfortable | Menu rows 24→28 compact; comfortable container padding 4→6 |
| `drawer--*--open` | 6 | 385→449 wide | 24rem→28rem; raised surface replaces the tinted header band |
| `dropdown-menu--*--open` | 6 | +24px height (6 rows) / +4px width comfortable | Menu rows 24→28 compact; stable leading column and container padding |
| `empty-state--*` | 7 | 1280×145→129, full repaint | Block padding 32→24; icon 36→32 |
| `progress--*` | 8 | Same box; fill/track repaint | 8→6px track; `--x-surface-sunken`→`--x-muted`; foreground-mixed fill |
| `toast--*` | 4 | 352×55→63 | 8→12px padding; neutral border with a 3px tone accent |
| `tooltip--*` | 6 | 146×33→138×29 | Padding 8×12→6×8; same 12px text |

No size change occurred in Dialog, Popover, Skeleton, Spinner, or non-open menu baselines.

## B01–B13 acceptance record

All rows passed in both official themes; `N/A` items are noted.

| ID | Component | Result | Evidence / test |
| --- | --- | --- | --- |
| B01 | Alert Dialog | **Pass** | Basic/destructive/long examples; open/narrow pairs; nested focus and Escape in `docs-overlays.spec.ts`; danger action color in visual review |
| B02 | Dialog | **Pass** | Form and scroll examples; open/narrow pairs; `P2 nested dialog overlays close the top layer first`; existing focus-trap/restore tests |
| B03 | Drawer | **Pass** | Four-side example; open/narrow pairs; `P2 drawer sides attach to the viewport at 390`; Combobox portal from `form-combobox` |
| B04 | Dropdown Menu | **Pass** | `states` example; `P2 menu rows follow density and keep one text axis`; checked/focus/disabled test; open pair |
| B05 | Context Menu | **Pass** | `selection` and `long-label`; `P2 context menu long labels ... 320 and 390`; #70 re-verified |
| B06 | Popover | **Pass** | `filter` and corner grid; open pair; nested Popover in Dialog; non-modal focus test |
| B07 | Tooltip | **Pass** | `edge` example; `P2 tooltip ... arrow inside the trigger at both edges`; #71 re-verified |
| B08 | Alert | **Pass** | Five tones with icons; long-copy example; neutral-border/accent test; contrast via tokens and painted screenshots |
| B09 | Empty State | **Pass** | No-data, search, no-permission examples; workspace empty; loading→ready height delta ≤1px |
| B10 | Progress | **Pass** | 0/1/5/25/60/99/100/3-of-12/indeterminate; `P2 progress painted fill clears 3:1`; #68 re-verified |
| B11 | Skeleton | **Pass** | Shapes/list/card; height test; reduced-motion static shimmer test |
| B12 | Spinner | **Pass** | sm/md/lg + inline/panel/button; reduced-motion static ring; workspace sync |
| B13 | Toast | **Pass** | Four tones, queue/FIFO, long text, focus retention, reduced motion, auto-close example |

### Review follow-ups

- **#68:** painted progress fill vs track measured 3.47–4.13:1 across both themes at 1%, 60%, 3/12, and 100%.
- **#70:** Context Menu root and submenu fit inside 320 and 390 with the long translated label.
- **#71:** Tooltip fits both edges; the engine arrow stays inside the trigger range at 320 and 390.
- **#106:** An open menu follows a live root theme switch; the P2 test asserts the computed background changes.
- **#109:** The Combobox narrow-popover and focus-ring tests remain green in `docs-forms.spec.ts`.

## D matrix

| Matrix | Result |
| --- | --- |
| 2 themes × 3 densities | Captured for 13 components and the showcase; menu rows measured 28/32/36 |
| 1440×900, 1280×800, 390×844, 320×844, 200% proxy (720×450) | Page overflow 0 at every viewport; dialogs/drawers/toasts stay inside |
| zh/en, long zh, long en, unbroken ID | Bilingual examples and showcase; long record ID wraps inside the list |
| Mouse / keyboard / reduced motion / touch-size | Playwright keyboard and reduced-motion tests; 320/390 viewports |
| Four edges/corners, side/align/offset, scroll, submenu, nested modal | Corner Popovers, edge Tooltip, long Context Menu, Dialog-nested Select/Tooltip, Drawer combination |
| AlertDialog outside press ignored; focus trap/restore; scroll lock | Existing overlay suite plus P2 nested-layer test |
| Toast tones, auto/manual close, queue cap, long text, no focus steal | `toast/queue` example and P2 queue test |
| Alert 5 tones, Empty 3 semantics, Progress values, Skeleton shapes, Spinner sizes | Inline feedback section and per-component examples |

## Commands and results

Environment: Node 24.21.0, pnpm 11.25.0, Playwright Chromium 140.0.7339.16.

```text
pnpm verify                 -> PASS (887 unit/architecture/docs tests, build, typecheck, consumer, pack, contracts, four timezones)
pnpm docs:check             -> PASS
pnpm test:docs              -> PASS (152 tests)
pnpm docs:visual:evidence   -> PASS (19 tests)
pnpm site:check             -> PASS (13 tests, X_SITE_PORT=14192)
pnpm test:visual            -> PASS (18 passed, 12 skipped; 57 reviewed baselines)
pnpm test:browser           -> PASS (565 passed, 843 skipped, 0 failed)
pnpm test:artifact          -> PASS (2 tests)
```

The authoritative browser run used `X_PW_PORT_OFFSET=12000` and finished with 565 passed and 843 skipped across all projects. The P2 spec alone passes 14/14; `docs-overlays.spec.ts` passes 16/16; `docs-showcase.spec.ts` passes 12/12; `docs-forms.spec.ts`, `docs-a11y.spec.ts`, and `docs.spec.ts` pass 111/111 together.

## Reproduce

```bash
pnpm install --frozen-lockfile
pnpm docs:build

pnpm --filter @xunserver/xui-docs exec vite preview \
  --host 127.0.0.1 --port 43210 --strictPort

node docs/release/xui-2.0-p2/capture.mjs \
  --base http://127.0.0.1:43210 \
  --out docs/release/xui-2.0-p2/after-695af17 \
  --prefix after-695af17 --sha 695af17 --mode after
```

For the before set, build/serve `5c4f74b` and run the same script with `--mode before`.

## Known constraints

- The showcase sets the toast queue limit to 2 to demonstrate FIFO; the public default remains `max = 4`.
- Menu shortcut text is display-only; no global shortcut registration was added.
- Native Select/NumberField platform menus and steppers remain OS-owned.
- DataGrid remains P4; the integrated workspace uses public layout primitives while every overlay/feedback component is real.
- `docs/architecture.md` remains absent (recorded in #77).
- No npm publish, release, or #80–#83 work was performed; #53 stays open.
