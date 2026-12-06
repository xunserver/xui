---
"@xui/theme": minor
"@xui/tailwind": minor
"@xui/react": patch
---

Publish the XUI design foundation: reference and semantic CSS tokens, scoped
`trading-dark` / `trading-light` themes, `compact` / `default` / `comfortable`
densities, typography and motion tokens, the XUI cascade layer order, and the
namespaced Tailwind v4 bridge. `@xui/react` only declares the layer order and a
layer-precedence probe; no components or component-local variables are
included. Applications must import XUI CSS before Tailwind.
