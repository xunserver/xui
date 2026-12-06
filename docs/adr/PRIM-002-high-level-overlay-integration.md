# PRIM-002: High-Level Overlay Integration

- **Status:** Accepted
- **Date:** 2026-12-06
- **Phase:** 4 (baseline correction from the Phase 1–3 review)
- **Supersedes:** the low-level overlay primitive strategy in PRIM-001
- **Related:** PRIM-003 (Combobox engine)

## Context

PRIM-001 mapped §19 concerns to individual Radix low-level primitives and created XUI-owned `internal/overlay` wrappers for Portal, Position, Focus, Dismiss, Layer, Presence, and ScrollLock. Phase 3 then implemented `Popover` and `Dialog` by wrapping Radix's high-level `@radix-ui/react-popover` and `@radix-ui/react-dialog` components directly through `internal/overlay/floating.tsx` and `internal/overlay/modal.tsx`.

That left the low-level wrappers (`dismiss.tsx`, `focus.tsx`, `layer.tsx`, `portal.tsx`, `position.tsx`, `presence.tsx`, `scroll-lock.tsx`) with no production call site. They duplicated concerns Radix already composes correctly inside its high-level components, and they implied an architecture XUI does not use.

## Decision

Use the engine's high-level components as the only production base for overlays. XUI keeps thin internal adapters (`internal/overlay/floating.tsx`, `internal/overlay/modal.tsx`) that normalize engine state into the XUI vocabulary and add XUI-owned props such as `onDismiss`.

Delete the unused low-level overlay wrappers. The engine adapter still re-exports only what production code uses, plus the primitives needed by future phases when a real call site exists.

Public overlay props do not reuse engine prop names. Dismiss intents are normalized to XUI-owned values, for example:

```ts
type PopoverDismissReason = 'escape-key' | 'outside-press' | 'focus-out'
onDismiss?: (reason: PopoverDismissReason) => void
```

`Dialog` is a modal task surface and does not expose a `modal` prop. Engine callbacks such as `onEscapeKeyDown`, `onPointerDownOutside`, `onFocusOutside`, `onInteractOutside`, `onOpenAutoFocus`, `onCloseAutoFocus`, `collisionPadding`, `avoidCollisions`, and `forceMount` are not public.

## Consequences

- The engine replacement surface is the two high-level adapters plus the single `engine/adapter.ts`, not a parallel low-level primitive layer.
- Accessibility behavior (focus trap/restore, Escape, outside press, layer ordering, scroll lock, collision positioning) stays inside the engine's tested composition.
- Any future need for a low-level primitive must arrive with a real production call site and a new ADR, not as speculative infrastructure.
- `tests/architecture/internal-contract.test.ts` enforces that every retained overlay module is imported by production code and that engine imports stay in `adapter.ts`.
- `tests/architecture/public-props.test.ts` enforces that public component prop key sets contain no engine-private prop names.
