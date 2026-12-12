---
'@xunserver/xui': patch
---

Keep floating surfaces opened inside Dialog, Drawer, and AlertDialog anchored in the viewport: modal content provides a fixed portal host, Combobox portals into it, Select keeps its theme scope on a display-contents wrapper, and inner modal overlays keep pointer events.
