---
"@xui/data-grid": minor
---

Ship the `@xui/data-grid` 0.x beta. The package owns a fixed-row-height grid
model with stable row identity, stable sorting, row selection, column
resizing/visibility/reorder/pinning, a sticky header, keyboard grid navigation,
controlled state, and manual/server sorting. It adds per-cell realtime
subscriptions with frame-batched visual publication and inactive-view pausing,
plus a separate `@xui/data-grid/styles.css` import. Core packages are unchanged;
`Table` remains non-virtualized and Core 1.0 is not blocked by the grid beta.
