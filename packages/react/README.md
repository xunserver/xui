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

`styles.css` declares the cascade layer order
(`theme`, `base`, `xui.tokens`, `xui.base`, `xui.components`) so Tailwind
preflight sorts before XUI component defaults while Tailwind utilities
override them. Phase 1 contains no components and no component-local CSS
variables; structural component rules start in Phase 3.
