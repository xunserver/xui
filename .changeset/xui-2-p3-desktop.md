---
"@xunserver/xui": patch
---

Refresh the published P3 navigation, desktop-layout, and data-display components. Add the density-scoped workspace metrics (`--x-nav-row-height`, `--x-chrome-row-height`, `--x-table-row-height`, `--x-cell-padding-inline`, `--x-panel-header-padding-inline`, `--x-card-padding`) and apply the shared surface, hairline, focus, and selection recipe to Tabs, Accordion, Collapsible, Breadcrumb, Pagination, Panel, Toolbar, Resizable, Table, Card, DescriptionList, Avatar, Badge, Kbd, and Separator. Avatar sizes become the fixed 20/28/36px contract, Panel bodies own their scroll region with a visible focus ring, DescriptionList wraps by container width, and Card/Table seams use the shared divider.

Public props, exports, variants, density names, theme names, and interaction defaults are unchanged; `Toolbar.Item` keeps its existing `sm` default. The visual changes are intentional and reviewed in `docs/release/xui-2.0-p3/acceptance.md`.
