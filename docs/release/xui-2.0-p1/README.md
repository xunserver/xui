# XUI 2.0 P1 — basic actions and forms evidence (#78)

**Issue:** [#78](https://github.com/xunserver/xui/issues/78) · **Umbrella:** [#53](https://github.com/xunserver/xui/issues/53) · **Design basis:** [#77](https://github.com/xunserver/xui/issues/77), [`docs/design/P1-FORMS.md`](../../design/P1-FORMS.md)

| State | SHA | Directory |
| --- | --- | --- |
| Before (P0 merge) | `6dc91762f2f0da49fa1593824bad244e6c8302b5` | [`before-6dc9176/`](./before-6dc9176/) |
| P1 implementation | `92de56e49ffd619d113059d040c3df97755446f4` | [`after-92de56e/`](./after-92de56e/) |
| Visual-baseline review | `6dc9176..92de56e` | [`baseline-review-6dc9176-92de56e.md`](./baseline-review-6dc9176-92de56e.md) |

Both capture sets use the same script, browser, viewport, theme, density, state, language, fonts, and reduced-motion setting. Every image is recorded in its directory's `manifest.json` (route, scene, theme, density, viewport, state, language, pixels, bytes, SHA-256) and in `SHA256SUMS`.

## What changed

- All 18 basic action/form components use the P0 control recipe: Button, IconButton, ButtonGroup, Toggle, ToggleGroup, Input, InputGroup, Field, Textarea, NumberField, Checkbox, RadioGroup, Switch, Select, NativeSelect, Combobox, Calendar, DatePicker.
- Button loading now keeps its measured width and paints a reduced-motion-aware spinner.
- Select and Combobox share a 14px chevron, density-matched rows, independent selected/highlighted states, and invalid + focus boundaries that do not replace each other.
- InputGroup keeps one joined boundary, clips its rounded surface, and keeps invalid + focus independent.
- Field renders a required marker; NumberField exposes the native stepper; Calendar today clears 4.5:1 and is not color-only.
- DatePicker trigger and clear default to 14px icons with accessible names; the popover no longer adds a second border or shadow around Calendar.
- The design-system showcase gains the full 18-component state matrix and three interactive bilingual compositions.

No public props, exports, variants, sizes, density tokens, theme names, or interaction contracts changed. Overlay/feedback families outside Select/Combobox/DatePicker remain P2 (#79); DataGrid, site navigation, and the homepage remain out of P1 scope.

## Same-scene pairs (94)

Every before image has an after counterpart with the same name after the prefix:

| Group | Count | Route / scene | What it proves |
| --- | --- | --- | --- |
| Component example crops | 36 | `/components/{slug}/`, both themes, 1440×900 | Each published component's documented example renders from package CSS |
| Component pages | 36 | `/components/{slug}/`, both themes, 1440×900 | Full bilingual docs page, states, API, and examples |
| Open overlays | 6 | Select / Combobox / DatePicker, both themes | Floating surfaces, selected vs highlighted, focus return |
| `#controls` section | 6 | `/design-system/`, both themes × three densities | P0 sample legend revalidated after the P1 shared changes |
| Showcase full pages | 10 | `/design-system/` + `/en/design-system/`, both themes, compact/default/comfortable, 1280×800, 390/320 | Page-level composition, density, locale, and narrow viewport |

### Before / after examples

| Scene | Before | After |
| --- | --- | --- |
| Button loading | `before-6dc9176/before-6dc9176__button-example__trading-dark__default__1440x900__state.png` | `after-92de56e/after-92de56e__button-example__trading-dark__default__1440x900__state.png` |
| DatePicker | `before-6dc9176/before-6dc9176__date-picker-example__trading-dark__default__1440x900__state.png` | `after-92de56e/after-92de56e__date-picker-example__trading-dark__default__1440x900__state.png` |
| Select closed | `before-6dc9176/before-6dc9176__select-example__trading-light__default__1440x900__state.png` | `after-92de56e/after-92de56e__select-example__trading-light__default__1440x900__state.png` |
| Select open | `before-6dc9176/before-6dc9176__select-open__trading-dark__default__1440x900__open.png` | `after-92de56e/after-92de56e__select-open__trading-dark__default__1440x900__open.png` |
| DatePicker open | `before-6dc9176/before-6dc9176__date-picker-open__trading-dark__default__1440x900__open.png` | `after-92de56e/after-92de56e__date-picker-open__trading-dark__default__1440x900__open.png` |
| Controls · compact dark | `before-6dc9176/before-6dc9176__design-system-controls__trading-dark__compact__1440x900__section.png` | `after-92de56e/after-92de56e__design-system-controls__trading-dark__compact__1440x900__section.png` |
| Showcase · light comfortable | `before-6dc9176/before-6dc9176__design-system__zh__trading-light__comfortable__1440x900__full.png` | `after-92de56e/after-92de56e__design-system__zh__trading-light__comfortable__1440x900__full.png` |

## After-only P1 scenes (20)

These scenes did not exist at `6dc9176`; they prove the new P1 deliverable.

| Scene | Files | Route | States |
| --- | --- | --- | --- |
| `p1-component-matrix` | 2 | `/design-system/` | all 18 components, both themes |
| `p1-compact-toolbar` | 6 | `#compositions` | both themes × compact/default/comfortable |
| `p1-settings-panel` | 6 | `#compositions` | both themes × three densities |
| `p1-time-filter` | 6 | `#compositions` | both themes × three densities |

The three compositions are real interactive examples:

- **Compact toolbar** (`data-testid="p1-compact-toolbar"`): ButtonGroup, IconButton, Toggle, ToggleGroup, Combobox, Select, primary Button in one row, with an internal scroll area below 520px.
- **Settings panel** (`data-testid="p1-settings-panel"`): Field + Input, Textarea, NumberField, Checkbox, RadioGroup, Switch in a real `noValidate` form with default, filled, error, read-only, and disabled states.
- **Time filter** (`data-testid="p1-time-filter"`): two DatePickers, long bilingual timezone Select, invalid DatePicker with Field.Error, and an inline Calendar sharing the end date. LocaleProvider switches the grid/segments between `zh-CN` and `en-US`.

## Visual-baseline review (39 files)

`baseline-review-6dc9176-92de56e.md` records per-file changed pixels, ratio, bounding box, top diff colors, and scope for every committed baseline change.

| Category | Files | Reviewed change |
| --- | --- | --- |
| `date-picker--*` | 18 | 14px calendar/close icons, trigger disabled/focus treatment, segment focus inset ring, Calendar today color/underline, single popover surface |
| `toolbar--*` | 18 | Child Select chevron changes (63×18 bbox); Toolbar API/CSS is unchanged and P3 owns its full migration |
| `button--loading` | 1 | Transparent label + centered spinner; 79×28 size unchanged |
| `select--closed` | 1 | Masked 14px chevron replaces the border glyph |
| `badge--*` (vite-react only) | 1 | 1px fractional bottom-edge antialias in the Vite fixture; no Badge CSS/API changed and the visual-theme Badge baseline is byte-identical |

Six `visual-theme` date-picker rows are flagged `anomaly: yes` because the company theme and the open calendar change a full-width band; both are expected palette/surface changes, not layout drift. No size changes were recorded in any baseline.

## Commands and results

Environment: Node 24.21.0, pnpm 11.25.0, Playwright Chromium 140.0.7339.16, DPR 1, reduced-motion reduce, bundled Noto Sans SC. Browser work used `X_PW_PORT_OFFSET=6000`; the docs evidence server used its own port.

```text
pnpm verify                  -> PASS (build, typecheck, 870 unit tests, consumer, pack, contracts, four timezones)
pnpm test:browser            -> PASS (535 passed, 843 skipped)
pnpm docs:check              -> PASS
pnpm test:docs               -> PASS (137 tests)
pnpm test:visual             -> PASS (18 passed, 12 skipped; 39 reviewed baselines)
pnpm docs:visual:evidence    -> PASS (19 tests)
pnpm site:check              -> PASS (13 tests, X_SITE_PORT=14192)
pnpm contracts:update        -> updated frozen-css with 6 additive classes + data-required
```

`pnpm test:visual` was run after rebuilding every fixture from the final CSS. The browser suite needs `pnpm terminal:build` first because the example dist is not produced by the default docs build. `site:check` rebuilds that demo with the `/xui/demo/` base, so run `pnpm terminal:build` again before a root-served browser run; this ordering issue caused one discarded run, not a product failure. The terminal itself is untouched by P1.

## Reproduce

```bash
# Fresh worktree at the implementation SHA
pnpm install --frozen-lockfile
pnpm terminal:build
pnpm docs:build

# Evidence server (do not reuse another worktree's 4190)
pnpm --filter @xunserver/xui-docs exec vite preview \
  --host 127.0.0.1 --port 43210 --strictPort

# After capture (114 images)
node docs/release/xui-2.0-p1/capture.mjs \
  --base http://127.0.0.1:43210 \
  --out docs/release/xui-2.0-p1/after-<sha> \
  --prefix after-<sha> --sha <sha> --mode after

# Baseline capture: build and serve a 6dc9176 worktree, then run this same script
# from the P1 commit with --mode before (the script did not exist at 6dc9176).
# Visual-baseline review:
node docs/release/xui-2.0-p0-fixes/review-baselines.mjs \
  --from 6dc9176 --to <sha> \
  --reason "P1 #78 control recipe for the 18 basic action/form components" \
  --out docs/release/xui-2.0-p1/baseline-review-6dc9176-<sha>
```

## Known gaps / notes

- Combobox has no public `loading` prop at this SHA. P1 styles the existing query/open/selected/empty states and does not add API.
- NativeSelect keeps the platform menu. NumberField keeps native `input[type=number]` semantics; Chromium shows the styled spin buttons, Firefox uses its own stepper.
- DatePicker keeps its existing focus-return contract: closing the calendar returns focus to the date segment, not the trigger.
- `docs/architecture.md` is still absent (recorded in #77); P1 uses the ADRs, design docs, and architecture tests.
- No npm publish, release, version migration, or #79–#83 work was performed. Umbrella #53 stays open.
