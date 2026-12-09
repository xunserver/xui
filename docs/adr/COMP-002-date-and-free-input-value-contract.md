# COMP-002: Date and free-input value contract

- **Status:** Accepted (Phase 13 W1)
- **Date:** 2026-12-07
- **Phase:** 13 W1 (catalog expansion; post-1.0)
- **Spec:** `docs/architecture.md` §§13, 14, 18.4, 21, 54–55, 63–64; roadmap `docs/roadmap/2026-12-07-phase-13-catalog-expansion.md` W1; ADR `PRIM-003` (Combobox engine), `COMP-001` (floating vocabulary).
- **Supersedes:** none. Amends the deferred boundary in §18.4 by approving the W1 scope, without changing the frozen Core contract.

## Context

§18.4 defers `MultiSelect`, `TagInput`, `Creatable`, `Freeform`, and
`VirtualizedCombobox`; §23 defers `DatePicker`, `Calendar`, and `TimePicker`.
The Phase 13 roadmap promotes the W1 set and requires one decision record before
implementation:

```text
Calendar
DatePicker
TimePicker
MultiSelect
TagInput
Creatable
Freeform
VirtualizedCombobox
```

The existing Core already has the state vocabulary these components need:

- `Select` / `Combobox`: `open` / `defaultOpen` / `onOpenChange`, `value` /
  `defaultValue` / `onValueChange`.
- `Combobox`: a separate `inputValue` / `defaultInputValue` /
  `onInputValueChange` channel.
- `Field`: `invalid`, `aria-invalid`, `data-invalid`, label/description/error.

What is missing is a shared decision on:

1. how a date or time is represented in public values;
2. how free text, selected values, and created values stay separate;
3. what happens on invalid input, duplicates, async creation, and large option
   sets;
4. which behavior engine direction each component takes, without leaking engine
   types (ARCH-010).

## Decision

Ratified on 2026-12-07. The rules below are the accepted W1 contract.

1. **Date/time values are civil ISO strings.** `YYYY-MM-DD` for dates and
   `HH:mm` for times. `Date`, timestamps, and third-party date-library types are
   rejected. The format is serializable, RSC-friendly, and has no time-zone
   ambiguity.
2. **Freeform and Creatable are capabilities, not separate components.**
   `Freeform` is `Combobox.allowCustomValue`; `Creatable` is
   `MultiSelect.onCreate`; `TagInput` is independent. `VirtualizedCombobox`
   ships as an application recipe first; a Core component requires bundle-size
   evidence.
3. **Async creation is application-owned.** The application decides identity,
   success, and failure; a failed creation never writes `value`.

### 1. State vocabulary stays the existing one

No new state names. Every W1 component uses the §13 vocabulary:

```text
open / defaultOpen / onOpenChange
value / defaultValue / onValueChange
inputValue / defaultInputValue / onInputValueChange   (combobox-like parts)
invalid / disabled / readOnly / required
```

- `MultiSelect` and `TagInput` use `value: string[]`,
  `defaultValue: string[]`, `onValueChange(value: string[])`.
- `Calendar` and `DatePicker` use `value: string | null`,
  `defaultValue: string | null`, `onValueChange(value: string | null)`.
- `TimePicker` uses `value: string | null` with the same callbacks.
- Combobox-like inputs keep the separate `inputValue` channel. `value` is the
  committed selection; `inputValue` is the editable text. The two never merge
  into one prop.

No aliases such as `selectedDates`, `text`, `search`, or `modelValue`.

### 2. Dates are civil strings, not `Date`, timestamps, or library types

Public values:

```ts
type XuiDate = `${number}-${number}-${number}`   // ISO 8601 civil date, YYYY-MM-DD
type XuiTime = `${number}:${number}`             // 24-hour HH:mm
```

- `Calendar` / `DatePicker` values are `XuiDate | null`.
- `TimePicker` values are `XuiTime | null`; display may be 12- or 24-hour, but
  the committed value is always 24-hour `HH:mm`.
- `min` / `max` use the same string types. Disabled dates use a predicate
  `isDateDisabled?: (date: XuiDate) => boolean`.
- `Calendar` accepts `today?: XuiDate` so tests and SSR can pin "today";
  otherwise it reads the local date once on mount. It never converts time zones.
- Locale affects formatting and parsing only, through the existing locale
  context. A date value means the same civil day in every time zone; XUI does
  not shift it.
- Date-time combination, time zones, durations, and calendars other than the
  proleptic Gregorian calendar are out of W1. A later ADR decides them.

Third-party date types (`CalendarDate`, `ZonedDateTime`, `Dayjs`, `DateFns`,
`Temporal`) never appear in public props, callbacks, or declaration closures.

### 3. Free input, selection, and creation are separate

| Component | Committed value | Input text | Creation |
| --- | --- | --- | --- |
| `Combobox` (existing) | `value: string` | `inputValue: string` | no |
| `Combobox` freeform mode | `value: string` (selected option id **or** raw text) | `inputValue` | no |
| `MultiSelect` | `value: string[]` | `inputValue` | optional via `onCreate` |
| `TagInput` | `value: string[]` | `inputValue` | the tag itself |
| `VirtualizedCombobox` | same as `Combobox` | same | same |

Rules:

- **Freeform is a Combobox capability, not a new component.** Add
  `allowCustomValue?: boolean` (default `false`) to `Combobox.Root`. When true,
  Enter with no matching option commits the trimmed input as `value` and emits
  `onValueChange(rawText)`. Blur discards uncommitted text and keeps the
  committed value by default; `commitOnBlur?: boolean` (default `false`) opts
  into committing changed text on blur. Escape/clear resets both `value` and
  `inputValue`. When false, unmatched text never becomes a value. The blur
  discard rule applies only to freeform Combobox, not to DatePicker/TimePicker,
  which continue to parse and commit valid values on blur.
- **Creatable is a MultiSelect capability, not a new component.** Add
  `onCreate?: (input: string) => XuiOption | Promise<XuiOption>` to
  `MultiSelect.Root`. The application decides identity, success, failure, and
  retry. XUI never invents an option id.
- **TagInput is separate.** It owns tokenization, not an option collection:
  commit on Enter only by default; Backspace at the start removes the last tag;
  paste splits on newline/comma/tab by default. Typing a comma does not commit.
  `separators` in W1 are paste separators only; typed-separator commits are a
  later opt-in. `value` is the ordered token list; `inputValue` is the pending
  text.
- Duplicates: `MultiSelect` and `TagInput` never emit duplicate values.
  Selecting or creating an existing value selects it instead of appending.
  Comparison is exact string equality by default; an application that needs
  case-insensitive identity normalizes before passing values.
- Invalid input never writes `value`. The component sets `aria-invalid` /
  `data-invalid` and leaves the text available for correction. Components may
  expose `onInvalidChange?: (invalid: boolean) => void` as an observation of
  internal validity; the external `invalid` prop / `Field.invalid` remains the
  owner of the public invalid state. Effective invalid is the OR of external
  and internal validity. `onValueChange` fires only on a valid commit.
- Async creation: while `onCreate` is pending the component exposes
  `data-loading` on the pending chip/tag and keeps the input text. A rejected
  promise does not write `value`, keeps the text, and surfaces the error through
  the app's `Field.Error`/Toast. Retry is allowed.
- VirtualizedCombobox: same value contract. It is a **capability/recipe** in W1,
  not a new public component. A Core component is approved only after a bundle
  and behavior evidence ADR; until then the docs show an app-side virtualization
  recipe using the existing `Combobox` contract.

### 4. Date parsing and commit timing

`DatePicker` and `TimePicker` keep text and value separate, like Combobox:

```text
typing        → onInputValueChange(text) only
valid commit  → onValueChange(XuiDate | XuiTime)
invalid commit→ no value change; invalid state; text preserved
blur          → parse; commit if valid, otherwise show invalid
Enter         → parse; commit if valid, otherwise show invalid
Escape        → revert text to the last committed value
clear         → value = null and inputValue = ''
```

- Partial input (for example `2026-1`) is not a value.
- A parse failure never calls `onValueChange`.
- The picker and the text field share one value; selecting a date updates the
  text, typing a valid date updates the calendar selection.
- `Calendar` itself has no text input; it commits a date on Enter/click and
  moves focus with the APG grid keys (arrows, Home/End, PageUp/PageDown for
  months, Enter to select, Escape to return focus to the trigger).

### 5. Engine direction (direction only, not code-level design)

| Component | Direction | Why |
| --- | --- | --- |
| Calendar | React Aria calendar grid (or an equivalent mature grid) behind the adapter | APG grid keyboard, RTL, disabled dates, locale, and focus management are engine work; DayPicker is the fallback if the integration cost is lower |
| DatePicker | React Aria date field + calendar composition | Segmented parsing, locale formats, min/max, and focus return need one coherent model; a hand-written parser would violate ARCH-009 |
| TimePicker | Native `<input type="time">` first; React Aria TimeField only if segmented/12–24-hour/locale requirements exceed native | ARCH-008 native-first; native time input has browser keyboard and locale support with no dependency |
| MultiSelect / Creatable | Ariakit multi-select primitives, extending PRIM-003 | Same collection/focus/typeahead engine already used by Combobox; one dependency surface |
| TagInput | Native text input + XUI-owned token list | Tokenization is a small string-list concern, not a collection engine; no extra dependency |
| Freeform | Existing Combobox/Ariakit path | It is a value policy, not new interaction |
| VirtualizedCombobox | App-side recipe first; TanStack Virtual only with a separate dependency/bundle ADR | Core must not absorb a virtualization engine without measured benefit |

No engine type, option object, parser, or calendar instance appears in a public
prop. Every engine is replaceable through `internal/engine/adapter.ts`.

## Alternatives considered

### `Date` objects

Rejected. `Date` is an instant with a time zone, mutating, and serializes
differently across environments. It would make "the 5th of March" depend on the
viewer's zone and break SSR determinism.

### Timestamps

Rejected for the same reason plus range ambiguity (seconds vs milliseconds) and
poor readability in form values and URLs.

### ISO date-time strings as the only date type

Rejected for W1. A date picker selects a civil day, not an instant; requiring a
time and zone would force applications to invent one. A future date-time ADR
can add an instant type without changing `XuiDate`.

### Library date types

Rejected by ARCH-010. Exposing `CalendarDate`, `ZonedDateTime`, or a date
library's type would couple every consumer to that library and make engine
replacement a breaking change.

### Separate `Creatable` and `Freeform` components

Rejected for W1. They are value policies on `MultiSelect` and `Combobox`; separate
components would duplicate the same DOM and keyboard contract. The public
catalog stays smaller and the behavior stays in one place.

### A Core `VirtualizedCombobox` immediately

Rejected until evidence. Virtualization adds a dependency and a DOM-window
contract to Core; the roadmap requires measured benefit and a bundle decision.
The W1 docs ship an app-side recipe with the same value contract.

### One merged `value`/`inputValue` prop

Rejected. It cannot express "the user typed X but the committed value is Y",
which is required for async creation, invalid input, and freeform.

## Impact on Public Contract and Tokens

### New public surfaces

```text
@xui/react/calendar
@xui/react/date-picker
@xui/react/time-picker
@xui/react/multi-select
@xui/react/tag-input
```

- `Combobox.Root` gains `allowCustomValue?: boolean` (minor, additive).
- `MultiSelect.Root` owns `value`, `inputValue`, `open`, `onCreate`.
- `TagInput.Root` owns `value`, `inputValue`, separators, dedupe policy.
- No separate `Creatable`, `Freeform`, or `VirtualizedCombobox` component in W1.
- New exported value types: `XuiDate`, `XuiTime`, `XuiOption`. `XuiOption` is
  `{ id: string; label: string; disabled?: boolean; keywords?: readonly string[] }`;
  `id` is the committed value and `label` is display text. They are plain
  strings/objects, not engine types.

### Documented classes / data states

- Classes follow the existing pattern: `.xui-calendar`, `.xui-date-picker`,
  `.xui-time-picker`, `.xui-multi-select`, `.xui-tag-input`, plus their parts.
- Data states reuse `data-state`, `data-disabled`, `data-invalid`,
  `data-loading`, `data-highlighted`, and `data-selected`. Calendar days add
  `data-today`, `data-outside-month`, `data-selected`, `data-disabled`; the
  range state is out of W1.
- Tags/chips add `data-pending` for async creation and a remove control with an
  accessible name.

### Tokens

No new semantic token is proposed. Reuse:

- Field label/description/error, `danger`, `focus-ring`;
- surface/raised/sunken, muted, border, primary;
- control-height and density;
- Badge-like tag surface (existing roles);
- shadow-floating for the popup.

A company theme that cannot distinguish selected/today/disabled with the
existing roles is a DS ADR, not a local exception.

### Compatibility

These are post-1.0 additive surfaces (minor). The existing `Combobox`,
`Select`, `Field`, and `Popover` contracts do not change; `allowCustomValue` is
optional and defaults to `false`.

## New Test Categories

1. **Value and state:** controlled/uncontrolled, form reset, native form value,
   `onValueChange` payloads, null clearing, readOnly/disabled.
2. **Calendar math:** month-end, leap day, min/max, disabled predicates, two
   locales, week start, 12/24-hour display, timezone consistency across
   browsers, SSR determinism with `today`.
3. **Free input:** partial/invalid/valid, blur/Enter/Escape, IME composition,
   paste, clear, duplicates, async create success/failure/retry/pending,
   freeform raw value vs option value.
4. **Keyboard/a11y:** APG combobox and grid patterns, `aria-activedescendant`,
   focus return, live announcements, remove-tag accessible names, screen-reader
   paths.
5. **Scale:** 10,000-option app-side recipe has a bounded DOM window; the active
   option remains readable and selectable after scrolling.
6. **Visual:** 3 themes × 3 densities; date today/selected/disabled/outside
   month/partial/error; collection open/empty/selected/overflow/creating/failed.
7. **RSC:** server pages can import the namespace/parts; no module-top browser
   globals; client boundary only where interaction requires it.
8. **No engine leakage:** public declaration closure and public prop keys contain
   no engine package, engine type, parser, or calendar instance.

## Erratum (2026-12-08): DatePicker segmented input

This errata clarifies the accepted contract; it does not change the public value
contract (`XDate` / `YYYY-MM-DD`, the `inputValue` separation for text-channel
components, invalid never writes `value`).

`DatePicker.Input` uses the behavior engine's native per-segment field:

- typing fills the focused segment and auto-advances in **locale order**;
- paste accepts a complete ISO `YYYY-MM-DD`;
- the calendar popup and segment navigation remain available;
- there is **no** XUI digit-stream parser, no 8-digit MMDDYYYY/YYYYMMDD
  reordering, no short-year heuristic, and no year-first continuous entry in an
  M/D/Y locale. Those are documented unsupported input orders, not bugs.

The emitted value must always equal the date parsed from the visible segments in
locale order; a partial display never emits. See the Phase 13 W1 spec's
"DatePicker keyboard input contract" and "DatePicker input test matrix".

## Erratum (2026-12-09): DatePicker commits only on an end-of-input signal

Ratified by the owner on 2026-12-09. PR #46's review and acceptance found that a
time-based commit — a settle delay that emits the display once it looks complete —
commits an intermediate visible date during slow typing and rewrites a committed
value after Backspace. The rule below replaces every implication that a complete
display commits by itself.

`DatePicker` keeps text and value separate, but the segments **are** the text: it has
no `inputValue` / `defaultInputValue` / `onInputValueChange` channel. The "typing
emits `onInputValueChange` only" line in §4 applies to the text-input components
(Combobox freeform, TimePicker, TagInput), not to the segmented DatePicker.

1. The visible segments are the only source of truth. A complete, allowed display
   (`min`/`max`/`isDateDisabled` satisfied) is a **candidate**; it never commits by
   itself.
2. `onValueChange` fires only on an explicit end-of-input signal:
   - Enter with a complete, valid display;
   - focus leaving the whole field with a complete, valid display;
   - paste of a complete ISO date;
   - selecting a calendar day;
   - clear (`null`), and an external controlled `value` change.
3. **No timer, debounce, or settle delay decides a commit**, and a segment filling
   never emits. Typing speed cannot change the sequence of emitted values.
4. A partial or invalid display never writes `value` and never emits. It keeps the
   typed text, reports internal invalid (`onInvalidChange`), and leaves the hidden
   form input at the last committed value.
5. Editing a committed date (Backspace/Delete/arrows/typing) does not emit and does
   not change `value`. The display may differ from `value` and reports invalid until
   a new complete, valid display is committed. Escape restores the display to
   `value`.
6. The emitted date always equals the date parsed from the visible segments at emit
   time; there is no fallback candidate.
7. The hidden form input carries the last committed value, never an uncommitted
   display. A typed date reaches the form because Enter or blur commits it first; an
   unmount without blur does not flush.

Escape, clear, calendar selection, `min`/`max`, `isDateDisabled`, the `Field` contract
and the invalid rules are unchanged.

## Enforcement

- `tests/architecture/phase-13-w1-contract.test.ts` checks subpaths, public
  value types, absence of engine names, and the `Creatable`/`Freeform` policy.
- `tests/components/{calendar,date-picker,time-picker,multi-select,tag-input}.test.tsx`
  and `tests/browser/phase-13-w1.spec.ts` cover the categories above.
- `tests/consumer/public-props.tsx` asserts the exact own-key sets and rejects
  `Date`, timestamp, library, and engine props.
- Visual evidence follows the repository contract; the W1 matrix is part of the
  phase gate.
