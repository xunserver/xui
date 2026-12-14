---
"@xunserver/xui": patch
---

Contain menu and submenu panels by the published border box and the available height. ContextMenu submenus now cap to the same available height as DropdownMenu, `box-sizing: border-box` keeps the outer panel inside `max-height` without a consumer reset, and the open-menu visual baselines move by the container padding and border. Public props, exports, portal ownership, and keyboard contracts are unchanged.
