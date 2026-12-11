---
name: Calendar
slug: calendar
category: forms
package: "@xunserver/xui"
importPath: "@xunserver/xui/calendar"
stability: stable
since: 1.0.0
summary: Accessible single-date calendar grid with civil YYYY-MM-DD values.
parts:
  - name: Calendar.Root
    props: CalendarRootProps
    element: div
  - name: Calendar.Header
    props: CalendarHeaderProps
    element: div
  - name: Calendar.Title
    props: CalendarTitleProps
    element: h2
  - name: Calendar.PrevButton
    props: CalendarPrevButtonProps
    element: button
  - name: Calendar.NextButton
    props: CalendarNextButtonProps
    element: button
  - name: Calendar.Grid
    props: CalendarGridProps
    element: div
examples:
  - id: basic
    title: Basic usage
    description: An inline month grid with YYYY-MM-DD values and APG grid semantics.
typeShapes:
  - CalendarRootProps
propDefaults: {}
a11y:
  keyboard:
    - keys: Arrow keys
      description: Move by one day or one week.
    - keys: Home / End
      description: Move to the start or end of the week.
    - keys: PageUp / PageDown
      description: Move to the previous or next month.
    - keys: Enter / Space
      description: Select the focused date.
  notes:
    - The grid exposes role=grid, gridcell, aria-selected, aria-current="date", and aria-disabled.
theming:
  classes:
    - .xui-calendar
    - .xui-calendar-grid
    - .xui-calendar-day
  dataAttributes:
    - data-selected
    - data-today
    - data-outside-month
    - data-disabled
    - data-readonly
  cssVariables: []
related:
  - field
whenToUse:
  - Use to show an inline month grid and select a single date.
  - Use when the APG grid keyboard model and screen-reader date semantics are required.
  - Use controlled month, min/max, or custom disabled dates when needed.
notes:
  - Calendar handles civil YYYY-MM-DD dates only and performs no time-zone conversion.
  - Express unavailable dates with isDateDisabled and provide understandable guidance.
  - Use DatePicker when an input and popover are needed; Calendar is the inline grid.
  - When the month is controlled, handle onMonthChange so paging stays in sync.
keywords:
  - calendar
  - date grid
  - month
---

## Overview

Calendar renders one month of civil dates with roving keyboard focus, min/max, a disabled-date predicate, and pinned `today` for deterministic SSR.

## Usage

```tsx
import { Calendar } from '@xunserver/xui'

<Calendar.Root defaultValue="2026-03-05" today="2026-03-05">
  <Calendar.Header />
  <Calendar.Grid />
</Calendar.Root>
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/calendar`. Only components that own browser state need a client boundary.

## Props

<!-- generated:props -->

## Accessibility

The grid follows the APG date grid pattern: one roving tab stop, arrow/Home/End/Page keys, Enter/Space selection, `aria-selected`, `aria-current="date"`, and disabled availability. Month changes use a polite heading.

## Theming

Calendar uses the existing surface, border, primary, muted, focus-ring, and control-height roles; no new semantic token is introduced.

## Examples

<!-- generated:examples -->

## Related

Field owns label, description, error, invalid, disabled, and required semantics.
