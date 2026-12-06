---
"@xui/react": minor
---

Add the Phase 6 desktop foundation: roving-focus `Toolbar` composed from
`Button`, the `Panel` visual surface, engine-backed `Resizable` with explicit
size units, collapse, keyboard resize, and distinct transient/commit layout
callbacks, and native semantic `Table`. Adds four subpath exports, server-safe
compound namespaces, and component-local CSS variables mapped from semantic
tokens. No engine types, layout arrays, group refs, workspace APIs, docking, or
DataGrid behavior are exported.

This release requires React and React DOM 19.2 or newer (`peerDependencies`
`^19.2.0`): the resize engine imports React's `Activity` export at module scope.
