---
"@xui/react": minor
---

Add the first five XUI public components: `Button` (five variants, four sizes,
loading semantics, `type="button"` default, and `render` composition), native
`Input`, compound `Field` with label/description/error IDs and ARIA propagation,
compound `Popover` on the internal floating overlay adapter, and compound
`Dialog` with the full nine-part surface, focus trap/restore, Escape dismissal,
scroll lock, and nested-layer behavior. Add `@xui/react/button`, `/input`,
`/field`, `/popover`, and `/dialog` subpath exports plus component-local CSS
variables mapped from semantic tokens. No engine types or composition aliases
are exported.
