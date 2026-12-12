# XUI 2.0 P1 — basic actions and forms evidence (#78, #95–#108)

**Issue:** [#78](https://github.com/xunserver/xui/issues/78) · **Review follow-ups:** [#95](https://github.com/xunserver/xui/issues/95)–[#108](https://github.com/xunserver/xui/issues/108) · **Umbrella:** [#53](https://github.com/xunserver/xui/issues/53) · **Design basis:** [#77](https://github.com/xunserver/xui/issues/77), [`docs/design/P1-FORMS.md`](../../design/P1-FORMS.md)

| State | SHA | Directory |
| --- | --- | --- |
| Before (P0 merge) | `6dc91762f2f0da49fa1593824bad244e6c8302b5` | [`before-6dc9176/`](./before-6dc9176/) |
| Review-fix implementation | `ee2ae38f956a90698cdcc26d9a75a9d4cd11200b` | [`after-ee2ae38/`](./after-ee2ae38/) |
| Visual-baseline review | `6dc9176..ee2ae38` | [`baseline-review-6dc9176-ee2ae38.md`](./baseline-review-6dc9176-ee2ae38.md) |

Both capture sets use the same script, browser, viewport, theme, density, state, language, fonts, and reduced-motion setting. Every image is recorded in its directory's `manifest.json` (route, scene, theme, density, viewport, state, language, pixels, bytes, SHA-256) and in `SHA256SUMS`. The manifest language matches the real route: `/components/...` is `zh`, `/en/components/...` is `en`.

## What changed in the review pass

- **#100** InputGroup no longer clips a focused child action; first/last children carry the group radii instead of `overflow: hidden`.
- **#101** RTL Switch uses logical thumb travel and keeps both states inside the track.
- **#102** DatePicker Trigger/Clear treat `children={null}` exactly like omitted children for icon and default accessible name.
- **#104** Forced colors pin masked Select/DatePicker icons to `CanvasText` with `forced-color-adjust: none`.
- **#105** The required marker is attached by `FieldLabel` from its own Field context, so nested/wrapped optional labels do not inherit it.
- **#106** Portal surfaces inherit a document-root theme/density instead of a mount-time value; Select, Combobox, and DatePicker follow live light/dark switches, including while open.
- **#96** Toolbar Split/Merge/Refresh/Today/Symbol/Venue/Apply produce observable results; the applied snapshot is stable; focused controls scroll fully into view at 320/390.
- **#97** Settings submit clears on edit, validates name and 1–1000 / 0.5 steps, keeps the error state consistent, and resets defaults.
- **#98** Time filter derives `invalid` from the live start/end range and clears it when corrected by keyboard or inline Calendar.
- **#95** Matrix shows every IconButton/Toggle/ToggleGroup Item variant and size, Combobox disabled/invalid, Switch disabled-off, nested Field, and RTL Switch.
- **#99/#103/#107** Evidence captures real zh/en pages, segments the matrix, adds narrow open overlays/focus/error/forced-color states, and corrects the baseline narrative.

No public props, exports, variants, sizes, density tokens, theme names, or interaction contracts changed.

## Same-scene pairs (123)

Every before image has an after counterpart with the same name after the prefix.

| Group | Count | Route / scene | What it proves |
| --- | --- | --- | --- |
| Component example crops (zh) | 36 | `/components/{slug}/`, both themes | Each published component's documented example renders from package CSS |
| Component pages (zh) | 36 | `/components/{slug}/`, both themes | Full Chinese docs page, states, API, examples |
| Component pages (en) | 18 | `/en/components/{slug}/`, dark | Real English routes; no mislabelled `/components/...` `en` rows |
| Open overlays | 9 | Select / Combobox / DatePicker, zh both themes + en dark | Floating surfaces, selected vs highlighted, and open-state bounds |
| `#controls` section | 12 | `/design-system/` + `/en/design-system/`, both themes × three densities | P0 samples revalidated after shared P1 changes |
| Showcase full pages | 10 | Both languages, compact/default/comfortable, 1280×800, 390/320 | Page-level composition, density, locale, narrow viewport |
| Button loading | 2 | `#controls` loading button, both themes | Width-stable spinner state |

Focus return is **not** inferred from these screenshots. It is asserted by `P1 joined and layered controls keep one boundary and one surface` (Escape returns to the date segment) and `P1 keyboard paths work across toggle group, radio group, calendar, and date picker` (selection closes the grid and restores the segment).

### Representative before / after

| Scene | Before | After |
| --- | --- | --- |
| Button loading | `before-6dc9176/before-6dc9176__button-loading__zh__trading-dark__default__1440x900__state.png` | `after-ee2ae38/after-ee2ae38__button-loading__zh__trading-dark__default__1440x900__state.png` |
| DatePicker | `before-6dc9176/before-6dc9176__date-picker-example__zh__trading-dark__default__1440x900__state.png` | `after-ee2ae38/after-ee2ae38__date-picker-example__zh__trading-dark__default__1440x900__state.png` |
| Select closed | `before-6dc9176/before-6dc9176__select-example__zh__trading-light__default__1440x900__state.png` | `after-ee2ae38/after-ee2ae38__select-example__zh__trading-light__default__1440x900__state.png` |
| Select open | `before-6dc9176/before-6dc9176__select-open__zh__trading-dark__default__1440x900__open.png` | `after-ee2ae38/after-ee2ae38__select-open__zh__trading-dark__default__1440x900__open.png` |
| DatePicker open | `before-6dc9176/before-6dc9176__date-picker-open__zh__trading-dark__default__1440x900__open.png` | `after-ee2ae38/after-ee2ae38__date-picker-open__zh__trading-dark__default__1440x900__open.png` |
| Controls · compact dark | `before-6dc9176/before-6dc9176__design-system-controls__zh__trading-dark__compact__1440x900__section.png` | `after-ee2ae38/after-ee2ae38__design-system-controls__zh__trading-dark__compact__1440x900__section.png` |
| Showcase · light comfortable | `before-6dc9176/before-6dc9176__design-system__zh__trading-light__comfortable__1440x900__full.png` | `after-ee2ae38/after-ee2ae38__design-system__zh__trading-light__comfortable__1440x900__full.png` |

## After-only review scenes (80)

| Scene | Count | What it proves |
| --- | --- | --- |
| `p1-group-actions/inputs/selection` | 12 | #107: each matrix segment runs from its group heading to the last control; no sticky header; variants/sizes are fully visible |
| `p1-compact-toolbar` | 6 zh + 2 en | #96: both languages, both themes, three zh densities |
| `p1-settings-panel` | 6 zh + 2 en | #97: real form states |
| `p1-time-filter` | 6 zh + 2 en | #98: range inputs, inline Calendar, long timezone |
| `p1-settings-error` | 2 | #97: empty-name error state |
| `p1-time-filter-error` | 2 | #98: inverted-range error state |
| `select-narrow` / `combobox-narrow` / `date-picker-narrow` | 24 | #96/#99: 320/390, zh/en, both themes, open overlays inside the viewport |
| `p1-toolbar-focus-end` | 8 | #96/#108: Apply focused at the scroll end at 320/390 |
| `p1-toolbar-focus-edge` | 6 | #108: forward/reverse focus at the scrollport edges; 4px ring inside on all sides |
| `p1-forced-colors` | 2 | #104: light/dark forced-color schemes keep the masked icons |

## Issue-by-issue evidence map

| Issue | Fix | Re-runnable evidence |
| --- | --- | --- |
| #95 | Completed matrix variants/sizes/states and per-component assertions | `after-ee2ae38__p1-group-*`; test `P1 matrix exposes every public variant...` |
| #96 | Toolbar actions, applied snapshot, keyboard scroll, narrow Combobox | `p1-compact-toolbar*`, `select/combobox-narrow`, `p1-toolbar-focus-end`; tests `P1 toolbar actions...`, `P1 toolbar keeps every control...` |
| #97 | Submit/error/quantity/reset consistency | `p1-settings-error*`; test `P1 settings submit result...` |
| #98 | Live range validation through DatePicker and Calendar | `p1-time-filter-error*`; test `P1 time filter reports and clears...` |
| #99 | Correct language metadata, real en pages, full acceptance coverage | This README; both manifests; `mislabeled en = 0` |
| #100 | InputGroup focus ring outside the rounded group | Test `InputGroup keeps a focused action ring visible...` (pixel ring count above/below) |
| #101 | RTL Switch geometry | Test `RTL Switch keeps both thumbs inside the track...` |
| #102 | Null-children icon/name fallback | Test `DatePicker icon fallbacks keep names...`; date-picker unit test |
| #103 | Baseline narrative split and per-anomaly explanation | [Visual-baseline review](#visual-baseline-review-39-files-unchanged) below |
| #104 | Forced-color icons | `p1-forced-colors`; test `forced colors keep Select and DatePicker icons...` |
| #105 | Field label ownership | `p1-group-inputs`; test `nested Field keeps the required marker...`; Field unit test |
| #106 | Live portal theme | Test `open and later overlays follow live theme switches...` |
| #107 | Segmented matrix captures | `p1-group-*` images |
| #108 | Toolbar focus ring room at both scroll edges and bidirectional scroll-into-view | `p1-toolbar-focus-end`, `p1-toolbar-focus-edge`; `P1 toolbar keeps the full focus ring inside the scrollport in 48 bidirectional layouts` |

## Visual-baseline review (39 files, unchanged)

`baseline-review-6dc9176-ee2ae38.md` records per-file pixels, ratio, bbox, diff colors, and scope. The review pass did not add or change any baseline image; the 39 files are the same P1 changes from the previous implementation.

| Category | Files | Explanation |
| --- | --- | --- |
| `toolbar--*` other than loading | 17 | Child Select chevron only (63×18 bbox; the vite-react `toolbar--trading-dark--compact--default` is the 63×15 exception, still the chevron); the Toolbar API is unchanged and P3 owns its full migration |
| `toolbar--trading-dark--compact--loading` | 1 | **Separate button effect**: the 81×25 `Toolbar.Item` changes 2025/2025 pixels because the old “Loading” text becomes a spinner; it is not a Select chevron change |
| `date-picker--company--{compact,default,comfortable}--default` | 3 | Company-theme primary/border colors across the full trigger; icon trigger/clear plus segment/Calendar surface |
| `date-picker--trading-dark--compact--open` | 1 | Open Calendar: selected/today/disabled cells plus the single popover surface |
| `date-picker--trading-dark--comfortable--default` | 1 | Dark comfortable closed trigger/day segments; full-width localized change |
| `date-picker--trading-light--comfortable--default` | 1 | Light comfortable closed trigger/day segments; full-width localized change |
| `button--loading` | 1 | Transparent label + centered spinner; 79×28 size unchanged |
| `select--closed` | 1 | Masked 14px chevron replaces the border glyph |
| `badge--*` (vite-react only) | 1 | 1px fractional bottom-edge antialias in the Vite fixture; no Badge CSS/API changed and the visual-theme Badge baseline is byte-identical |

The six `date-picker` rows flagged `anomaly: yes` are the three company-theme defaults, the dark open state, and the two comfortable defaults listed above. No baseline has a size change.

## Render and consumer coverage

- **Contrast:** `P1 rendered contrast holds...` checks painted primary text and Calendar today; `P1 rendered text, boundaries, and focus keep their contrast floors` checks field description, error text, control boundary, and focus ring in both themes; `tests/architecture/palette-contrast.test.ts` checks the semantic matrix; axe runs on the showcase closed/Dialog-open/Select-open states.
- **Tailwind:** `tests/visual/__screenshots__/vite-react/{button--loading,select--closed,date-picker--*,toolbar--*}.png`.
- **No Tailwind:** `tests/visual/__screenshots__/no-tailwind/{toolbar,date-picker}*.png`.
- **Custom/company theme:** `tests/visual/__screenshots__/company-theme/*` and `tests/browser/overlay-theme.spec.ts` explicit nested-scope probes.
- **Next RSC:** `tests/visual/__screenshots__/next-rsc/{toolbar,date-picker}*.png`.
- **Narrow open overlays:** `select-narrow`, `combobox-narrow`, `date-picker-narrow` after-only scenes at 320/390 in zh/en and both themes; edge focus is also captured in `p1-toolbar-focus-edge`.

## Acceptance mapping for #78

| #78 requirement | Evidence / test |
| --- | --- |
| All 18 components, variants, sizes, states, compositions | `p1-group-*` segments; `P1 matrix renders...`; `P1 matrix exposes every public variant...`; `docs/design/P1-FORMS.md` |
| Both themes × three densities; equal heights/baselines; no double borders/radius/icon drift/clipping/jitter | `design-system-controls*`; `P1 compact toolbar shares one md height...`; `P1 joined and layered controls...`; `p1-group-*` |
| 1440×900 / 1280×800; 320/390 no page overflow; long zh/en | Showcase full pages; `P1 compositions stay inside 320 and 390...`; narrow overlay scenes |
| 4.5:1 text, 3:1 non-text; not color-only; focus-visible; reduced motion | Rendered/palette contrast tests; `P1 reduced motion...`; Calendar today underline |
| Controlled/uncontrolled, keyboard, native forms, disabled/error/locale/custom theme preserved | Existing component suites; docs browser suites; company/no-tailwind/next fixtures |
| Real consumer appearance without docs-only CSS | Published `@xunserver/xui` CSS drives the page; fixture baselines above |
| Before/after screenshots, state matrix, three runnable compositions, verification and known issues | `before-6dc9176/`, `after-ee2ae38/`, this README, `docs/design/P1-FORMS.md` |
| Continue #77 system; overlays/feedback remain P2 | No palette/token changes; #79–#83 untouched |

## Commands and results

Environment: Node 24.21.0, pnpm 11.25.0, Playwright Chromium 140.0.7339.16, DPR 1, reduced-motion reduce, bundled Noto Sans SC. Browser work used `X_PW_PORT_OFFSET=6000`; the evidence server used its own port.

```text
pnpm verify                  -> PASS (872 unit tests, build, typecheck, consumer, pack, contracts, four timezones)
pnpm test:browser            -> PASS (548 passed, 843 skipped)
pnpm docs:check              -> PASS
pnpm test:docs               -> PASS (137 tests)
pnpm test:visual             -> PASS (18 passed, 12 skipped; 39 reviewed baselines, no new drift)
pnpm docs:visual:evidence    -> PASS (19 tests)
pnpm site:check              -> PASS (13 tests, X_SITE_PORT=14194)
```

`site:check` rebuilds the trading-terminal demo with the `/xui/demo/` base. Run `pnpm terminal:build` again before a root-served browser run; that ordering issue caused one discarded local run, not a product failure.

## Reproduce

```bash
pnpm install --frozen-lockfile
pnpm terminal:build
pnpm docs:build

pnpm --filter @xunserver/xui-docs exec vite preview \
  --host 127.0.0.1 --port 43210 --strictPort

# After capture (203 images)
node docs/release/xui-2.0-p1/capture.mjs \
  --base http://127.0.0.1:43210 \
  --out docs/release/xui-2.0-p1/after-<sha> \
  --prefix after-<sha> --sha <sha> --mode after

# Baseline: build/serve 6dc9176, then run this same script from the review-fix
# commit with --mode before.
node docs/release/xui-2.0-p0-fixes/review-baselines.mjs \
  --from 6dc9176 --to <sha> \
  --reason "P1 #78 review follow-up #95-#108" \
  --out docs/release/xui-2.0-p1/baseline-review-6dc9176-<sha>
```

## Known constraints

- Combobox has no public `loading` prop at this SHA; P1 styles query/open/selected/empty states without adding API.
- NativeSelect keeps the platform menu; NumberField keeps native `input[type=number]` semantics and the platform stepper.
- DatePicker closing returns focus to the date segment (existing contract), not the trigger.
- Forced colors cover the masked icons; platform menus and the NumberField stepper remain system-owned.
- `docs/architecture.md` is still absent (recorded in #77); P1 uses the ADRs, design docs, and architecture tests.
- #95–#108 stay open for the original reviewers. No npm publish, release, or #79–#83 work was performed; umbrella #53 stays open.
