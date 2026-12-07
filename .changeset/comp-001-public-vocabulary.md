---
"@xui/react": minor
---

Align floating-surface public vocabulary before 1.0 (COMP-001). `Tooltip.Content`
and `DropdownMenu.Content` now use `side`, `distance`, and `align` instead of
`placement`, `offset`, and `alignment`; submenus use `align`/`distance`;
`Popover.Content` and `Select.Content` gain `keepInView` and `viewportPadding`.
`Popover` dismiss reasons use `'escape'` instead of `'escape-key'`. This is a
pre-1.0 breaking change: the old names are removed, not aliased.
