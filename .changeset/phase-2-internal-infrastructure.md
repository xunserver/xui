---
"@xui/react": minor
---

Add the public `VisuallyHidden` primitive and complete Phase 2 internal
infrastructure. Composition (`render`), prop/ref/event merging, controlled state
helpers, allowed context topics, and the §19 overlay adapters now live under
`packages/react/src/internal/` and are not exported. Complex overlay behavior is
provided by a pinned behavior engine behind one internal adapter; engine types,
props, CSS variables, and instances are not part of the public contract.
