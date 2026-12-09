# Phase 13 W1 — Date and Collection Inputs Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add the accepted W1 catalog — `Calendar`, `DatePicker`, `TimePicker`, `MultiSelect`, `TagInput` — plus `Combobox.allowCustomValue` and `MultiSelect.onCreate`, without changing the frozen Core contract. `VirtualizedCombobox` ships as a docs recipe, not a public component.

**Architecture:** Six new public subpaths under `@xui/react` (five component namespaces plus `locale`), each following the existing controlled/uncontrolled, Field, portal, and density conventions with the existing controlled/uncontrolled, Field, portal, and density conventions. Dates are civil `YYYY-MM-DD` strings and times are `HH:mm` strings; no `Date`, timestamp, or date-library type crosses the public boundary. Calendar/DatePicker use a mature calendar/date-field engine behind `internal/engine/adapter.ts`; TimePicker is native-first; MultiSelect extends the Ariakit collection path used by Combobox; TagInput is a native input plus an XUI-owned token list. The existing Combobox remains the only freeform surface (`allowCustomValue`); no `Creatable` or `Freeform` component is added.

**Tech Stack:** React 19.2, TypeScript 5.9 strict (`exactOptionalPropertyTypes`), NodeNext, Vitest 3.2.4 + jsdom, Playwright 1.55, Vite 7.1.12, Ariakit (existing Combobox/collection dependency), native `<input type="time">`, and the approved calendar engine (decision below). No new runtime dependency may ship before the dependency/bundle decision is recorded.

**Spec:** `docs/adr/COMP-002-date-and-free-input-value-contract.md` (Accepted), `docs/adr/DATA-001-datagrid-editing-and-clipboard.md` (Accepted, compatibility only for W1), `docs/roadmap/2026-12-07-phase-13-catalog-expansion.md` W1, `docs/architecture.md` §§13–14, 18.4, 21, 24–28, 43, 54–55, 59, 61, 63–64; ADRs `PRIM-001`–`003`, `COMP-001`, `GRID-001`, `ENG-001`.

## Global Constraints

- No public API change outside the W1 additive surfaces. Existing `Combobox`, `Select`, `Field`, `Popover`, and DataGrid behavior must not change when the new features are unused.
- No `Date`, timestamp, `CalendarDate`, `ZonedDateTime`, Dayjs/date-fns/Temporal type, engine option object, parser, or calendar instance in public props, callbacks, exported types, declaration closure, docs fragments, examples, or `components.json`.
- Values are civil strings. `XuiDate = \`${number}-${number}-${number}\`` (canonical `YYYY-MM-DD`), `XuiTime = \`${number}:${number}\`` (canonical 24-hour `HH:mm`). Runtime utilities validate canonical zero-padded values and real calendar days; public values are never normalized silently.
- `value` and `inputValue` stay separate for every combobox-like part. `onValueChange` fires only on a valid commit. Invalid input never writes `value`.
- Duplicates are never emitted by `MultiSelect` or `TagInput`; exact string equality is the default. Applications normalize before passing values if they need case-insensitive identity.
- Async creation is application-owned. `onCreate` returns `XuiOption | Promise<XuiOption>`; a rejected promise never writes `value`, keeps the pending text, and leaves the chip/tag in `data-loading` with `aria-busy` until the application retries or clears. Freeform Combobox commits custom text on Enter only by default; `commitOnBlur` opts into blur commit.
- `VirtualizedCombobox` is an application-side recipe in W1. It uses the existing `Combobox` contract and a bounded DOM window; no Core virtualization dependency.
- Every new part is server-safe. Stateful leaves are client components; compound namespaces remain importable from a Server Component. No module-top `window`, `document`, `navigator`, `Intl.DateTimeFormat`, or `Date` reads.
- New visual evidence covers trading-dark, trading-light, company × compact, default, comfortable (3 × 3) for every applicable state. Evidence must be unique per component/theme/density/state and must carry computed-style assertions for selected/today/disabled/invalid/creating states.
- Contract freeze is not optional: new subpaths, props, unions, classes, data attributes, tokens, behavior rows, and visual baselines enter the same generated snapshots as the 1.0 catalog. `packages/react/package.json` exports, consumer typecheck, RSC fixture, and packed-artifact gate must all see the new surfaces.
- Do not modify `docs/architecture.md`. Decisions that change the ADR go back to the architecture Bot before code.
- Do not touch mutable git config. Commit with `git -c user.name='xunserver' -c user.email='16137311+xunserver@users.noreply.github.com' commit ...`.
- Do not disable, skip, or `--no-verify` a gate.

## Ratified Decisions (D1–D9)

These decisions were ratified by the owner on 2026-12-08. They amend COMP-002; the locale surface has a short companion ADR.

| # | Decision | Consequence |
| --- | --- | --- |
| D1 | Make `LocaleProvider`/`useLocale` public at `@xui/react/locale`; no per-component `locale` prop. | New public subpath, exports/frozen/docs manifest entry, default locale `en`, SSR-safe (no module-top `navigator`). Companion ADR: `docs/adr/COMP-003-public-locale-surface.md`. |
| D2 | Use React Aria calendar/date-field primitives plus `@internationalized/date`, behind `internal/engine/adapter.ts`. DayPicker is the fallback only if the measured gate fails. | Dependency decision recorded with Apache-2.0 license; no engine types in public declarations; root-only consumers do not pay the date-engine cost; date subpath delta ≤ 40 KB gzip (report first if above). This is the third adapter family (Radix, Ariakit, React Aria); the adapter index names the engine per component. |
| D3 | `DatePicker.Input` is the React Aria segmented date field; no hand-written parser and no digit-stream parser. | Typing fills segments in locale order; a complete display commits only on Enter/blur/paste/calendar selection, never on segment fill or a timer. |
| D4 | Internal `aria-invalid`/`data-invalid` plus optional `onInvalidChange(boolean)`; `Field.invalid` stays application-owned. | Parse failures surface accessibly without creating a second public invalid state. |
| D5 | MultiSelect chips wrap within the trigger; `+N` summary is deferred. | Overflow tests use wrapping at narrow panel widths; summary is a later enhancement. |
| D6 | TagInput commits on Enter; paste splits on newline/comma/tab; a typed comma does not commit. | Comma remains valid inside a tag until Enter/paste tokenization. |
| D7 | `XuiOption = { id: string; label: string; disabled?: boolean; keywords?: readonly string[] }`. | `id` is the committed value, `label` is display text; `onCreate` returns the same shape. |
| D8 | Async creation sets `data-loading` + `aria-busy` from promise return to settle and blocks a second create until settle. | Failure leaves text and recovery to the application; component only owns pending/retry availability. |
| D9 | Freeform Combobox commits custom text on Enter only by default; blur discards uncommitted text. `commitOnBlur?: boolean` (default `false`) opts into blur commit. | Avoids accidental new values in trading UI; Escape/clear behavior unchanged. |

DataGrid editor integration: W1 does **not** ship DatePicker/MultiSelect editor examples or recipes. The components must remain compatible with DATA-001's future `editor` slot (controlled value, no internal row mutation), but the integration and examples belong to G1.

## Public Surface

### New subpaths and root exports

```ts
// packages/react/package.json exports (additive)
"./calendar"     -> ./dist/calendar/index.{js,d.ts}
"./date-picker"  -> ./dist/date-picker/index.{js,d.ts}
"./time-picker"  -> ./dist/time-picker/index.{js,d.ts}
"./multi-select" -> ./dist/multi-select/index.{js,d.ts}
"./tag-input"    -> ./dist/tag-input/index.{js,d.ts}

// root barrel
export { Calendar } from './calendar/index.js'
export { DatePicker } from './date-picker/index.js'
export { TimePicker } from './time-picker/index.js'
export { MultiSelect } from './multi-select/index.js'
export { TagInput } from './tag-input/index.js'
export { LocaleProvider, useLocale } from './locale/index.js'
export type { XuiDate, XuiTime, XuiOption } from './shared/date-types.js'
```

`XuiDate`, `XuiTime`, and `XuiOption` are exported from the root barrel and from each relevant subpath only if the subpath owns the type; the root barrel is authoritative. They are plain types/objects, not engine types.

### Shared public types

```ts
export type XuiDate = `${number}-${number}-${number}`   // canonical YYYY-MM-DD
export type XuiTime = `${number}:${number}`             // canonical 24h HH:mm

export interface XuiOption {
  id: string
  label: string
  disabled?: boolean | undefined
  keywords?: readonly string[] | undefined
}
```

Runtime rules (internal utilities, public tests):
- `isXuiDate` accepts only `/^\d{4}-\d{2}-\d{2}$/`, `Date.UTC` round-trip equality, and proleptic Gregorian validity (leap years included).
- `isXuiTime` accepts only `/^\d{2}:\d{2}$/`, `00–23:00–59`.
- `formatXuiDate`/`parseXuiDate` never use local time-zone conversion. Internal math uses UTC noon or civil arithmetic so DST never changes a day.
- `today` is computed once on mount from the local calendar date (`getFullYear`, `getMonth`, `getDate`) only when `today` is not supplied. SSR tests always pass `today`.

### Calendar

```ts
export interface CalendarRootProps {
  value?: XuiDate | null | undefined
  defaultValue?: XuiDate | null | undefined
  onValueChange?: ((value: XuiDate | null) => void) | undefined
  month?: XuiDate | undefined              // first day of a month
  defaultMonth?: XuiDate | undefined
  onMonthChange?: ((month: XuiDate) => void) | undefined
  min?: XuiDate | undefined
  max?: XuiDate | undefined
  isDateDisabled?: ((date: XuiDate) => boolean) | undefined
  today?: XuiDate | undefined
  disabled?: boolean | undefined
  readOnly?: boolean | undefined
  children?: ReactNode
}

export const Calendar = {
  Root: CalendarRoot,
  Header: CalendarHeader,
  Title: CalendarTitle,
  PrevButton: CalendarPrevButton,
  NextButton: CalendarNextButton,
  Grid: CalendarGrid,
}
```

- `Calendar.Grid` generates weekday headers and day cells from the month. W1 does not expose `Calendar.Weekday` or `Calendar.Day`; custom day rendering needs a later decision.
- DOM: the React Aria calendar props on `Calendar.Root` supply the root role (`application` in the current adapter) and `aria-labelledby` references the Calendar title; `Grid` is `role="grid"`; header row `role="row"` with `columnheader` weekdays; each day cell `role="gridcell"` with roving `tabIndex=0` on the focused day and `tabIndex=-1` on the rest. A day cell's accessible name is the locale-formatted full date; `aria-selected`, `aria-disabled`, `aria-current="date"` for today.
- Data: `data-today`, `data-outside-month`, `data-selected`, `data-disabled`; root `data-disabled`, `data-readonly`.
- Keyboard: Arrow keys move one day; Home/End move to the week start/end (locale week start); PageUp/PageDown move one month; Shift+PageUp/PageDown move one year (if D5 engine supports it; otherwise document as deferred); Enter/Space select; Escape does not clear selection and returns focus to the trigger when composed in DatePicker.
- Month boundaries: outside-month cells are rendered with `data-outside-month` and selectable only when within `min`/`max` and not disabled; the grid never mutates the month just by moving focus unless the focus crosses the boundary, which navigates one month.
- `readOnly` keeps focus/selection visible but prevents commits; `disabled` removes all cells from the tab sequence.
- Controlled `month` only controls the displayed month. In-month keyboard focus stays where the user moves it; crossing a month boundary calls `onMonthChange` once and clamps focus to the current controlled month until the parent updates `month`.

### DatePicker

```ts
export interface DatePickerRootProps {
  value?: XuiDate | null | undefined
  defaultValue?: XuiDate | null | undefined
  onValueChange?: ((value: XuiDate | null) => void) | undefined
  open?: boolean | undefined
  defaultOpen?: boolean | undefined
  onOpenChange?: ((open: boolean) => void) | undefined
  min?: XuiDate | undefined
  max?: XuiDate | undefined
  isDateDisabled?: ((date: XuiDate) => boolean) | undefined
  today?: XuiDate | undefined
  name?: string | undefined
  form?: string | undefined
  disabled?: boolean | undefined
  readOnly?: boolean | undefined
  required?: boolean | undefined
  invalid?: boolean | undefined
  onInvalidChange?: ((invalid: boolean) => void) | undefined
  children?: ReactNode
}

export const DatePicker = {
  Root: DatePickerRoot,
  Input: DatePickerInput,
  Trigger: DatePickerTrigger,
  Content: DatePickerContent,
  Clear: DatePickerClear,
}
```

- `DatePicker.Content` renders the calendar surface internally (using Calendar parts and the root value/month state). It accepts the unified floating props from COMP-001: `side`, `align`, `distance`, `alignmentOffset`, `keepInView`, `viewportPadding`, `onDismiss`.
- `DatePicker.Input` is the segmented date field (D3). The engine's segments are the only editable text: DatePicker has **no** `inputValue` / `defaultInputValue` / `onInputValueChange` channel and no free-form text parser. Whatever the user types is the segment display; `value` is the committed date. `DatePicker.Trigger` is a button with `aria-haspopup="dialog"`, `aria-expanded`.

#### DatePicker keyboard input contract

Use the engine's native per-segment behavior. Do **not** add a `beforeinput` digit accumulator, an 8-digit stream parser, MMDDYYYY/YYYYMMDD guessing, short-year heuristics, or an expected-segment tracker.

Supported:

- Type digits into the focused segment; a completed segment auto-advances to the next segment in **locale order**.
- Start at any segment; the typed order is that segment and the segments after it in locale order. There is no reordering.
- Navigate segments with pointer, ArrowLeft/ArrowRight (direction-aware), Tab/Shift+Tab.
- Paste a complete ISO `YYYY-MM-DD` date; validate it and set the engine value.
- Pick a day in the calendar popup.
- Escape restores the display to the last committed value.

Unsupported and documented in `docs/components/date-picker.md` (and its `docs/components/en/` mirror):

- An arbitrary-start continuous 8-digit stream reordered into MMDDYYYY or YYYYMMDD.
- MMDDYYYY/YYYYMMDD guessing when the segment order does not match the locale.
- Short/partial years as committed values (for example `202`, `26`).
- In an M/D/Y locale (en-US), starting at the year segment and typing `YYYYMMDD` continuously: after the year fills, there is no next segment, so the remaining digits are treated as a new year entry. Type the year, then navigate to month/day, or paste a complete ISO date.

Commit rules (deterministic; typing speed must not change the result):

1. **The visible segments are the only source of truth.** The display is a *commit candidate* when month/day/year are all filled and the candidate is a real, allowed date (`min`/`max`/`isDateDisabled`). A candidate never commits by itself.
2. **`onValueChange` fires only on an explicit end-of-input signal**:
   - Enter with a complete, valid display;
   - focus leaving the whole field (blur) with a complete, valid display;
   - paste of a complete ISO date;
   - selecting a calendar day;
   - clear (`value = null`), and an external controlled `value` change.
3. **No timer, debounce, settle delay, or any other clock-based rule may decide a commit**, and a segment filling must never emit. This is why an unsupported digit order cannot produce a wrong date: no end signal, no commit.
4. **A partial or invalid display never writes `value` and never emits.** It keeps the typed text, sets internal invalid (`onInvalidChange(true)`), and leaves the hidden form input at the last committed value.
5. **Editing a committed date does not emit.** Backspace/Delete/arrow keys/typing change the display only; `value` keeps the last committed date, the display may temporarily differ from it, and invalid is reported until the display is complete and valid again. Escape restores the display to the committed value.
6. **The emitted date always equals the date parsed from the visible segments at emit time**; there is no fallback candidate.
7. **Native form:** one hidden input with `name`/`form` carries the last committed canonical string (empty when nothing is committed), never an uncommitted display. A typed date reaches the form because Enter or blur commits it first; unmounting without blur does not flush (documented).

Selecting a calendar day writes the same value and updates the segments; the popup closes and focus returns to the input. DatePicker root uses `Field` context for label/description/error, `aria-invalid`, `aria-describedby`, `required`, `disabled`; no duplicate visible label.

#### DatePicker input test matrix

All cases use real keyboard events in a browser (`page.keyboard.type` and single `press`), not synthetic `beforeinput` dispatch. jsdom tests may use `input` events but must not substitute for the browser matrix.

Dimensions:

```text
controlled / uncontrolled
start segment: month / day / year
typing order: locale order / YYYYMMDD / DDMMYYYY
speed: continuous / 40ms / 250ms / 500ms per key
end signal: Enter / blur / paste / calendar selection / clear
locale: en-US (M/D/Y), ja-JP (Y/M/D), de-DE (D.M.Y)
```

The 250ms and 500ms rows exist because a timer-based commit used to pass the 0/40ms rows and fail these; the end-signal rule must produce identical results at every speed.

Required cases:

| Locale | Start | Typed | Expected |
| --- | --- | --- | --- |
| en-US | month | `03212026` at 0/40/250/500ms | zero `onValueChange` while typing; Enter commits `2026-03-21` exactly once; blur commits it exactly once; hidden input matches after commit |
| en-US | month | `20260321` at 0/40/250/500ms | zero `onValueChange` at every speed; no emit on Enter/blur while the display is partial or invalid; never `6032-02-02` |
| en-US | day | `21032026` | no emit without an end signal; no wrong date on Enter/blur |
| en-US | year | `20260321` | no wrong commit at any speed; documented unsupported year-first continuous stream |
| ja-JP | year | `20260321` at 0/40/250/500ms | Enter commits `2026-03-21` exactly once |
| de-DE | day | `21032026` at 0/40/250/500ms | Enter commits `2026-03-21` exactly once |
| any | any | partial month/day/year | no `value`, hidden input at the last committed value (empty when none), invalid per policy; Enter does not commit |
| any | committed `2026-03-21` | Backspace / Delete in the day segment | no emit; `value` stays `2026-03-21`; display invalid; hidden input stays `2026-03-21` |
| any | committed `2026-03-21` | ArrowUp / ArrowDown in a segment | no emit; `value` unchanged |
| any | any | paste valid / nonexistent / min-max / disabled | valid commits; invalid never writes `value` |
| any | any | clear, then type and Enter | `null` then the new date, one call each |
| controlled | any | typing while the parent value is unchanged | no reset, no focus jump; external value changes update the segments |
| form | any | type a complete date, press Enter inside a `<form>` | FormData carries the date exactly once, on submit |
| form | any | type a complete date, click the submit button (blur) | FormData carries the date exactly once |

Invariant (must be asserted for every case):

- Without an end signal there is **zero** `onValueChange`, for every start segment, digit sequence, and speed.
- Every emitted payload equals the date parsed from the visible month/day/year segments at emit time; an incomplete or invalid display never emits.
- After a commit, editing without an end signal leaves `value` and the hidden input unchanged.
- No digit sequence, regardless of start segment, speed, or order, may fall back to another candidate. A property/random test runs each start segment × 0–10 random digits × 0/40/250/500ms, asserts zero emits before an end signal, and then asserts either no emit or emitted === visible-segment date.
- Never submit a date that differs from the visible segments.

Timezone: run the matrix (or at least the en-US month-start, ja-JP year-start, and de-DE day-start cases) under `TZ=UTC`, `Asia/Shanghai`, `Europe/Berlin`, and `America/New_York`.

### TimePicker

```ts
export interface TimePickerRootProps {
  value?: XuiTime | null | undefined
  defaultValue?: XuiTime | null | undefined
  onValueChange?: ((value: XuiTime | null) => void) | undefined
  inputValue?: string | undefined
  defaultInputValue?: string | undefined
  onInputValueChange?: ((value: string) => void) | undefined
  min?: XuiTime | undefined
  max?: XuiTime | undefined
  step?: number | undefined                 // seconds, default 60
  name?: string | undefined
  form?: string | undefined
  disabled?: boolean | undefined
  readOnly?: boolean | undefined
  required?: boolean | undefined
  invalid?: boolean | undefined
  onInvalidChange?: ((invalid: boolean) => void) | undefined
}
```

- Parts: `TimePicker.Root`, `TimePicker.Input` (native `<input type="time">`), `TimePicker.Clear`. Native-first per ARCH-008; no popup.
- Value is always 24-hour `HH:mm`; the browser may display 12-hour according to locale. `step` is forwarded to the native input; canonical value still minutes in W1 (seconds in `step` are accepted only if the engine can represent them; otherwise reject with invalid—open question if the owner wants seconds).
- Invalid/incomplete native values do not commit; blur/Enter validates canonical format and min/max. Clear sets null.
- Form: one hidden input or the native input itself carries `name`; choose one and test FormData exactly once.

### MultiSelect

```ts
export interface MultiSelectRootProps {
  value?: readonly string[] | undefined
  defaultValue?: readonly string[] | undefined
  onValueChange?: ((value: string[]) => void) | undefined
  inputValue?: string | undefined
  defaultInputValue?: string | undefined
  onInputValueChange?: ((value: string) => void) | undefined
  open?: boolean | undefined
  defaultOpen?: boolean | undefined
  onOpenChange?: ((open: boolean) => void) | undefined
  onCreate?: ((input: string) => XuiOption | Promise<XuiOption>) | undefined
  disabled?: boolean | undefined
  readOnly?: boolean | undefined
  required?: boolean | undefined
  invalid?: boolean | undefined
  onInvalidChange?: ((invalid: boolean) => void) | undefined
  name?: string | undefined
  form?: string | undefined
  children?: ReactNode
}

export const MultiSelect = {
  Root: MultiSelectRoot,
  Trigger: MultiSelectTrigger,
  Input: MultiSelectInput,
  Value: MultiSelectValue,
  Content: MultiSelectContent,
  Item: MultiSelectItem,
  Chip: MultiSelectChip,
  ChipRemove: MultiSelectChipRemove,
  Empty: MultiSelectEmpty,
  Clear: MultiSelectClear,
}
```

- `value` is ordered ids; `inputValue` is the search text. `MultiSelect.Value` renders selected chips by default; `Chip`/`ChipRemove` are optional render overrides. `ChipRemove` has an accessible name `Remove <label>`.
- `Trigger` contains the input and chips, `aria-haspopup="listbox"`, `aria-expanded`; `Content` is a listbox with option `aria-selected`; Arrow keys move the active option, Enter/Space toggles, Backspace at empty input removes the last chip, Escape closes and returns focus, outside press closes.
- Duplicate values never append; selecting an already-selected value selects/focuses it (or toggles off only when the application opts into removable selection; W1 default toggles on click? **Decision:** clicking a selected item removes it, matching MultiSelect conventions; document in tests).
- `onCreate` is invoked only for a non-empty trimmed input with no exact matching option. During pending: input remains, `data-loading` + `aria-busy` on the pending chip/option, subsequent creates blocked. On resolve: append option.id if not duplicate, clear input, close or keep open per app; on reject: no value write, keep text, `data-invalid` on the create row and `onInvalidChange(true)`; retry allowed.
- Form: one hidden input per selected value with the same `name`, so `FormData.getAll(name)` returns ids in order; `required` fails when empty (native form validation via one hidden input or Field).
- Empty state uses `MultiSelect.Empty`; `data-empty` on content.

### TagInput

```ts
export interface TagInputRootProps {
  value?: readonly string[] | undefined
  defaultValue?: readonly string[] | undefined
  onValueChange?: ((value: string[]) => void) | undefined
  inputValue?: string | undefined
  defaultInputValue?: string | undefined
  onInputValueChange?: ((value: string) => void) | undefined
  separators?: readonly string[] | undefined   // paste-only separators, default ['\n', ',', '\t']
  maxTags?: number | undefined
  allowDuplicates?: boolean | undefined         // default false
  disabled?: boolean | undefined
  readOnly?: boolean | undefined
  required?: boolean | undefined
  invalid?: boolean | undefined
  onInvalidChange?: ((invalid: boolean) => void) | undefined
  name?: string | undefined
  form?: string | undefined
}

export const TagInput = {
  Root: TagInputRoot,
  Input: TagInputInput,
  Tag: TagInputTag,
  TagRemove: TagInputTagRemove,
  Clear: TagInputClear,
}
```

- Commit on Enter for the trimmed pending text; empty text is ignored. Backspace at the start of empty input removes the last tag. Paste splits by `separators`; each non-empty trimmed token is appended in order, duplicates skipped.
- Duplicate exact values are skipped unless `allowDuplicates` is true; `maxTags` blocks further commits (input remains, `data-limit`).
- IME composition: Enter during `compositionstart`/`compositionend` does not commit until composition ends.
- Tags render in `Tag` with `TagRemove` accessible name `Remove <tag>`; root has `data-invalid`, `data-disabled`, `data-readonly`.
- Form: repeated hidden inputs with `name` in value order; `required` empty behavior matches MultiSelect.

### Combobox freeform

Add only:

```ts
export interface ComboboxRootProps {
  // existing props unchanged
  allowCustomValue?: boolean | undefined   // default false
  commitOnBlur?: boolean | undefined      // default false; only meaningful with allowCustomValue
}
```

- When `false`, unmatched text never writes `value` (current behavior).
- When `true`, Enter with no matching option commits `inputValue.trim()` as `value` (raw text, not an option id) and emits `onValueChange(raw)`. Empty trimmed text is ignored. Escape/clear resets both `value` and `inputValue`. Blur discards uncommitted text and keeps the committed `value`; when `commitOnBlur` is `true`, blur with changed text commits the trimmed text instead. Tests pin both defaults and the opt-in.
- A custom value is never inserted into the option list; `aria-activedescendant` stays absent when no option is active. The hidden form value is the committed raw text.
- `allowCustomValue` is additive/minor and must not change the existing Combobox default path.

## Engine and Adapter Boundaries

| Component | Engine | Adapter responsibility | Rejected alternative |
| --- | --- | --- | --- |
| Calendar | React Aria calendar/date primitives (D2) or DayPicker fallback | convert `XuiDate` ↔ internal calendar date; month grid; keyboard/focus; disabled predicate; locale week start | hand-written date grid (ARCH-009) |
| DatePicker | React Aria date field + calendar composition | segment display ↔ value; end-signal commit (no timer); min/max; focus return | free-form text parser; date library types |
| TimePicker | Native `<input type="time">` | canonical 24h conversion; min/max/step validation; form value | React Aria TimeField unless native cannot meet 12/24/locale (D2 revisit) |
| MultiSelect/Creatable | Existing Ariakit collection path | multi-value selection, chips, typeahead, async create state | new engine; TanStack |
| TagInput | Native input + XUI token list | tokenization, dedupe, paste, IME, focus | Ariakit collection engine |
| Freeform | Existing Ariakit Combobox | raw-value policy on top of the existing channel | separate component |
| VirtualizedCombobox | Application recipe | none in Core; docs use TanStack Virtual app-side | Core virtualization dependency without evidence |

Adapter rule: no engine type appears in `.d.ts` closure. The adapter may export internal-only types but the public modules must not re-export them. `@internationalized/date` and `@react-aria/*` types are erased by mapping to `XuiDate`/`XuiTime` before crossing the boundary. `internal/engine/adapter.ts` (or a small index beside it) must make the engine family per component obvious (document it in code comments/README; do not split the adapter without the PRIM revision): `calendar/date-picker -> React Aria`, `multi-select/combobox -> Ariakit`, `dialog/menu/... -> Radix`, `time-picker -> native`.

Dependency/bundle gate (ratified D2):
- React Aria and `@internationalized/date` are Apache-2.0; record the exact packages, versions, and license text in the PR and ADR.
- Incremental gzip size for `@xui/react/calendar` + `@xui/react/date-picker` is measured from a clean consumer and must be ≤ 40 KB. Above that, stop and report before merging; do not silently raise the budget.
- Bundle a Button-only root consumer with the production settings (esbuild, minify, browser, React external). Assert output raw and gzip bytes are within 1 KB (gzip) of the recorded baseline and that the output contains no engine-package names or component/date code markers. Metafile `inputs` are logged only, never a failure condition. Compare a root-only Button consumer against a Button subpath consumer in the same run and tool version; assert raw and gzip deltas are each within 1 KB. Calendar measured delta 0 (1807/890 in this run); its standalone subpath consumer was 24,017 B gzip (inside the 40 KB budget).
- Run this output-byte gate **before Calendar implementation**. If it fails, stop and report: do not add a second adapter file and do not remove date components from the root barrel. A PRIM revision is required for a family split; see the clarification in `PRIM-001`.

## State, DOM, and Accessibility Contract

Common:
- `open`/`defaultOpen`/`onOpenChange` for popup components; `value`/`defaultValue`/`onValueChange`; `inputValue`/`defaultInputValue`/`onInputValueChange` where text exists.
- `disabled`, `readOnly`, `required`, `invalid` (where applicable) use Field context defaults; root sets `data-disabled`, `data-readonly`, `data-invalid`, `aria-disabled`, `aria-invalid`, `aria-required`.
- Effective invalid is `external invalid / Field.invalid OR internal parse/create invalid`. `onInvalidChange` reports only internal validity, never writes `value`, and never overrides Field. It is declared on DatePicker, TimePicker, MultiSelect, and TagInput wherever internal invalid can occur.
- IDs: generate deterministic `useId`-based ids; label/description/error wiring via Field context; no duplicate ids in SSR/hydration.
- Live announcements: month change and async create success/failure use a polite `aria-live` region owned by the component; failure also exposes text through `Field.Error`/application, not only a color.
- Focus: popup opens move focus per APG (combobox keeps input focus; calendar grid moves to selected/today; closing returns focus to trigger/input). Disabled controls are removed from tab order.
- RTL/direction: W1 has no direction provider or RTL mirroring. `LocaleProvider` supplies a BCP 47 tag only. Record RTL and horizontal-key mirroring as a W1 gap for a later ADR; do not invent `data-xui-direction` or a DirectionProvider.

Keyboard tables:

| Surface | Keys |
| --- | --- |
| Calendar grid | Arrows ±1 day/±1 week; Home/End week; PageUp/PageDown month; Shift+PageUp/PageDown year (if supported); Enter/Space select; Escape return focus (in DatePicker) |
| DatePicker input | Arrow keys move segments; Up/Down change segment; Enter commits; Escape reverts and closes; Alt+ArrowDown opens calendar (if engine supports); Tab moves to trigger/clear |
| TimePicker | Native time input keyboard; Enter/blur commit; Escape reverts; Up/Down per browser |
| MultiSelect | ArrowDown/Up active option; Enter/Space toggle; Home/End first/last; Backspace remove last chip at empty input; Escape close; Tab leaves; typeahead filters |
| TagInput | Enter commit; Backspace remove last at start; ArrowLeft/Right move caret; paste splits; Escape clears input only (not tags) |
| Combobox freeform | Existing combobox keys; Enter commits matching option or raw text when allowed; Escape clears open state and reverts text/value per decision |

## Implementation Tasks

### PR Sequencing

Each component lands as its own reviewable PR in this order: locale subpath → Calendar → DatePicker → TimePicker → MultiSelect → TagInput → Combobox freeform and MultiSelect creation (one or two PRs as the owner prefers) → VirtualizedCombobox recipe. Every PR carries unit + real-keyboard browser tests, 3×3 theme/density visual evidence, axe 0 plus explicit keyboard/ARIA tests, contract snapshot updates, docs fragment/examples, packed/RSC verification, and a `@xui/react` minor changeset. Wait for CI green before handing each PR over.

### Task 0 — Public locale subpath and ADR

Files: `docs/adr/COMP-003-public-locale-surface.md`, `packages/react/src/locale/*`, `packages/react/src/internal/context/locale.tsx`, exports/barrel, tests.

- [ ] COMP-003 is Accepted (architecture confirmed 2026-12-08); records the promotion, minimal surface (`LocaleProvider`, `useLocale`), client-component/`useLocale` split, default `'en'`, SSR/no-`navigator` rule, no direction, and why per-component `locale` is rejected.
- [ ] Tests: default `'en'`, provider override, SSR render without `navigator`, no module-top browser global, locale used by a fake date formatter.
- [ ] Add `./locale` export, root barrel, docs fragment, frozen snapshot, consumer typecheck.
- [ ] Commit `feat(locale): expose the locale provider as a public subpath`.

### Task 1 — Civil date/time primitives (internal + public types)

Files: `packages/react/src/internal/date/civil.ts`, `packages/react/src/shared/date-types.ts`, tests `tests/components/civil-date.test.ts`.

- [ ] Test first: valid/invalid `XuiDate`/`XuiTime`, leap day, month ends, year bounds, canonical formatting, no local timezone shift, `today` injection, `Date.UTC` round trip.
- [ ] Implement `isXuiDate`, `isXuiTime`, `parseXuiDate`, `formatXuiDate`, `addDays`, `startOfWeek`, `endOfWeek`, `startOfMonth`, `addMonths`, `compareXuiDate`; internal only except public aliases.
- [ ] Export `XuiDate`, `XuiTime`, `XuiOption` from the root and document them in fragments.
- [ ] Run `pnpm vitest run tests/components/civil-date.test.ts`; commit `feat(date): add civil date and time primitives`.

### Task 2 — Calendar

Files: `packages/react/src/internal/calendar/*`, `packages/react/src/calendar/calendar.tsx`, `calendar/index.ts`, engine adapter entry; tests `tests/components/calendar.test.tsx`.

- [ ] Write failing tests for controlled/uncontrolled value/month, today, min/max, disabled predicate, outside-month, month navigation, locale week start, leap day, SSR (`today`), readOnly/disabled, form hidden value, and ARIA roles/names.
- [ ] Implement `CalendarRoot` and parts; use the adapter/engine; default grid renders 6 weeks or the minimal weeks needed consistently (pin month length behavior in tests).
- [ ] Keyboard tests: arrows, Home/End, PageUp/PageDown, Enter/Space, focus roving, focus return in composed DatePicker.
- [ ] Add `data-*` states and class names; no engine names in DOM.
- [ ] Run component tests; commit `feat(calendar): add an accessible civil-date calendar`.

### Task 3 — DatePicker

Files: `packages/react/src/internal/date-picker/*`, `packages/react/src/date-picker/*`; tests `tests/components/date-picker.test.tsx`, browser `phase-13-w1.spec.ts`.

- [ ] Test typing partial/valid/invalid, end-signal commits only (Enter/blur/paste/calendar, no segment-fill and no timer), Escape revert, clear, calendar selection updating segments, open/Escape/focus return, min/max/disabled, readOnly/disabled, form value, IME composition, controlled value.
- [ ] Implement root/input/trigger/content/clear using Calendar and the existing Popover/floating vocabulary.
- [ ] Test the popup inside Dialog/Drawer (the #37/#39 modal host path) and outside a modal.
- [ ] Commit `feat(date-picker): compose a calendar with a segmented date field`.

### Task 4 — TimePicker

Files: `packages/react/src/time-picker/*`; tests `tests/components/time-picker.test.tsx`.

- [ ] Test native input canonical value, 12/24 display independence, min/max/step, invalid/partial, clear, form, readOnly/disabled.
- [ ] Implement native-first parts; no popup.
- [ ] Commit `feat(time-picker): add a native-first civil time input`.

### Task 5 — Combobox `allowCustomValue`

Files: `packages/react/src/combobox/combobox.tsx`, internal controls; tests `tests/components/combobox.test.tsx`, browser.

- [ ] Test false default (unmatched text never commits), true raw commit, trim/empty, option match priority, Escape/clear, form value, controlled value/inputValue, async? (none), and no option-list mutation.
- [ ] Implement additive prop; preserve the existing hidden input and ARIA.
- [ ] Commit `feat(combobox): allow an explicit custom value`.

### Task 6 — MultiSelect and `onCreate`

- [ ] Test multi values, controlled/uncontrolled, duplicate selection, remove/toggle, filtering, empty, overflow/wrap, form repeated values, keyboard, focus return, readOnly/disabled, IME.
- [ ] Test `onCreate` success (append id once), duplicate create (select existing), pending (`data-loading` + `aria-busy`, blocked second create), rejection (no value, text kept, retry), async order.
- [ ] Implement with the Ariakit collection adapter; no separate Creatable component.
- [ ] Commit `feat(multi-select): add multi-value selection and application-owned creation`.

### Task 7 — TagInput

- [ ] Test Enter commit, empty ignore, Backspace remove, paste separators, duplicates, maxTags, IME, readOnly/disabled, form repeated values, accessible remove names.
- [ ] Implement native input + token list; no collection engine.
- [ ] Commit `feat(tag-input): add a token input with explicit commit and paste rules`.

### Task 8 — Docs, examples, and VirtualizedCombobox recipe

- [ ] Add fragments `docs/components/{calendar,date-picker,time-picker,multi-select,tag-input}.md` with frontmatter, public parts, props, typeShapes (`XuiDate`, `XuiTime`, `XuiOption`, component props), a11y, theming, examples.
- [ ] Add compiled examples: calendar basic/today/disabled/outside-month; date-picker empty/partial/invalid/open/clear; time-picker 12/24; multi-select selected/filter/create-pending/create-failed; tag-input basic/paste/dedupe; combobox custom.
- [ ] Add `docs/components/examples/virtualized-combobox/` recipe docs (10,000 items, TanStack Virtual app-side) with a bounded-DOM browser test; no Core dependency.
- [ ] `pnpm docs:build` and `pnpm docs:check` must be clean; update `components.json` count and llms guide.

### Task 9 — Visual evidence 3 × 3

- [ ] Add probes to `fixtures/vite-react`, `no-tailwind`, `company-theme`, `visual-theme`, and `next-rsc` (server-safe markup).
- [ ] Capture states across 3 themes × 3 densities:
  - Calendar: default, today, selected, disabled, outside-month, min/max.
  - DatePicker: empty, partial, valid, invalid, open, clear, disabled, readOnly.
  - TimePicker: empty, valid, invalid, 12h/24h, disabled, readOnly.
  - MultiSelect: closed, open, selected, empty, filter, overflow, creating, failed, disabled, readOnly.
  - TagInput: empty, tags, pending, invalid, duplicate, overflow, disabled, readOnly.
  - Combobox freeform: open unmatched, custom committed.
- [ ] Add computed-style assertions for selected/today/disabled/invalid/creating; run `pnpm test:visual`; record new baseline count.

### Task 10 — Contract freeze, docs manifest, packaging, RSC

- [ ] Add exports and root barrel entries; update `packages/react/package.json` exports and consumer/packed subpath lists.
- [ ] Run `pnpm docs:build`, `pnpm contracts:update`; update `tests/contracts/frozen-{exports,props,css,tokens,visual}.json` and `frozen-behavior.md`; add `tests/architecture/phase-13-w1-contract.test.ts` assertions for new subpaths/value types/no engine names.
- [ ] Update Phase 11 contract tests’ expected counts: Core component families 45→50, manifest entries 46→52 (five components + LocaleProvider utility), react subpaths 45→51 (five components + locale). Update release consumer imports.
- [ ] Add Next RSC probe for each namespace: server render static parts; hydrate interactive parts; no page errors; assert no browser globals at module top.
- [ ] `pnpm verify`, `pnpm verify:release`; packed consumer imports all six subpaths and typechecks; report bundle delta.

### Task 11 — Final gates

- [ ] `pnpm verify`, `pnpm test:browser`, `pnpm test:visual`, `pnpm bench:data-grid:check`, `pnpm verify:release`.
- [ ] Report the measured incremental gzip size for the date subpaths and the root-only import check.
- [ ] Axe: 0 violations for every new component in dark/light/company, open and closed states, including inside Dialog/Drawer; RTL/reduced-motion/forced-colors where feasible.
- [ ] Update changeset/PR with public API, dependency, bundle, visual baseline count, and any D-decisions left open.

## Test Inventory

| Area | Test file | Required cases |
| --- | --- | --- |
| Locale | `tests/components/locale.test.tsx` | default `en`, provider override, SSR/no `navigator` |
| Civil math | `tests/components/civil-date.test.ts` | leap day, month ends, canonical, timezone, today injection |
| Calendar | `tests/components/calendar.test.tsx` | controlled/uncontrolled, min/max, disabled, outside-month, locale, keyboard, SSR |
| DatePicker | `tests/components/date-picker.test.tsx`, `tests/browser/date-picker-input.spec.ts` | partial/valid/invalid, end-signal commits only, clear, popup focus, modal nesting, form; real-keyboard matrix (controlled × start segment × order × 0/40/250/500ms speed × end signal; en-US/ja-JP/de-DE) and the visible-segment invariant |
| TimePicker | `tests/components/time-picker.test.tsx` | 12/24 display, canonical value, min/max/step, invalid, form |
| Combobox custom | `tests/components/combobox.test.tsx` | default false, raw commit, trim/empty, option priority, clear/escape |
| MultiSelect | `tests/components/multi-select.test.tsx` | values, duplicates, remove, filter, overflow, form, create success/pending/fail/retry |
| TagInput | `tests/components/tag-input.test.tsx` | separators, paste, dedupe, max, IME, remove names, form |
| Browser interactions | `tests/browser/phase-13-w1.spec.ts` | APG keyboard, focus return, modal nesting, async create, axe scans |
| Contract | `tests/architecture/phase-13-w1-contract.test.ts` | subpaths, types, no engine names, counts |
| Public props | `tests/consumer/public-props.tsx` | exact keys, rejects `Date`/timestamp/library/engine props |
| RSC | `tests/browser/next-rsc.spec.ts` / fixture | server import/SSR/hydration |
| Visual | `tests/browser/visual.spec.ts` | 3 × 3 matrix + computed-style assertions |
| Packaging | `tests/package-artifact/*`, `pnpm verify:release` | subpaths, declarations, SSR, no engine leakage |

## Gates and Definition of Done

- Public API: six subpaths, root exports, `XuiDate`/`XuiTime`/`XuiOption`, `Combobox.allowCustomValue`, `MultiSelect.onCreate`; no other public change.
- State vocabulary: only `open/value/inputValue/invalid/disabled/readOnly/required` and the documented callbacks; no aliases.
- Values: civil strings; no `Date`, timestamp, or library/engine type in public declarations or docs.
- Behavior: all Task 1–7 tests pass; invalid input never writes `value`; duplicates never emitted; async create failure/retry deterministic.
- A11y: APG keyboard/focus/ARIA for calendar grid, date field, listbox, tags; axe 0 in all themes; screen-reader key paths recorded.
- Visual: 3 × 3 theme/density evidence for every required state; all unique; computed styles asserted.
- Contract: `contracts:check` passes with new snapshots; `components.json`/`llms.txt` regenerated; all subpaths in consumer and packed artifact.
- RSC/packaging: server import/SSR/hydrate passes; public declaration closure has no engine packages; bundle delta recorded.
- Final: `pnpm verify`, `pnpm test:browser`, `pnpm test:visual`, `pnpm bench:data-grid:check`, `pnpm verify:release` all green.

## Out of Scope

- Date ranges, multiple dates, recurrence, time zones, date-time combination, durations, non-Gregorian calendars.
- Core `Creatable`, `Freeform`, or `VirtualizedCombobox` components; only capabilities/recipes.
- Separate date/time package or engine export; DataGrid G2 features (grouping, TreeGrid, dynamic height).
- CommandPalette, Tree, TreeSelect, Menubar, NavigationMenu, HoverCard, FileUploader, ColorPicker, Coachmark, Tour, RichTextEditor.
- Changing frozen semantic tokens; a company-theme gap requires a DS ADR.
