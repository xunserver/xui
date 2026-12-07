# @xui/data-grid

## 0.1.0

### Minor Changes

- 0fa6b32: Ship the `@xui/data-grid` 0.x beta. The package owns a fixed-row-height grid
  model with stable row identity, stable sorting, row selection, column
  resizing/visibility/reorder/pinning, a sticky header, keyboard grid navigation,
  controlled state, and manual/server sorting. It adds per-cell realtime
  subscriptions with frame-batched visual publication and inactive-view pausing,
  plus a separate `@xui/data-grid/styles.css` import. Core packages are unchanged;
  `Table` remains non-virtualized and Core 1.0 is not blocked by the grid beta.

### Patch Changes

- ddc3c6f: Pre-release hardening. The XUI Escape stack now marks a handled Escape event
  so lower layers cannot close after the top layer handles the same keypress;
  DataGrid column resize separators expose ARIA values and keyboard resizing,
  empty grids report a single tab stop, virtualized-away focused rows no longer
  leave a focus ring, and the benchmark/contract vocabulary is aligned.
  `Combobox.Root` accepts `disabled` (both inputs are disabled and the value is
  not submitted), and `Combobox.Input` no longer accepts `name`; use
  `Combobox.Root name` for the selected value.
- Updated dependencies [12c7e58]
- Updated dependencies [0753690]
- Updated dependencies [1feea7b]
- Updated dependencies [21777b5]
- Updated dependencies [073c92d]
- Updated dependencies [a38e7fd]
- Updated dependencies [240da53]
- Updated dependencies [06b4628]
- Updated dependencies [789ca1e]
- Updated dependencies [e350a2a]
- Updated dependencies [ddc3c6f]
  - @xui/react@0.1.0
