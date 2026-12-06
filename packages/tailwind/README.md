# @xui/tailwind

Optional Tailwind CSS v4 bridge for the XUI semantic token contract.

```css
@import "@xui/theme/trading-dark.css";
@import "@xui/react/styles.css";
@import "tailwindcss";
@import "@xui/tailwind";
```

The bridge only claims namespaced utilities:

```text
bg-xui-background
bg-xui-surface
text-xui-foreground
border-xui-border
rounded-xui-control
shadow-xui-floating
font-xui-mono
```

It never claims generic names such as `bg-primary` or `text-muted`. Core
`@xui/react` works without this package; Tailwind is an integration layer,
not a Core dependency.
