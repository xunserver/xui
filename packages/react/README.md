# @xui/react

```tsx
import { VisuallyHidden } from '@xui/react'

<span>
  Save
  <VisuallyHidden> (keyboard shortcut: S)</VisuallyHidden>
</span>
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
override them.

## Public API in Phase 2

`VisuallyHidden` is the only public component. It is a native `<span>` with the
documented `.xui-visually-hidden` class and native span props. It carries no
`'use client'` directive, so it can render in a React Server Component.

## Internal boundary

Phase 2 adds composition, state, context, and overlay infrastructure under
`packages/react/src/internal/`. That directory is **not** part of the package
export map: consumers cannot import `@xui/react/internal/*`, and no internal
module is re-exported from `@xui/react`.

- The only composition API is `render={<Element />}`. XUI owns prop merging, ref
  merging, event composition, and ARIA preservation. `as`, `asChild`, and
  `component` are not part of the contract.
- Controlled state uses the §13 vocabulary: `open` / `defaultOpen` /
  `onOpenChange`, plus the same pattern for `value`, `checked`, and `pressed`.
- React Context carries only locale, direction, portal container, and stable
  service references. It never carries visual tokens.
- The behavior engine is an implementation dependency of `@xui/react`, not a
  peer dependency. Consumers do not install, configure, or version-match it.
  Engine types, props, CSS variables, state, and instances are not part of the
  public contract.
- Interactive internals carry `'use client'` themselves. No module touches
  `window`, `document`, `localStorage`, `ResizeObserver`, or global listeners at
  module top level.

Phase 3 starts the public component catalog. Phase 2 does not implement Button,
Input, Field, Popover, or Dialog.
