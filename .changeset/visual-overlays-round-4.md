---
"@xunserver/xui": patch
---

Refresh the published styles for all 13 overlay, menu, and feedback components. Dropdown Menu and Context Menu share density-matched 28/32/36px rows, a stable leading icon/check column, shortcut and danger-item hooks, and independent selection versus highlight states; Alert Dialog actions preserve a composed Button variant; Dialog, Alert Dialog, and Drawer share one raised panel, 20/24px padding, divider hairlines, and header close alignment; Popover and Tooltip tighten their surfaces; Alert and Toast keep neutral surfaces with a small tone accent instead of coloring the whole border; Progress uses a 6px track with painted 3:1 fill contrast; Skeleton, Spinner, and Empty State keep quiet, reduced-motion-safe placeholders. Plain trigger styling no longer overrides a composed IconButton. Public props, exports, variants, density tokens, theme names, queue behavior, and interactions are unchanged.
