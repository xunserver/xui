# @xui/react

```ts
import { Button } from '@xui/react'
```

```css
@import "@xui/react/styles.css";
```

Applications import theme CSS separately from `@xui/theme`, and import XUI CSS
before Tailwind:

```css
@import "@xui/theme/trading-dark.css";
@import "@xui/react/styles.css";
@import "tailwindcss";
```

`styles.css` declares the XUI cascade layer order
(`xui.tokens`, `xui.base`, `xui.components`) so Tailwind utilities override
XUI defaults. Phase 1 contains no components and no component-local CSS
variables; structural component rules start in Phase 3.
