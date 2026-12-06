# @xui/theme

Official XUI theme CSS. There is no JavaScript entry.

## Imports

Applications import XUI CSS before Tailwind so the first `@layer` statement
registers XUI layers before Tailwind's `utilities` layer:

```css
@import "@xui/theme/trading-dark.css";
@import "@xui/react/styles.css";
@import "tailwindcss";
@import "@xui/tailwind";
```

`trading-light.css` is the opt-in light companion. Import it as well if the
application uses `data-xui-theme="trading-light"`.

## Scoping

Theme and density are CSS-cascade scoped. They are never carried by React
Context and nested scopes work:

```html
<div data-xui-theme="trading-dark" data-xui-density="compact">
  <div data-xui-theme="trading-light" data-xui-density="comfortable">...</div>
</div>
```

Default theme: `trading-dark`. Default density: `compact` (also applied when
the density attribute is absent).

## Token layers

- `tokens.css` — reference palette, spacing, radii, type scale, motion, and
  density control heights. Reference tokens are internal inputs.
- `trading-dark.css` / `trading-light.css` — the public semantic token
  contract, plus optional trading domain tokens (`market-up`, `profit`,
  `buy`, ...). Core packages never read domain tokens.

A company theme imports `@xui/theme/tokens.css` and supplies the complete
semantic set under its own `data-xui-theme` value. It does not need to import
the official trading theme files.
