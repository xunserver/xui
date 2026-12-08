---
name: "Calendar"
slug: "calendar"
category: "forms"
package: "@xui/react"
importPath: "@xui/react/calendar"
stability: "stable"
since: "1.0.0"
summary: "Accessible single-date calendar grid with civil YYYY-MM-DD values."
parts:
  - name: "Calendar.Root"
    props: "CalendarRootProps"
    element: "div"
  - name: "Calendar.Header"
    props: "CalendarHeaderProps"
    element: "div"
  - name: "Calendar.Title"
    props: "CalendarTitleProps"
    element: "h2"
  - name: "Calendar.PrevButton"
    props: "CalendarPrevButtonProps"
    element: "button"
  - name: "Calendar.NextButton"
    props: "CalendarNextButtonProps"
    element: "button"
  - name: "Calendar.Grid"
    props: "CalendarGridProps"
    element: "div"
examples:
  - id: "basic"
typeShapes:
  - "CalendarRootProps"
propDefaults: {}
a11y:
  keyboard:
    - "Arrow keys move one day or one week; Home/End move to the week boundary; PageUp/PageDown move one month; Enter or Space selects."
    - "Escape returns focus to the trigger when the calendar is composed in DatePicker."
  notes:
    - "The grid exposes role=grid, gridcell, aria-selected, aria-current=date for today, and aria-disabled for unavailable dates."
    - "Dates are civil YYYY-MM-DD strings; no time zone conversion occurs."
theming:
  classes: [".xui-calendar", ".xui-calendar-grid", ".xui-calendar-day"]
  dataAttributes: ["data-selected", "data-today", "data-outside-month", "data-disabled", "data-readonly"]
  cssVariables: []
related: ["field"]
---

## Overview

Calendar renders one month of civil dates with roving keyboard focus, min/max, a disabled-date predicate, and pinned `today` for deterministic SSR.

## Usage

```tsx
import { Calendar } from '@xui/react'

<Calendar.Root defaultValue="2026-03-05" today="2026-03-05">
  <Calendar.Header />
  <Calendar.Grid />
</Calendar.Root>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/calendar`. Only components that own browser state need a client boundary.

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
