---
"@xunserver/xui": patch
---

Fix the P2 overlay review findings. AlertDialog backdrop presses keep focus inside the modal; density spacing now resolves from the nearest compact/default/comfortable scope in direct and portalled surfaces; Dialog and Drawer text close buttons size to their label instead of overflowing; root and submenu items share one leading icon/check column; unbroken Toast text wraps inside the content column; and composed triggers, menu selection, and progress mode changes keep their existing behavior. The bilingual examples now render localized copy and accessible names, the EmptyState search example restores records, the Dialog/Drawer/Progress samples cover nested Combobox, DatePicker, error, and indeterminate-to-complete flows, and the corner Popover copy no longer claims an arrow. Public props, exports, variants, density tokens, theme names, and interactions are unchanged.
