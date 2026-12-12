# XUI 2.0 P1 — actions, inputs, and selection/calendar

**Issue:** [#78](https://github.com/xunserver/xui/issues/78) · **Umbrella:** [#53](https://github.com/xunserver/xui/issues/53)
**Design basis:** [`DESIGN.md`](./DESIGN.md), [`TOKENS.md`](./TOKENS.md), [`COMPONENTS.md`](./COMPONENTS.md), [`MOTION.md`](./MOTION.md), and [ADR DS-005](../adr/DS-005-xui-2-visual-language.md).
**Baseline for this migration:** `6dc91762f2f0da49fa1593824bad244e6c8302b5` (the P0 merge, PR #84).

P1 does not introduce a palette, type scale, radius, density, or motion scale. It applies the P0 control recipe to the 18 published basic action/form components and proves the result with the same public theme entry, the same docs build, and browser evidence.

## 1. Component breakdown

### 1.1 Actions

| Component | Public source | Depends on | Variants / sizes | States covered | Test entry | Evidence scene |
| --- | --- | --- | --- | --- | --- | --- |
| Button | `packages/xui/src/button/button.tsx` | `--x-control-height-*`, control recipe | `primary/secondary/outline/ghost/danger` × `xs/sm/md/lg` | default, hover, active, focus-visible, disabled, loading, leading/trailing icon, long label | `tests/components/button.test.tsx`, `tests/browser/docs-forms.spec.ts` | `button-example`, `button` page, P1 matrix |
| IconButton | `packages/xui/src/icon-button/icon-button.tsx` | Button size contract | same five variants × four sizes | default, hover, active, focus-visible, disabled, loading, accessible name | `tests/components/icon-button.test.tsx` | `icon-button-example`, P1 matrix |
| ButtonGroup | `packages/xui/src/button-group/button-group.tsx` | Button | horizontal / vertical | shared edges, hover/focus above neighbours, mixed text + icon | `tests/components/button-group.test.tsx` | `button-group-example`, toolbar demo |
| Toggle | `packages/xui/src/toggle/toggle.tsx` | internal toggle control | five variants × four sizes | off, pressed, hover, focus-visible, disabled, `aria-pressed` | `tests/components/toggle.test.tsx` | `toggle-example`, toolbar demo |
| ToggleGroup | `packages/xui/src/toggle-group/toggle-group.tsx` | internal toggle group | single / multiple, horizontal / vertical; Item `primary/secondary/outline/ghost/danger` × `xs/sm/md/lg` | selected, hover, focus, disabled, arrow-key navigation | `tests/components/toggle-group.test.tsx` | `toggle-group-example`, toolbar demo |

### 1.2 Inputs

| Component | Public source | Depends on | Variants / sizes | States covered | Test entry | Evidence scene |
| --- | --- | --- | --- | --- | --- | --- |
| Input | `packages/xui/src/input/input.tsx` | Field context, control recipe | no variant; `md` shell per density | placeholder, filled, hover, focus-visible, read-only, disabled, invalid, long text | `tests/components/input.test.tsx` | `input-example`, settings panel |
| InputGroup | `packages/xui/src/input-group/input-group.tsx` | Input / Textarea / NumberField | prefix, suffix, addon, action | joined boundary, group focus, invalid, disabled, long content | `tests/components/input-group.test.tsx` | `input-group-example`, P1 matrix |
| Field | `packages/xui/src/field/field.tsx` | Field context | default, group | required marker, description, error, disabled, invalid + focus | `tests/components/field.test.tsx` | `field-example`, settings panel |
| Textarea | `packages/xui/src/textarea/textarea.tsx` | Field context, control recipe | rows, resize | placeholder, focus, invalid, read-only, disabled, long text, scroll | `tests/components/textarea.test.tsx` | `textarea-example`, settings panel |
| NumberField | `packages/xui/src/number-field/number-field.tsx` | native `input[type=number]` | native min/max/step | filled, negative, decimal, long value, read-only, disabled, invalid, platform stepper | `tests/components/number-field.test.tsx` | `number-field-example`, settings panel |

### 1.3 Selection and calendar

| Component | Public source | Depends on | Variants / sizes | States covered | Test entry | Evidence scene |
| --- | --- | --- | --- | --- | --- | --- |
| Checkbox | `packages/xui/src/checkbox/checkbox.tsx` | internal checkbox control, Field context | fixed 18px | unchecked, checked, indeterminate, hover, focus-visible, disabled, invalid, multi-line label | `tests/components/checkbox.test.tsx` | `checkbox-example`, settings panel |
| RadioGroup | `packages/xui/src/radio-group/radio-group.tsx` | internal radio control, Field context | horizontal / vertical | checked, unchecked, hover, focus, disabled, invalid, arrow-key navigation | `tests/components/radio-group.test.tsx` | `radio-group-example`, settings panel |
| Switch | `packages/xui/src/switch/switch.tsx` | internal switch control, Field context | fixed 36×20 | off, on, hover, focus-visible, disabled on/off, invalid, reduced motion | `tests/components/switch.test.tsx` | `switch-example`, settings panel |
| Select | `packages/xui/src/select/select.tsx` | internal select engine, Field context | no size; `md` trigger | closed, open, selected, highlighted, selected + focused, disabled, invalid, long value, scroll | `tests/components/select.test.tsx`, `tests/browser/docs-showcase.spec.ts` | `select-example`, `select-open`, time filter |
| NativeSelect | `packages/xui/src/native-select/native-select.tsx` | native `select` | no size; `md` shell | placeholder, selected, focus, disabled, invalid, platform menu | `tests/components/native-select.test.tsx` | `native-select-example`, P1 matrix |
| Combobox | `packages/xui/src/combobox/combobox.tsx` | internal combobox engine, Field context | no variant; no size; `md` input | closed, open, query, selected, highlighted, empty result, disabled, invalid, long text | `tests/components/combobox.test.tsx` | `combobox-example`, `combobox-open`, toolbar demo |
| Calendar | `packages/xui/src/calendar/calendar.tsx` | internal calendar engine, Locale | inline month | selected, today, outside month, disabled, hover, focus-visible, controlled month, locale | `tests/components/calendar.test.tsx`, `tests/browser/docs-forms.spec.ts` | `calendar-example`, time filter |
| DatePicker | `packages/xui/src/date-picker/date-picker.tsx` | Calendar + Popover + Field context | no size; `md` shell | segments, open, invalid, disabled, read-only, focus return, long locale, edge placement | `tests/components/date-picker.test.tsx`, `tests/browser/date-picker-input.spec.ts` | `date-picker-example`, `date-picker-open`, time filter |

## 2. Dependency order

```text
semantic tokens + density tokens
  └─ shared control recipe (height, border, focus ring, disabled/invalid)
      ├─ Button ─ IconButton ─ ButtonGroup ─ Toggle ─ ToggleGroup
      ├─ Field context ─ Input ─ Textarea ─ NumberField ─ InputGroup
      ├─ Field context ─ Checkbox ─ RadioGroup ─ Switch
      └─ overlay engine ─ Select ─ NativeSelect ─ Combobox
                         └─ Popover ─ Calendar ─ DatePicker
```

Rules enforced by this order:

- Field context is the only id/ARIA wiring layer; controls do not invent their own labels.
- Select, Combobox, Calendar, and DatePicker keep their existing engines; P1 only changes the published CSS and the DatePicker trigger/clear presentation.
- NativeSelect and NumberField keep native semantics; their menus/steppers remain platform-owned.
- No Core component reads a trading/market token.

## 3. Density and height contract

| Component | `compact` | `default` | `comfortable` |
| --- | --- | --- | --- |
| Button / IconButton / Toggle / ToggleGroup (md) | 28 | 32 | 36 |
| Input / InputGroup / Textarea (single line) / NumberField | 28 | 32 | 36 |
| Select trigger / Combobox input / DatePicker shell | 28 | 32 | 36 |
| Select / Combobox item min-height | 28 | 32 | 36 |
| Calendar day min-height | 28 | 32 | 36 |
| Checkbox / Radio | 18 | 18 | 18 |
| Switch | 36×20 | 36×20 | 36×20 |

The compact toolbar uses the same `md` control height for every sibling, so the row shares one baseline. Size (`xs/sm/md/lg`) stays independent of density.

## 4. Three real composition examples

All three live on `/design-system/` and `/en/design-system/` inside `#compositions` (`data-testid="p1-composition-demos"`), use the published package CSS, and are interactive.

1. **Compact toolbar** (`data-testid="p1-compact-toolbar"`): ButtonGroup, IconButton, Toggle, ToggleGroup, Combobox, Select, and a primary Button. Verifies equal `md` heights, text baseline, icon centering, and joined seams. The row scrolls internally below 520px so the page never overflows.
2. **Settings panel** (`data-testid="p1-settings-panel"`): a real `noValidate` form with Field + Input, Textarea, NumberField, Checkbox, RadioGroup, and Switch. Shows default, filled, required, error, read-only, and disabled states; submit reports a status without navigation.
3. **Time filter** (`data-testid="p1-time-filter"`): two DatePickers, a long bilingual timezone Select, an invalid DatePicker with Field.Error, and an inline Calendar sharing the selected end date. Exercises open overlays, keyboard selection, disabled dates, long zh/en labels, and error state.

The full 18-component state matrix is `data-testid="p1-component-matrix"`.

## 5. Visual and behavioral changes in this issue

- Button loading now renders a layout-stable spinner while the label stays in layout; reduced motion keeps a static busy ring.
- Select uses a 14px masked chevron instead of a CSS border glyph; the chevron rotates when open. Invalid + focused keeps the danger border and the focus ring.
- InputGroup clips its rounded boundary, keeps one border, and keeps invalid + focused signals independent.
- Combobox items follow the same density min-height as Select items; hover, keyboard highlight, selected tint/check, and disabled are independent.
- Calendar `today` uses the focus-ring color plus an underline, so it clears 4.5:1 text contrast and is not color-only. Selected hover no longer hard-codes black.
- DatePicker trigger and clear default to 14px icons with accessible names (`Open calendar`, `Clear`); consumers can still pass text children. The popover shell no longer adds a second border/shadow around the Calendar.
- NumberField exposes the platform stepper with a compact, always-identifiable treatment and keeps tabular numerals.
- Field renders a required marker from `Field.Root required` without changing the public API; the marker follows the label's own Field context, including nested and wrapped labels.
- Switch uses logical thumb travel in RTL so both states stay inside the track.
- DatePicker trigger and clear use one `children == null` fallback for both the icon and the accessible name.
- Portal scope inherits a document-root theme/density instead of pinning mount-time values, so Select, Combobox, and DatePicker follow a live light/dark switch; explicit nested scopes still travel with the portal.
- Forced colors pin masked Select/DatePicker icons to `CanvasText`.

No public props, exports, variants, sizes, density tokens, theme names, or form semantics changed.

## 6. Evidence

- Capture script: [`docs/release/xui-2.0-p1/capture.mjs`](../release/xui-2.0-p1/capture.mjs).
- Baseline (before): `docs/release/xui-2.0-p1/before-6dc9176/`.
- After: `docs/release/xui-2.0-p1/after-<sha>/`.
- Each directory has `manifest.json` and `SHA256SUMS`; the manifest records route, theme, density, viewport, state, language, pixels, bytes, and SHA-256.
- Same browser settings for every pair: Playwright Chromium, DPR 1, `reducedMotion: 'reduce'`, animations disabled, bundled Noto Sans SC, same viewport/theme/density/state.
- Browser assertions: `tests/browser/docs-forms.spec.ts` (P1 matrix, heights, seams, states, keyboard, narrow viewports, reduced motion) and `tests/browser/docs-showcase.spec.ts` (existing showcase/workbench contracts).

```bash
pnpm docs:build
pnpm --filter @xunserver/xui-docs exec vite preview \
  --host 127.0.0.1 --port 43210 --strictPort
node docs/release/xui-2.0-p1/capture.mjs \
  --base http://127.0.0.1:43210 \
  --out docs/release/xui-2.0-p1/after-<sha> \
  --prefix after-<sha> --sha <sha> --mode after
```

## 7. Review follow-up (#95–#108)

The P1 review opened #95–#108. They stay open for the original reviewers; each fix is verified by the same public docs build.

| Issue | Change | Browser/unit entry |
| --- | --- | --- |
| #95 | Matrix now shows every IconButton/Toggle/ToggleGroup Item variant and size, Combobox disabled/invalid, Switch disabled-off, and all 18 components' representative states | `P1 matrix exposes every public variant, size, and representative state` |
| #96 | Toolbar Split/Merge/Refresh/Today/Symbol/Venue/Apply produce observable results; the applied snapshot is stable; focused controls scroll fully into view at 320/390 | `P1 toolbar actions...`, `P1 toolbar keeps every control keyboard reachable...` |
| #97 | Settings submit clears on edit, validates name and 1–1000 / 0.5 steps, keeps one error at a time, and resets defaults | `P1 settings submit result matches the current validation state` |
| #98 | Time filter derives invalid from the live start/end range and clears it when corrected by keyboard or the inline Calendar | `P1 time filter reports and clears an inverted range...` |
| #99 | Capture metadata uses the real route language; English component pages, open overlays, segmented matrices, narrow overlays, focus/error states, and consumer baselines are recorded | `docs/release/xui-2.0-p1/` |
| #100 | InputGroup no longer clips child focus rings; the joined boundary keeps its corners via first/last-child radii | `InputGroup keeps a focused action ring visible...` |
| #101 | RTL Switch uses `translateX(-1rem)`; checked travel stays inside the track | `RTL Switch keeps both thumbs inside the track...` |
| #102 | DatePicker Trigger/Clear treat `null` and omitted children identically for icon and default name | `DatePicker icon fallbacks keep names when children are null`; date-picker unit test |
| #103 | Baseline README separates Toolbar loading from Select chevrons and explains each DatePicker anomaly | `docs/release/xui-2.0-p1/README.md` |
| #104 | Forced colors keep Select/DatePicker masked icons visible with `CanvasText` and `forced-color-adjust: none` | `forced colors keep Select and DatePicker icons distinguishable` |
| #105 | Required marker is attached by `FieldLabel` from its own context, not an ancestor selector | `nested Field keeps the required marker with its own context`; Field unit test |
| #106 | Root theme/density are inherited by portals instead of captured once | `open and later overlays follow live theme switches...` |
| #107 | Matrix evidence is split into actions/inputs/selection segment crops with no sticky header | Captured `p1-group-*` segments |
| #108 | Toolbar scroll container reserves outline+offset room on every edge and scrolls focused controls fully into view | `P1 toolbar keeps every control keyboard reachable...` |

## 8. Known constraints

- Combobox has no public `loading` prop at this SHA; P1 styles the existing query/open/selected/empty states and does not add API.
- NativeSelect deliberately keeps the platform menu; its closed shell matches the Select trigger, but the open menu is OS-owned.
- Forced colors cover the masked icons; native platform menus and the platform NumberField stepper remain system-owned.
- NumberField keeps native `input[type=number]` behavior; the visible stepper is UA-rendered (Chromium exposes styled spin buttons, Firefox exposes its own). P1 does not wrap the input or change the ref contract.
- Overlay/feedback families outside Select/Combobox/DatePicker remain P2 scope (#79).
