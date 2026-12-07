# @xui/tailwind

## 1.0.0-rc.0

### Major Changes

- XUI Core 1.0 release candidate: freeze the component catalog, public props and
  types, semantic tokens, documented CSS variables/classes/data states, behavior
  defaults, and keyboard contracts. DataGrid remains an independent 0.x beta.

## 0.1.0

### Minor Changes

- 1feea7b: Publish the XUI design foundation: reference and semantic CSS tokens, scoped
  `trading-dark` / `trading-light` themes, `compact` / `default` / `comfortable`
  densities, typography and motion tokens, the XUI cascade layer order, and the
  namespaced Tailwind v4 bridge. `@xui/react` only declares the layer order and a
  layer-precedence probe; no components or component-local variables are
  included. Applications must import XUI CSS before Tailwind.
