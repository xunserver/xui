---
"@xui/react": minor
"@xui/data-grid": patch
---

Pre-release hardening. The XUI Escape stack now marks a handled Escape event
so lower layers cannot close after the top layer handles the same keypress;
DataGrid column resize separators expose ARIA values and keyboard resizing,
empty grids report a single tab stop, virtualized-away focused rows no longer
leave a focus ring, and the benchmark/contract vocabulary is aligned.
`Combobox.Root` accepts `disabled` (both inputs are disabled and the value is
not submitted), and `Combobox.Input` no longer accepts `name`; use
`Combobox.Root name` for the selected value.
