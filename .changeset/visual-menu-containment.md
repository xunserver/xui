---
"@xunserver/xui": patch
---

Contain menu and submenu panels by the published border box and the available height. ContextMenu submenus now cap to the same available height as DropdownMenu, `box-sizing: border-box` keeps the outer panel inside `max-height` without a consumer reset, and the open-menu visual baselines move by the container padding and border. Public props, exports, portal ownership, and keyboard contracts are unchanged. When the space beside the parent is narrower than a readable label, submenus switch to an in-viewport overlay width and shift horizontally, keeping their text, internal scroll, and focus contract. Leaving the fallback or unmounting restores the newest consumer inline width and transform, including values removed while the menu stayed open. The adapter preserves a consumer width even when it equals the fallback value, positions an 80px valid box between wide side paddings without a frame loop, and scrolls focused menu items into view after resize.
