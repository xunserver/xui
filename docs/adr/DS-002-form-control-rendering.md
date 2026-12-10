# DS-002 — Form control rendering

- **Status:** Proposed for the first visual refresh
- **Issue:** [#53](https://github.com/xunserver/xui/issues/53)

Button, Input, and Field share the existing semantic theme tokens across the documentation and published React stylesheet. Button gains stronger label weight and clearer hover treatment. Input uses the theme surface, a stronger hover border, and the sunken surface for read-only fields. Keyboard focus uses an offset ring so the invalid border remains visible. Field labels and validation messages use stronger weight. Public props, CSS hooks, density heights, and token values are preserved.

The visual contract records the intentional changes to control states and to fixtures that render those same controls inside Tabs, Dialog, and Toolbar. Both official themes and the company theme remain part of the visual regression suite. The [preview and evidence](../release/visual-refresh-round-1/README.md) show the homepage and Field documentation at desktop and phone widths.
