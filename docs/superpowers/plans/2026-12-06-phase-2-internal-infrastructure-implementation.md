# Phase 2 Internal Infrastructure Implementation Plan

> **Superseded detail (ADR `PRIM-002`):** the low-level overlay wrapper mapping below is historical. Phase 3 and later overlays use the engine's high-level Popover and Dialog through `internal/overlay/floating.tsx` and `internal/overlay/modal.tsx`. The unused low-level wrappers (`portal.tsx`, `position.tsx`, `focus.tsx`, `dismiss.tsx`, `layer.tsx`, `presence.tsx`, `scroll-lock.tsx`) were removed because they had no production call site. Engine imports still live only in `internal/engine/adapter.ts`.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Put the XUI composition mechanism, prop/ref/event merging, controlled-state helpers, React Context topics, and the §19 shared overlay infrastructure inside `@xui/react` as **unpublished** internals, behind one replaceable behavior-engine adapter, while publishing only `VisuallyHidden`.

**Architecture:** `@xui/react` keeps its public surface at one native primitive. All composition, state, context, and overlay code lives under `packages/react/src/internal/` and is never added to the package export map. The internal overlay adapters delegate every complex interaction algorithm to a single mature engine behind `src/internal/engine/adapter.ts`; no other XUI file imports an engine package. The engine is a normal dependency, not a peer API. The public contract tests lock the absence of `as` / `asChild` / `component`, engine types, engine CSS variables, module-top-level browser globals, and unpublished internal packages.

**Tech Stack:** React 19.1, TypeScript 5.9 (`NodeNext`, strict, `exactOptionalPropertyTypes`), pnpm 11.25, Node >= 22.13, Vitest 3.2.4, jsdom (unit hook tests), Playwright 1.55.0, Vite 7.1.12, Next.js 15.5.25. Behavior engine: Radix UI primitives (ADR `PRIM-001`).

**Spec:** `docs/architecture.md` §§2, 9, 10, 12, 13, 14, 19, 45–49, 52–53, 55–56, 62–64; scope `docs/superpowers/plans/2026-09-16-phase-2-internal-infrastructure.md`; phase index `docs/superpowers/plans/2026-09-16-xui-v1-phase-index.md`.

## Global Constraints

Copied from `docs/architecture.md` and the Phase 2 scope. Every task implicitly includes this section.

- ARCH-001: Core Components must not depend on trading business semantics.
- ARCH-002: Trading is the default Theme, not the Component API.
- ARCH-003: Tailwind is an Integration Layer, not a Core runtime/build dependency.
- ARCH-004: Component correctness must not depend on the host Tailwind compiler scanning XUI source or `node_modules`.
- ARCH-005: Semantic Tokens are the stable public Theme Contract.
- ARCH-006: Visual values use CSS Variables + CSS Cascade.
- ARCH-007: React Context must not carry visual token values.
- ARCH-008: Native elements should preserve native semantics and native React APIs whenever practical.
- ARCH-009: Complex interaction algorithms should use a mature Behavior Engine rather than custom reimplementation.
- ARCH-010: Third-party engine APIs/types must not leak into XUI Public API.
- ARCH-011: State vocabulary is semantic and consistent: `open`, `value`, `checked`, `pressed`, `invalid`, etc.
- ARCH-012: Generic CSS layout belongs to Tailwind; XUI should not create a parallel Box/Stack/Flex DSL.
- ARCH-013: Correct state boundaries are more important than blanket memoization.
- ARCH-014: Data fetching, persistence, routing, form state and domain state are application responsibilities.
- ARCH-015: Documented CSS classes, data attributes, CSS variables and behavioral defaults are SemVer-governed public contracts.
- ARCH-016: XUI v1 does not implement a Docking / IDE Workspace engine.
- ARCH-017: DataGrid is a separate high-performance subsystem, not an advanced `Table`.
- ARCH-018: XUI does not own the application's realtime / market-data store.
- ARCH-019: Accessibility is default behavior, not an optional feature flag.
- ARCH-020: After Architecture Freeze, implementation evidence takes priority over further speculative architecture expansion.
- The only public addition in this phase is `VisuallyHidden`.
- Do not implement Button, Input, Field, Popover, Dialog, or any other public component. Overlay internals are integration-tested with throwaway fixture components.
- Do not export `as`, `asChild`, or `component`. The only composition API is `render={<Element />}`.
- Do not reimplement focus trap/restore, outside press, Escape dismissal, nested overlay behavior, modal scroll lock, roving focus, typeahead, menu keyboard navigation, select keyboard behavior, or collision positioning. The engine owns them.
- Do not leak engine types, props, CSS variables, state, render APIs, middleware arrays, or instances into public `.d.ts` or documented CSS.
- No `window` / `document` / `localStorage` / `ResizeObserver` / global listeners at module top level. Interactive internals carry `'use client'` and may use browser APIs only inside effects.
- Do not publish `@xui/overlay`, `@xui/collection`, `@xui/utils`, `@xui/internal`, or `@xui/primitives`.
- React Context may carry only locale, direction, portal container, and stable service/store references. Never visual tokens or token values.
- `@xui/react` must not depend on `@xui/tailwind` or `@xui/data-grid`.
- No component-local CSS variables in this phase.
- Do not touch mutable git config. Commit with `git -c user.name='xunserver' -c user.email='16137311+xunserver@users.noreply.github.com' commit ...`.
- Do not disable, skip, or `--no-verify` a check.

---

## Engine Decision

**Decision:** use Radix UI primitives as the behavior engine, pinned through direct dependencies of `@xui/react`, hidden behind `packages/react/src/internal/engine/adapter.ts`.

| §19 concern | Engine package | XUI adapter |
| --- | --- | --- |
| Portal | `@radix-ui/react-portal` | `internal/overlay/portal.tsx` |
| Position / collision positioning | `@radix-ui/react-popper` | `internal/overlay/position.tsx` |
| Focus trap / restore | `@radix-ui/react-focus-scope` | `internal/overlay/focus.tsx` |
| Dismiss (outside press, Escape) | `@radix-ui/react-dismissable-layer` | `internal/overlay/dismiss.tsx` |
| Nested overlay / layer ordering | `@radix-ui/react-dismissable-layer` | `internal/overlay/layer.tsx` |
| Presence | `@radix-ui/react-presence` | `internal/overlay/presence.tsx` |
| Modal scroll lock | `react-remove-scroll` | `internal/overlay/scroll-lock.tsx` |
| Modal integration | `@radix-ui/react-dialog` | `internal/overlay/modal.tsx` |
| Floating integration | `@radix-ui/react-popover` | `internal/overlay/floating.tsx` |
| Direction context | `@radix-ui/react-direction` | `internal/context/direction.tsx` |

Why Radix over Base UI: Base UI is the architecture's named example, but its latest release at plan time is `1.0.0-rc.0` (2025-12-04) and its low-level focus/dismiss/scroll-lock/position internals are not part of the public export map, which would force XUI to either own algorithm wiring or hide those concerns inside one monolithic Dialog. Radix publishes stable, granular primitives that map one-to-one to §19, so every shared internal can be a real adapter and XUI still writes no interaction algorithm. The choice and consequences are recorded in `docs/adr/PRIM-001-behavior-engine.md`.

Replaceability rule: `src/internal/engine/adapter.ts` is the **only** file allowed to import `@radix-ui/*`, `react-remove-scroll`, or `@floating-ui/*`. Everything else imports `../engine/adapter.js` (or `../../engine/adapter.js`). A contract test enforces this.

---

## File Structure

Create or modify these files. Do not add public components, component-local CSS variables, or new published packages.

```text
xui/
├─ packages/react/
│  ├─ package.json                                  # MODIFY: engine deps + typecheck:consumer? no, root script
│  ├─ README.md                                     # MODIFY: VisuallyHidden + internal boundary
│  ├─ src/
│  │  ├─ index.ts                                   # MODIFY: export VisuallyHidden only
│  │  ├─ styles.css                                 # MODIFY: .xui-visually-hidden
│  │  ├─ visually-hidden/
│  │  │  └─ visually-hidden.tsx                     # CREATE: native span primitive
│  │  └─ internal/
│  │     ├─ index.ts                                # CREATE: internal barrel (not in export map)
│  │     ├─ composition/
│  │     │  ├─ merge-props.ts                       # CREATE: prop/class/style/event merge
│  │     │  ├─ merge-refs.ts                        # CREATE: callback/object ref merge
│  │     │  ├─ render.tsx                           # CREATE: render={<Element />} composition
│  │     │  └─ index.ts                             # CREATE
│  │     ├─ state/
│  │     │  ├─ use-controllable-state.ts            # CREATE: §13 generic helper
│  │     │  ├─ use-open-state.ts                    # CREATE
│  │     │  ├─ use-value-state.ts                   # CREATE
│  │     │  ├─ use-checked-state.ts                 # CREATE
│  │     │  ├─ use-pressed-state.ts                 # CREATE
│  │     │  └─ index.ts                             # CREATE
│  │     ├─ context/
│  │     │  ├─ direction.tsx                        # CREATE
│  │     │  ├─ locale.tsx                           # CREATE
│  │     │  ├─ portal-container.tsx                 # CREATE
│  │     │  ├─ services.tsx                         # CREATE
│  │     │  └─ index.ts                             # CREATE
│  │     ├─ engine/
│  │     │  └─ adapter.ts                           # CREATE: only engine import surface
│  │     └─ overlay/
│  │        ├─ portal.tsx                           # CREATE
│  │        ├─ position.tsx                         # CREATE
│  │        ├─ focus.tsx                            # CREATE
│  │        ├─ dismiss.tsx                          # CREATE
│  │        ├─ layer.tsx                            # CREATE
│  │        ├─ presence.tsx                         # CREATE
│  │        ├─ scroll-lock.tsx                      # CREATE
│  │        ├─ modal.tsx                            # CREATE: engine Dialog adapter
│  │        ├─ floating.tsx                         # CREATE: engine Popover adapter
│  │        └─ index.ts                             # CREATE
├─ docs/
│  ├─ adr/PRIM-001-behavior-engine.md               # CREATE
│  ├─ superpowers/plans/2026-09-16-xui-v1-phase-index.md # MODIFY: plan link
│  └─ superpowers/plans/2026-12-06-phase-2-internal-infrastructure-implementation.md # this file
├─ .changeset/phase-2-internal-infrastructure.md    # CREATE
├─ tests/
│  ├─ internal/
│  │  ├─ composition.test.ts                        # CREATE
│  │  ├─ merge-refs.test.ts                         # CREATE
│  │  ├─ controllable-state.test.tsx                # CREATE (jsdom)
│  │  └─ context.test.tsx                           # CREATE (jsdom)
│  ├─ architecture/
│  │  ├─ internal-contract.test.ts                  # CREATE: engine isolation + no reimplementation
│  │  ├─ public-surface.test.ts                     # CREATE: VisuallyHidden, no aliases, public d.ts closure
│  │  ├─ verify-scripts.test.ts                     # MODIFY: consumer typecheck in verify
│  │  └─ package-graph.test.ts                      # MODIFY: published package allowlist
│  ├─ consumer/
│  │  ├─ tsconfig.json                              # CREATE
│  │  └─ public-api.tsx                             # CREATE: positive + @ts-expect-error negatives
│  └─ browser/overlay.spec.ts                       # CREATE
├─ fixtures/
│  ├─ vite-react/
│  │  ├─ src/App.tsx                                # MODIFY: mount OverlayProbe
│  │  ├─ src/OverlayProbe.tsx                       # CREATE: throwaway internal-overlay probe
│  │  └─ vite.config.ts                             # MODIFY only if source-relative import needs fs.allow
│  └─ next-rsc/app/page.tsx                         # MODIFY: render VisuallyHidden on the server
├─ package.json                                     # MODIFY: typecheck:consumer + verify
├─ pnpm-workspace.yaml                              # unchanged
└─ README.md                                        # MODIFY: Phase 2 note
```

---

### Task 1: Composition primitives and tests

**Files:**
- Create: `packages/react/src/internal/composition/merge-props.ts`
- Create: `packages/react/src/internal/composition/merge-refs.ts`
- Create: `packages/react/src/internal/composition/render.tsx`
- Create: `packages/react/src/internal/composition/index.ts`
- Test: `tests/internal/composition.test.ts`
- Test: `tests/internal/merge-refs.test.ts`

**Interfaces:**
- Produces: `mergeProps<Base, Override>(base: Base, override: Override): Base & Override`
- Produces: `mergeRefs<T>(...refs: Array<React.Ref<T> | undefined>): React.RefCallback<T>`
- Produces: `composeRender(render: RenderElement | undefined, ownProps: Record<string, unknown>, ownRef?: React.Ref<unknown>): React.ReactElement | null`
- Produces: `type RenderElement = React.ReactElement<Record<string, unknown>>`
- Duplicate scalar keys: later argument wins. `className` is space-joined in argument order. `style` is shallow-merged in argument order. Functions whose key matches `/^on[A-Z]/` are chained in argument order.
- `composeRender` merges `render.props` as base and `ownProps` as override, so XUI-owned ARIA/native props win key conflicts while render-element ARIA props survive when XUI does not set them. `children` from `ownProps` win. Both refs are merged.

- [ ] **Step 1: Write the failing composition test**

Create `tests/internal/composition.test.ts`:

```ts
import { createElement, createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { mergeProps } from '../../packages/react/src/internal/composition/merge-props.ts'
import { composeRender } from '../../packages/react/src/internal/composition/render.tsx'

describe('mergeProps', () => {
  it('lets the later argument win scalars while chaining events and merging class/style', () => {
    const order: string[] = []
    const merged = mergeProps(
      {
        id: 'base',
        className: 'base-class',
        style: { color: 'red', margin: 0 },
        onClick: () => order.push('base'),
        'aria-label': 'base label',
      },
      {
        id: 'override',
        className: 'override-class',
        style: { margin: 1, padding: 2 },
        onClick: () => order.push('override'),
        'aria-expanded': true,
      },
    )

    expect(merged.id).toBe('override')
    expect(merged.className).toBe('base-class override-class')
    expect(merged.style).toEqual({ color: 'red', margin: 1, padding: 2 })
    expect(merged['aria-label']).toBe('base label')
    expect(merged['aria-expanded']).toBe(true)

    merged.onClick()
    expect(order).toEqual(['base', 'override'])
  })

  it('preserves ARIA keys that exist on only one side', () => {
    const merged = mergeProps(
      { 'aria-describedby': 'description' },
      { 'aria-labelledby': 'label' },
    )
    expect(merged).toEqual({
      'aria-describedby': 'description',
      'aria-labelledby': 'label',
    })
  })
})

describe('composeRender', () => {
  it('clones the render element and merges XUI props, handlers, styles, and ARIA', () => {
    const renderHandler = vi.fn()
    const ownHandler = vi.fn()
    const render = createElement('a', {
      href: '/orders',
      className: 'link',
      style: { color: 'blue' },
      onClick: renderHandler,
      'aria-label': 'render label',
    })
    const element = composeRender(
      render,
      {
        className: 'xui-button',
        style: { margin: 4 },
        onClick: ownHandler,
        'aria-expanded': true,
        children: 'Orders',
      },
    )

    expect(element).not.toBeNull()
    expect(element!.type).toBe('a')
    expect(element!.props).toMatchObject({
      href: '/orders',
      className: 'link xui-button',
      style: { color: 'blue', margin: 4 },
      'aria-label': 'render label',
      'aria-expanded': true,
      children: 'Orders',
    })
    element!.props.onClick({ type: 'click' })
    expect(renderHandler).toHaveBeenCalledTimes(1)
    expect(ownHandler).toHaveBeenCalledTimes(1)
  })

  it('lets the XUI component win conflicting ARIA and children', () => {
    const element = composeRender(
      createElement('a', { 'aria-label': 'render', children: 'render child' }),
      { 'aria-label': 'xui', children: 'xui child' },
    )
    expect(element!.props['aria-label']).toBe('xui')
    expect(element!.props.children).toBe('xui child')
  })

  it('merges the render element ref with the XUI ref', () => {
    const renderRef = createRef<HTMLAnchorElement>()
    const ownRef = createRef<HTMLAnchorElement>()
    const element = composeRender(createElement('a', { ref: renderRef }), {}, ownRef)
    const node = {} as HTMLAnchorElement

    element!.props.ref(node)
    expect(renderRef.current).toBe(node)
    expect(ownRef.current).toBe(node)
  })

  it('returns null when no render element is supplied', () => {
    expect(composeRender(undefined, {})).toBeNull()
  })
})
```

Create `tests/internal/merge-refs.test.ts`:

```ts
import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { mergeRefs } from '../../packages/react/src/internal/composition/merge-refs.ts'

describe('mergeRefs', () => {
  it('assigns the node to object and callback refs and clears them on cleanup', () => {
    const objectRef = createRef<HTMLButtonElement>()
    const callbackRef = vi.fn()
    const merged = mergeRefs(objectRef, callbackRef)
    const node = {} as HTMLButtonElement

    const cleanup = merged(node)
    expect(objectRef.current).toBe(node)
    expect(callbackRef).toHaveBeenCalledWith(node)

    if (typeof cleanup === 'function') cleanup()
    expect(objectRef.current).toBeNull()
  })

  it('uses a React 19 cleanup returned by a callback ref instead of calling it with null', () => {
    const cleanup = vi.fn()
    const callbackRef = vi.fn(() => cleanup)
    const merged = mergeRefs(callbackRef)
    const node = {} as HTMLButtonElement

    const mergedCleanup = merged(node)
    expect(callbackRef).toHaveBeenCalledWith(node)
    if (typeof mergedCleanup === 'function') mergedCleanup()
    expect(cleanup).toHaveBeenCalledTimes(1)
    expect(callbackRef).toHaveBeenCalledTimes(1)
  })

  it('ignores undefined refs', () => {
    const objectRef = createRef<HTMLDivElement>()
    const merged = mergeRefs(undefined, objectRef)
    const node = {} as HTMLDivElement
    merged(node)
    expect(objectRef.current).toBe(node)
  })
})
```

- [ ] **Step 2: Run the tests and confirm they fail**

Run: `pnpm test -- tests/internal/composition.test.ts tests/internal/merge-refs.test.ts`

Expected: FAIL because the internal composition modules do not exist.

- [ ] **Step 3: Implement `mergeProps`**

Create `packages/react/src/internal/composition/merge-props.ts`:

```ts
type UnknownProps = Record<string, unknown>

function isEventHandler(key: string, value: unknown): value is (...args: never[]) => unknown {
  return /^on[A-Z]/.test(key) && typeof value === 'function'
}

function mergeClassNames(base: unknown, override: unknown): string | undefined {
  const merged = [base, override].filter((value): value is string => typeof value === 'string' && value.length > 0)
  return merged.length > 0 ? merged.join(' ') : undefined
}

function mergeStyles(base: unknown, override: unknown): UnknownProps | undefined {
  if (base === undefined && override === undefined) return undefined
  return {
    ...(typeof base === 'object' && base !== null ? base : {}),
    ...(typeof override === 'object' && override !== null ? override : {}),
  }
}

export function mergeProps<Base extends UnknownProps, Override extends UnknownProps>(
  base: Base,
  override: Override,
): Base & Override {
  const result: UnknownProps = { ...base }

  for (const [key, value] of Object.entries(override)) {
    if (key === 'className') {
      result[key] = mergeClassNames(result[key], value)
      continue
    }
    if (key === 'style') {
      result[key] = mergeStyles(result[key], value)
      continue
    }
    const existing = result[key]
    if (isEventHandler(key, value) && isEventHandler(key, existing)) {
      result[key] = (...args: never[]) => {
        existing(...args)
        value(...args)
      }
      continue
    }
    result[key] = value
  }

  return result as Base & Override
}
```

- [ ] **Step 4: Implement `mergeRefs`**

Create `packages/react/src/internal/composition/merge-refs.ts`:

```ts
import type { Ref, RefCallback } from 'react'

type MutableRef<T> = { current: T | null }

export function mergeRefs<T>(...refs: Array<Ref<T> | undefined>): RefCallback<T> {
  let cleanups: Array<() => void> = []

  return (node) => {
    for (const cleanup of cleanups) cleanup()
    cleanups = []

    for (const ref of refs) {
      if (ref === undefined || ref === null) continue
      if (typeof ref === 'function') {
        const maybeCleanup = ref(node)
        cleanups.push(typeof maybeCleanup === 'function' ? maybeCleanup : () => ref(null))
        continue
      }
      ;(ref as MutableRef<T>).current = node
      cleanups.push(() => {
        ;(ref as MutableRef<T>).current = null
      })
    }

    if (cleanups.length === 0) return undefined
    return () => {
      for (const cleanup of cleanups) cleanup()
      cleanups = []
    }
  }
}
```

- [ ] **Step 5: Implement `composeRender` and the barrel**

Create `packages/react/src/internal/composition/render.tsx`:

```tsx
import { cloneElement, type ReactElement, type Ref } from 'react'
import { mergeProps } from './merge-props.js'
import { mergeRefs } from './merge-refs.js'

export type RenderElement = ReactElement<Record<string, unknown>>

export function composeRender(
  render: RenderElement | undefined,
  ownProps: Record<string, unknown>,
  ownRef?: Ref<unknown>,
): ReactElement | null {
  if (render === undefined) return null

  const renderProps = render.props as Record<string, unknown>
  const renderPropRef = renderProps.ref as Ref<unknown> | undefined
  const legacyRef = (render as unknown as { ref?: Ref<unknown> }).ref
  const ownPropRef = ownProps.ref as Ref<unknown> | undefined

  const restRenderProps = { ...renderProps }
  delete restRenderProps.ref
  const restOwnProps = { ...ownProps }
  delete restOwnProps.ref

  const merged = mergeProps(restRenderProps, restOwnProps)
  const mergedRef = mergeRefs(renderPropRef, legacyRef, ownPropRef, ownRef)

  return cloneElement(render, { ...merged, ref: mergedRef })
}
```

Create `packages/react/src/internal/composition/index.ts`:

```ts
export { mergeProps } from './merge-props.js'
export { mergeRefs } from './merge-refs.js'
export { composeRender, type RenderElement } from './render.js'
```

- [ ] **Step 6: Run the tests and confirm they pass**

Run: `pnpm test -- tests/internal/composition.test.ts tests/internal/merge-refs.test.ts`

Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add packages/react/src/internal/composition tests/internal/composition.test.ts tests/internal/merge-refs.test.ts
git -c user.name='xunserver' -c user.email='16137311+xunserver@users.noreply.github.com' commit -m "feat(react): add internal render composition and merge primitives" -m "Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 2: Controlled / uncontrolled state helpers

**Files:**
- Create: `packages/react/src/internal/state/use-controllable-state.ts`
- Create: `packages/react/src/internal/state/use-open-state.ts`
- Create: `packages/react/src/internal/state/use-value-state.ts`
- Create: `packages/react/src/internal/state/use-checked-state.ts`
- Create: `packages/react/src/internal/state/use-pressed-state.ts`
- Create: `packages/react/src/internal/state/index.ts`
- Test: `tests/internal/controllable-state.test.tsx`
- Modify: root `package.json` devDependencies: add `jsdom`
- Modify: `pnpm install` lockfile

**Interfaces:**
- Produces: `useControllableState<T>(options: ControllableStateOptions<T>): readonly [T, (next: T | ((previous: T) => T)) => void]`
- Produces: `useOpenState`, `useValueState`, `useCheckedState`, `usePressedState`, each following §13 exactly.
- Controlled means `value !== undefined`. In controlled mode the hook never updates local state; it only calls `onChange` when the value actually changes. In uncontrolled mode it updates local state and calls `onChange`.

- [ ] **Step 1: Add jsdom for hook tests**

Run: `pnpm add -D jsdom@31.0.1 -w` (use the exact version pnpm resolves; record it in `package.json`).

- [ ] **Step 2: Write the failing hook test**

Create `tests/internal/controllable-state.test.tsx`:

```tsx
// @vitest-environment jsdom
import { act, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useCheckedState } from '../../packages/react/src/internal/state/use-checked-state.ts'
import { useControllableState } from '../../packages/react/src/internal/state/use-controllable-state.ts'
import { useOpenState } from '../../packages/react/src/internal/state/use-open-state.ts'
import { usePressedState } from '../../packages/react/src/internal/state/use-pressed-state.ts'
import { useValueState } from '../../packages/react/src/internal/state/use-value-state.ts'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

function render(element: React.ReactElement) {
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  act(() => root.render(element))
  return {
    container,
    rerender: (next: React.ReactElement) => act(() => root.render(next)),
    unmount: () => {
      act(() => root.unmount())
      container.remove()
    },
  }
}

afterEach(() => {
  document.body.replaceChildren()
})

describe('useControllableState', () => {
  it('updates uncontrolled state and reports changes', () => {
    const onChange = vi.fn()
    function Harness() {
      const [count, setCount] = useControllableState({ value: undefined, defaultValue: 0, onChange })
      return <button onClick={() => setCount((previous) => previous + 1)}>{count}</button>
    }
    const view = render(<Harness />)
    const button = view.container.querySelector('button')!
    act(() => button.click())
    expect(button.textContent).toBe('1')
    expect(onChange).toHaveBeenLastCalledWith(1)
    view.unmount()
  })

  it('does not update controlled state but reports the requested value', () => {
    const onChange = vi.fn()
    function Harness() {
      const [open, setOpen] = useOpenState({ open: true, onOpenChange: onChange })
      return <button onClick={() => setOpen(false)}>{open ? 'open' : 'closed'}</button>
    }
    const view = render(<Harness />)
    const button = view.container.querySelector('button')!
    act(() => button.click())
    expect(button.textContent).toBe('open')
    expect(onChange).toHaveBeenCalledWith(false)
    view.unmount()
  })

  it('follows a controlled prop change', () => {
    function Harness({ open }: { open: boolean }) {
      const [value] = useOpenState({ open })
      return <span>{value ? 'open' : 'closed'}</span>
    }
    const view = render(<Harness open={false} />)
    expect(view.container.textContent).toBe('closed')
    view.rerender(<Harness open />)
    expect(view.container.textContent).toBe('open')
    view.unmount()
  })

  it('does not report a no-op change', () => {
    const onChange = vi.fn()
    function Harness() {
      const [open, setOpen] = useOpenState({ defaultOpen: false, onOpenChange: onChange })
      return <button onClick={() => setOpen(false)}>{open ? 'open' : 'closed'}</button>
    }
    const view = render(<Harness />)
    act(() => view.container.querySelector('button')!.click())
    expect(onChange).not.toHaveBeenCalled()
    view.unmount()
  })

  it('exposes the §13 vocabulary wrappers with uncontrolled defaults', () => {
    function Harness() {
      const [open, setOpen] = useOpenState({})
      const [value, setValue] = useValueState({})
      const [checked, setChecked] = useCheckedState({})
      const [pressed, setPressed] = usePressedState({})
      return (
        <div>
          <button onClick={() => setOpen(true)}>{open ? 'open' : 'closed'}</button>
          <button onClick={() => setValue('a')}>{value || 'none'}</button>
          <button onClick={() => setChecked(true)}>{checked ? 'checked' : 'unchecked'}</button>
          <button onClick={() => setPressed(true)}>{pressed ? 'pressed' : 'idle'}</button>
        </div>
      )
    }
    const view = render(<Harness />)
    const buttons = [...view.container.querySelectorAll('button')]
    for (const button of buttons) act(() => button.click())
    expect(buttons.map((button) => button.textContent)).toEqual(['open', 'a', 'checked', 'pressed'])
    view.unmount()
  })
})
```

- [ ] **Step 3: Run the test and confirm it fails**

Run: `pnpm test -- tests/internal/controllable-state.test.tsx`

Expected: FAIL because the state modules do not exist.

- [ ] **Step 4: Implement the generic helper**

Create `packages/react/src/internal/state/use-controllable-state.ts`:

```ts
'use client'

import { useCallback, useRef, useState } from 'react'

export interface ControllableStateOptions<T> {
  value: T | undefined
  defaultValue: T
  onChange: ((value: T) => void) | undefined
}

export function useControllableState<T>(
  options: ControllableStateOptions<T>,
): readonly [T, (next: T | ((previous: T) => T)) => void] {
  const { value, defaultValue, onChange } = options
  const isControlled = value !== undefined
  const [internalValue, setInternalValue] = useState(defaultValue)
  const currentValue = isControlled ? value : internalValue

  const valueRef = useRef(currentValue)
  valueRef.current = currentValue
  const onChangeRef = useRef(onChange)
  onChangeRef.current = onChange

  const setValue = useCallback(
    (next: T | ((previous: T) => T)) => {
      const resolved =
        typeof next === 'function' ? (next as (previous: T) => T)(valueRef.current) : next
      if (Object.is(resolved, valueRef.current)) return
      if (!isControlled) {
        valueRef.current = resolved
        setInternalValue(resolved)
      }
      onChangeRef.current?.(resolved)
    },
    [isControlled],
  )

  return [currentValue, setValue] as const
}
```

- [ ] **Step 5: Implement the four vocabulary wrappers**

Create `packages/react/src/internal/state/use-open-state.ts`:

```ts
'use client'

import { useControllableState } from './use-controllable-state.js'

export interface OpenStateProps {
  open?: boolean | undefined
  defaultOpen?: boolean | undefined
  onOpenChange?: ((open: boolean) => void) | undefined
}

export function useOpenState({ open, defaultOpen = false, onOpenChange }: OpenStateProps) {
  return useControllableState({ value: open, defaultValue: defaultOpen, onChange: onOpenChange })
}
```

Create `use-value-state.ts`, `use-checked-state.ts`, `use-pressed-state.ts` with the same shape and the exact keys `value` / `defaultValue` / `onValueChange`, `checked` / `defaultChecked` / `onCheckedChange`, `pressed` / `defaultPressed` / `onPressedChange`. Defaults: `''` for value, `false` for checked and pressed.

Create `state/index.ts`:

```ts
export { useControllableState, type ControllableStateOptions } from './use-controllable-state.js'
export { useOpenState, type OpenStateProps } from './use-open-state.js'
export { useValueState, type ValueStateProps } from './use-value-state.js'
export { useCheckedState, type CheckedStateProps } from './use-checked-state.js'
export { usePressedState, type PressedStateProps } from './use-pressed-state.js'
```

- [ ] **Step 6: Run the test and confirm it passes**

Run: `pnpm test -- tests/internal/controllable-state.test.tsx`

Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add package.json pnpm-lock.yaml packages/react/src/internal/state tests/internal/controllable-state.test.tsx
git -c user.name='xunserver' -c user.email='16137311+xunserver@users.noreply.github.com' commit -m "feat(react): add internal controlled and uncontrolled state helpers" -m "Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 3: Allowed React Context topics

> **Order note:** Task 4 creates `engine/adapter.ts` and the engine dependencies. Execute Task 4 before this task if starting from a clean tree, because `DirectionProvider` imports `EngineDirectionProvider` from that adapter.

**Files:**
- Create: `packages/react/src/internal/context/direction.tsx`
- Create: `packages/react/src/internal/context/locale.tsx`
- Create: `packages/react/src/internal/context/portal-container.tsx`
- Create: `packages/react/src/internal/context/services.tsx`
- Create: `packages/react/src/internal/context/index.ts`
- Test: `tests/internal/context.test.tsx`

**Interfaces:**
- `DirectionProvider` props: `{ direction: 'ltr' | 'rtl'; children?: ReactNode }`; `useDirection(override?)` defaults to `'ltr'`.
- `LocaleProvider` props: `{ locale: string; children?: ReactNode }`; `useLocale()` defaults to `'en'`.
- `PortalContainerProvider` props: `{ container: Element | DocumentFragment | null; children?: ReactNode }`; `usePortalContainer()` returns the container or `undefined`.
- `ServicesProvider` props: `{ services: Readonly<Record<string, unknown>>; children?: ReactNode }`; `useServices()` returns the stable reference. No visual token values.
- Direction also feeds the engine's direction provider so engine primitives inherit the same direction.

- [ ] **Step 1: Write the failing context test**

Create `tests/internal/context.test.tsx`:

```tsx
// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DirectionProvider, useDirection } from '../../packages/react/src/internal/context/direction.tsx'
import { LocaleProvider, useLocale } from '../../packages/react/src/internal/context/locale.tsx'
import {
  PortalContainerProvider,
  usePortalContainer,
} from '../../packages/react/src/internal/context/portal-container.tsx'
import { ServicesProvider, useServices } from '../../packages/react/src/internal/context/services.tsx'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

function render(element: React.ReactElement) {
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  act(() => root.render(element))
  return {
    container,
    unmount: () => {
      act(() => root.unmount())
      container.remove()
    },
  }
}

afterEach(() => {
  document.body.replaceChildren()
})

describe('allowed context topics', () => {
  it('provides direction, locale, portal container, and stable services', () => {
    const portalContainer = document.createElement('div')
    const services = Object.freeze({ scrollLock: { lock: vi.fn() } })
    function Probe() {
      const direction = useDirection()
      const locale = useLocale()
      const container = usePortalContainer()
      const receivedServices = useServices()
      return (
        <span
          data-direction={direction}
          data-locale={locale}
          data-container={container === portalContainer ? 'same' : 'different'}
          data-services={receivedServices === services ? 'same' : 'different'}
        />
      )
    }
    const view = render(
      <DirectionProvider direction="rtl">
        <LocaleProvider locale="de-DE">
          <PortalContainerProvider container={portalContainer}>
            <ServicesProvider services={services}>
              <Probe />
            </ServicesProvider>
          </PortalContainerProvider>
        </LocaleProvider>
      </DirectionProvider>,
    )
    const probe = view.container.querySelector('span')!
    expect(probe.dataset.direction).toBe('rtl')
    expect(probe.dataset.locale).toBe('de-DE')
    expect(probe.dataset.container).toBe('same')
    expect(probe.dataset.services).toBe('same')
    view.unmount()
  })

  it('uses ltr and en defaults without providers', () => {
    function Probe() {
      return <span data-direction={useDirection()} data-locale={useLocale()} />
    }
    const view = render(<Probe />)
    const probe = view.container.querySelector('span')!
    expect(probe.dataset.direction).toBe('ltr')
    expect(probe.dataset.locale).toBe('en')
    view.unmount()
  })
})
```

- [ ] **Step 2: Run the test and confirm it fails**

Run: `pnpm test -- tests/internal/context.test.tsx`

Expected: FAIL because the context modules do not exist.

- [ ] **Step 3: Implement the four context modules**

Create `direction.tsx`:

```tsx
'use client'

import { createContext, useContext, type ReactNode } from 'react'
import { EngineDirectionProvider } from '../engine/adapter.js'

export type Direction = 'ltr' | 'rtl'

const DirectionContext = createContext<Direction | undefined>(undefined)

export interface DirectionProviderProps {
  direction: Direction
  children?: ReactNode
}

export function DirectionProvider({ direction, children }: DirectionProviderProps) {
  return (
    <DirectionContext.Provider value={direction}>
      <EngineDirectionProvider dir={direction}>{children}</EngineDirectionProvider>
    </DirectionContext.Provider>
  )
}

export function useDirection(override?: Direction): Direction {
  const context = useContext(DirectionContext)
  return override ?? context ?? 'ltr'
}
```

Create `locale.tsx`, `portal-container.tsx`, and `services.tsx` with the exact interfaces above. `createContext` values are references/strings only; do not read CSS variables or tokens.

Create `context/index.ts` exporting the providers and hooks.

- [ ] **Step 4: Run the test and confirm it passes**

Run: `pnpm test -- tests/internal/context.test.tsx`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/react/src/internal/context tests/internal/context.test.tsx
git -c user.name='xunserver' -c user.email='16137311+xunserver@users.noreply.github.com' commit -m "feat(react): add internal locale direction portal and service contexts" -m "Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 4: Engine adapter and ADR

**Files:**
- Modify: `packages/react/package.json` (engine dependencies)
- Create: `packages/react/src/internal/engine/adapter.ts`
- Create: `docs/adr/PRIM-001-behavior-engine.md`
- Modify: `docs/superpowers/plans/2026-09-16-xui-v1-phase-index.md` (link this plan)
- Modify: `pnpm-lock.yaml`

**Interfaces:**
- `adapter.ts` re-exports exactly: `EngineDialog`, `EnginePopover`, `EnginePortal`, `EnginePresence`, `EngineFocusScope`, `EngineDismissableLayer`, `EnginePopper`, `EngineDirectionProvider`, `EngineRemoveScroll`.
- No other internal file imports an engine package directly.
- Pinned direct dependencies:
  - `@radix-ui/react-dialog` `1.3.2`
  - `@radix-ui/react-direction` `1.2.1`
  - `@radix-ui/react-dismissable-layer` `1.2.2`
  - `@radix-ui/react-focus-scope` `1.3.2`
  - `@radix-ui/react-popover` `1.3.2`
  - `@radix-ui/react-popper` `1.4.1`
  - `@radix-ui/react-portal` `1.2.1`
  - `@radix-ui/react-presence` `1.1.12`
  - `react-remove-scroll` `2.7.2`

- [ ] **Step 1: Add the pinned engine dependencies**

Run:

```bash
pnpm --filter @xui/react add @radix-ui/react-dialog@1.3.2 @radix-ui/react-direction@1.2.1 @radix-ui/react-dismissable-layer@1.2.2 @radix-ui/react-focus-scope@1.3.2 @radix-ui/react-popover@1.3.2 @radix-ui/react-popper@1.4.1 @radix-ui/react-portal@1.2.1 @radix-ui/react-presence@1.1.12 react-remove-scroll@2.7.2
```

Expected: `packages/react/package.json` gains a `dependencies` block; `pnpm-lock.yaml` updates.

- [ ] **Step 2: Create the adapter**

Create `packages/react/src/internal/engine/adapter.ts`:

```ts
'use client'

export { Dialog as EngineDialog } from '@radix-ui/react-dialog'
export { DirectionProvider as EngineDirectionProvider } from '@radix-ui/react-direction'
export { DismissableLayer as EngineDismissableLayer } from '@radix-ui/react-dismissable-layer'
export { FocusScope as EngineFocusScope } from '@radix-ui/react-focus-scope'
export { Popover as EnginePopover } from '@radix-ui/react-popover'
export { Popper as EnginePopper } from '@radix-ui/react-popper'
export { Portal as EnginePortal } from '@radix-ui/react-portal'
export { Presence as EnginePresence } from '@radix-ui/react-presence'
export { RemoveScroll as EngineRemoveScroll } from 'react-remove-scroll'
```

- [ ] **Step 3: Write the ADR**

Create `docs/adr/PRIM-001-behavior-engine.md` with:

- Status: Accepted (2026-12-06).
- Context: architecture §§9.2, 9.3, 52, 53; the engine must own focus, dismiss, nested layers, scroll lock, and collision positioning; engine types must not leak.
- Decision: Radix UI primitives, pinned as direct `@xui/react` dependencies, exposed only through `src/internal/engine/adapter.ts`.
- Alternatives considered: Base UI `1.0.0-rc.0` (named by architecture, but RC and low-level internals not exported); React Aria (mature but hook-first, more XUI-owned composition and algorithm wiring); custom implementation (rejected by ARCH-009).
- Mapping table matching the Engine Decision section above.
- Consequences: replacement requires rewriting one adapter file; engine versions are pinned; engine packages are bundled dependencies, never peer APIs; no engine CSS variables or data attributes are documented as public contract.
- Enforcement: the contract test `tests/architecture/internal-contract.test.ts`.

- [ ] **Step 4: Link the plan from the phase index**

Modify the Phase 2 row of `docs/superpowers/plans/2026-09-16-xui-v1-phase-index.md`:

```md
| 2 | Internal Infrastructure | `@xui/react` `src/internal/*` (unpublished) | [phase-2 implementation](./2026-12-06-phase-2-internal-infrastructure-implementation.md) | [phase-2](./2026-09-16-phase-2-internal-infrastructure.md) |
```

Add the same plan to the "Next action" section after the Phase 1 entry.

- [ ] **Step 5: Verify typecheck**

Run: `pnpm typecheck`

Expected: PASS. The adapter compiles, and no internal file imports an engine package yet.

- [ ] **Step 6: Commit**

```bash
git add packages/react/package.json pnpm-lock.yaml packages/react/src/internal/engine/adapter.ts docs/adr/PRIM-001-behavior-engine.md docs/superpowers/plans/2026-09-16-xui-v1-phase-index.md
git -c user.name='xunserver' -c user.email='16137311+xunserver@users.noreply.github.com' commit -m "feat(react): add replaceable behavior engine adapter and ADR" -m "Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 5: Shared overlay primitives

**Files:**
- Create: `packages/react/src/internal/overlay/portal.tsx`
- Create: `packages/react/src/internal/overlay/position.tsx`
- Create: `packages/react/src/internal/overlay/focus.tsx`
- Create: `packages/react/src/internal/overlay/dismiss.tsx`
- Create: `packages/react/src/internal/overlay/layer.tsx`
- Create: `packages/react/src/internal/overlay/presence.tsx`
- Create: `packages/react/src/internal/overlay/scroll-lock.tsx`
- Test: `tests/architecture/internal-contract.test.ts` (start with source-level assertions)

**Interfaces:**
- `Portal`: `{ container?: Element | DocumentFragment | null; children?: ReactNode }`. Falls back to `usePortalContainer()`, then the engine default.
- `Presence`: `{ present: boolean; children: ReactElement }`.
- `FocusScope`: `{ trapped?: boolean; loop?: boolean; onMountAutoFocus?: (event: Event) => void; onUnmountAutoFocus?: (event: Event) => void; children?: ReactNode }`.
- `Dismiss`: `{ disableOutsidePointerEvents?: boolean; onEscapeKeyDown?: (event: KeyboardEvent) => void; onPointerDownOutside?: (event: Event) => void; onFocusOutside?: (event: Event) => void; onInteractOutside?: (event: Event) => void; onDismiss?: () => void; children?: ReactNode }`.
- `Layer`: `Dismiss` minus `disableOutsidePointerEvents`, plus `modal?: boolean`; modal sets `disableOutsidePointerEvents`.
- `Position`: namespace `{ Root, Anchor, Content, Arrow }` over the engine Popper. `Content` accepts only whitelisted position props plus native div props.
- `ScrollLock`: `{ enabled?: boolean; allowPinchZoom?: boolean; removeScrollBar?: boolean; children?: ReactNode }`.

All modules carry `'use client'` as their first statement. No module contains algorithm code for focus, dismiss, layers, scroll lock, or positioning.

- [ ] **Step 1: Write the failing contract test**

Create `tests/architecture/internal-contract.test.ts`:

```ts
import { readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { repoRoot, readRepoText } from './helpers.ts'

const internalRoot = path.join(repoRoot(), 'packages/react/src/internal')

function walk(dir: string): string[] {
  const out: string[] = []
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name)
    if (statSync(full).isDirectory()) out.push(...walk(full))
    else if (/\.(ts|tsx)$/.test(name)) out.push(full)
  }
  return out
}

const enginePackages = ['@radix-ui/', 'react-remove-scroll', '@floating-ui/']
const algorithmPatterns = [
  /document\.activeElement/,
  /getBoundingClientRect/,
  /ResizeObserver/,
  /MutationObserver/,
  /addEventListener\(/,
  /requestAnimationFrame\(/,
  /computePosition/,
  /tabbable/i,
]

describe('internal engine boundary', () => {
  it('imports engine packages only from the adapter', () => {
    const offenders: string[] = []
    for (const file of walk(internalRoot)) {
      const relative = path.relative(repoRoot(), file)
      if (relative.endsWith('internal/engine/adapter.ts')) continue
      const source = readFileSync(file, 'utf8')
      if (enginePackages.some((name) => source.includes(name))) offenders.push(relative)
    }
    expect(offenders).toEqual([])
  })

  it('does not contain XUI-owned interaction algorithm code', () => {
    const offenders: string[] = []
    for (const file of walk(internalRoot)) {
      const relative = path.relative(repoRoot(), file)
      if (relative.endsWith('internal/engine/adapter.ts')) continue
      const source = readFileSync(file, 'utf8')
      for (const pattern of algorithmPatterns) {
        if (pattern.test(source)) offenders.push(`${relative} matches ${pattern}`)
      }
    }
    expect(offenders).toEqual([])
  })

  it('marks every interactive internal module as a client module', () => {
    const offenders: string[] = []
    for (const file of walk(internalRoot)) {
      const relative = path.relative(repoRoot(), file)
      if (!/\/(overlay|state|context)\//.test(relative)) continue
      if (relative.endsWith('/index.ts')) continue
      const firstLine = readFileSync(file, 'utf8').split('\n')[0]?.trim()
      if (firstLine !== "'use client'") offenders.push(relative)
    }
    expect(offenders).toEqual([])
  })

  it('does not put visual tokens into context modules', () => {
    const contextDir = path.join(internalRoot, 'context')
    for (const file of walk(contextDir)) {
      const source = readFileSync(file, 'utf8')
      expect(source).not.toMatch(/--xui-/)
      expect(source).not.toMatch(/\btokens?\b/i)
    }
  })
})

describe('public internal documentation', () => {
  it('does not document engine CSS variables or attributes', () => {
    for (const relative of ['packages/react/src/styles.css', 'packages/react/README.md']) {
      const source = readRepoText(relative)
      expect(source).not.toMatch(/--radix-/)
      expect(source).not.toMatch(/--floating-ui-/)
      expect(source).not.toMatch(/data-radix-/)
    }
  })
})
```

- [ ] **Step 2: Run the test and confirm it fails**

Run: `pnpm test -- tests/architecture/internal-contract.test.ts`

Expected: FAIL because the overlay modules do not exist and the non-adapter engine boundary is not yet exercised.

- [ ] **Step 3: Implement the primitives**

Create each module from the interfaces above. Key implementation rules:

- Import engine components only from `../engine/adapter.js`.
- `Portal` adds nothing but container resolution:

```tsx
'use client'

import type { ReactNode } from 'react'
import { usePortalContainer } from '../context/portal-container.js'
import { EnginePortal } from '../engine/adapter.js'

export interface PortalProps {
  container?: Element | DocumentFragment | null
  children?: ReactNode
}

export function Portal({ container, children }: PortalProps) {
  const contextContainer = usePortalContainer()
  return <EnginePortal container={container === undefined ? contextContainer : container}>{children}</EnginePortal>
}
```

- `Presence` wraps `EnginePresence`.
- `FocusScope` wraps `EngineFocusScope`, defaulting `trapped` and `loop` to `false`.
- `Dismiss` wraps `EngineDismissableLayer` and forwards the documented callbacks.
- `Layer` composes `Dismiss` with `disableOutsidePointerEvents={modal}`.
- `Position` uses `EnginePopper.Root/Anchor/Content/Arrow` with XUI-owned prop types; do not re-export engine types. Use `forwardRef` for `Anchor`, `Content`, and `Arrow`.
- `ScrollLock` wraps `EngineRemoveScroll` with `enabled`, `allowPinchZoom`, and `removeScrollBar`.

- [ ] **Step 4: Run the contract test and typecheck**

Run: `pnpm test -- tests/architecture/internal-contract.test.ts && pnpm typecheck`

Expected: PASS. The contract test now scans real modules, and the client-directive test proves each interactive module starts with `'use client'`.

- [ ] **Step 5: Commit**

```bash
git add packages/react/src/internal/overlay tests/architecture/internal-contract.test.ts
git -c user.name='xunserver' -c user.email='16137311+xunserver@users.noreply.github.com' commit -m "feat(react): add internal portal position focus dismiss presence layer and scroll lock adapters" -m "Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 6: Modal and floating overlay adapters

**Files:**
- Create: `packages/react/src/internal/overlay/modal.tsx`
- Create: `packages/react/src/internal/overlay/floating.tsx`
- Create: `packages/react/src/internal/overlay/index.ts`
- Create: `packages/react/src/internal/index.ts`
- Modify: `tests/architecture/internal-contract.test.ts` (add adapter behavioral checks if needed)

**Interfaces:**
- `ModalOverlay`, `ModalOverlayTrigger`, `ModalOverlayPortal`, `ModalOverlayBackdrop`, `ModalOverlayContent`, `ModalOverlayTitle`, `ModalOverlayDescription`, `ModalOverlayClose`.
- `FloatingOverlay`, `FloatingOverlayTrigger`, `FloatingOverlayAnchor`, `FloatingOverlayPortal`, `FloatingOverlayContent`, `FloatingOverlayClose`.
- Both roots accept `{ open?, defaultOpen?, onOpenChange?, modal?, children? }` and normalize through `useOpenState`.
- Both content adapters pass through native div props and only the whitelisted semantic callbacks. They never expose engine-only props (`trapFocus`, `disableOutsidePointerEvents`, `branchRegistry`, `onPlaced`, middleware, etc.).

- [ ] **Step 1: Implement the modal adapter**

Create `packages/react/src/internal/overlay/modal.tsx`:

```tsx
'use client'

import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import { usePortalContainer } from '../context/portal-container.js'
import { EngineDialog } from '../engine/adapter.js'
import { useOpenState } from '../state/use-open-state.js'

export interface ModalOverlayProps {
  open?: boolean | undefined
  defaultOpen?: boolean | undefined
  onOpenChange?: ((open: boolean) => void) | undefined
  modal?: boolean | undefined
  children?: ReactNode
}

export function ModalOverlay({ open, defaultOpen, onOpenChange, modal = true, children }: ModalOverlayProps) {
  const [resolvedOpen, setOpen] = useOpenState({ open, defaultOpen, onOpenChange })
  return (
    <EngineDialog.Root open={resolvedOpen} onOpenChange={setOpen} modal={modal}>
      {children}
    </EngineDialog.Root>
  )
}

export const ModalOverlayTrigger = forwardRef<HTMLButtonElement, ComponentPropsWithoutRef<'button'>>(
  function ModalOverlayTrigger(props, ref) {
    return <EngineDialog.Trigger {...props} ref={ref} />
  },
)
```

Implement `ModalOverlayPortal` with `EngineDialog.Portal` and the portal-container context, `ModalOverlayBackdrop` with `EngineDialog.Overlay`, `ModalOverlayContent` with `EngineDialog.Content`, and title/description/close wrappers. `ModalOverlayContent` props extend `ComponentPropsWithoutRef<'div'>` with only `onEscapeKeyDown`, `onPointerDownOutside`, `onFocusOutside`, `onInteractOutside`, `onOpenAutoFocus`, `onCloseAutoFocus`, and `forceMount`.

- [ ] **Step 2: Implement the floating adapter**

Create `packages/react/src/internal/overlay/floating.tsx` with `EnginePopover`. The content accepts native div props plus `side`, `align`, `sideOffset`, `alignOffset`, `avoidCollisions`, `collisionPadding`, `onEscapeKeyDown`, `onPointerDownOutside`, `onOpenAutoFocus`, `onCloseAutoFocus`, and `forceMount`. Do not pass through `trapFocus` or `disableOutsidePointerEvents`.

- [ ] **Step 3: Create the internal barrels**

Create `overlay/index.ts` exporting every adapter and its XUI-owned prop type. Create `internal/index.ts` re-exporting `composition`, `state`, `context`, and `overlay`. Neither file is referenced from `packages/react/src/index.ts` and neither is added to `package.json#exports`.

- [ ] **Step 4: Run typecheck and the internal contract test**

Run: `pnpm typecheck && pnpm test -- tests/architecture/internal-contract.test.ts`

Expected: PASS. The engine boundary test still finds engine imports only in the adapter.

- [ ] **Step 5: Commit**

```bash
git add packages/react/src/internal/overlay packages/react/src/internal/index.ts
git -c user.name='xunserver' -c user.email='16137311+xunserver@users.noreply.github.com' commit -m "feat(react): add internal modal and floating overlay adapters" -m "Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 7: Public `VisuallyHidden`

**Files:**
- Create: `packages/react/src/visually-hidden/visually-hidden.tsx`
- Modify: `packages/react/src/index.ts`
- Modify: `packages/react/src/styles.css`
- Test: `tests/architecture/public-surface.test.ts`

**Interfaces:**
- `VisuallyHidden` forwards a ref to an `HTMLSpanElement` and accepts native span props.
- Exported from `@xui/react` root only.
- CSS class `.xui-visually-hidden` lives in `@layer xui.components`.
- No `'use client'`, no browser globals, no engine imports.

- [ ] **Step 1: Write the failing public-surface test**

Create `tests/architecture/public-surface.test.ts`:

```ts
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { readRepoJson, readRepoText, repoRoot } from './helpers.ts'

function publicDeclarationClosure(entry: string): string[] {
  const seen = new Set<string>()
  const sources: string[] = []
  const visit = (file: string) => {
    if (seen.has(file) || !existsSync(file)) return
    seen.add(file)
    const source = readFileSync(file, 'utf8')
    sources.push(source)
    for (const match of source.matchAll(/from ['"](\.[^'"]+)['"]/g)) {
      const specifier = match[1]!
      const candidate = path.resolve(path.dirname(file), specifier)
      visit(candidate)
      visit(candidate.replace(/\.js$/, '.d.ts'))
    }
  }
  visit(path.join(repoRoot(), entry))
  return sources
}

describe('@xui/react public surface', () => {
  it('exports VisuallyHidden and no composition aliases', () => {
    const source = readRepoText('packages/react/src/index.ts')
    expect(source).toContain('VisuallyHidden')
    expect(source).not.toMatch(/\basChild\b/)
    expect(source).not.toMatch(/\bcomponent\s*:/)
    expect(source).not.toMatch(/\bas\s*:/)
  })

  it('keeps engine types out of the public declaration closure', () => {
    const closure = publicDeclarationClosure(
      path.join(repoRoot(), 'packages/react/dist/index.d.ts'),
    )
    expect(closure.length).toBeGreaterThan(0)
    const text = closure.join('\n')
    for (const forbidden of [
      '@radix-ui',
      'react-remove-scroll',
      '@floating-ui',
      'DismissableLayer',
      'FocusScope',
      'PopperContent',
      'asChild',
    ]) {
      expect(text).not.toContain(forbidden)
    }
  })

  it('ships only the documented VisuallyHidden CSS class from this phase', () => {
    const css = readRepoText('packages/react/src/styles.css')
    expect(css).toContain('.xui-visually-hidden')
    expect(css).not.toMatch(/--radix-/)
  })

  it('keeps the public export map free of internal subpaths', () => {
    const pkg = readRepoJson<{ exports: Record<string, unknown> }>('packages/react/package.json')
    expect(Object.keys(pkg.exports)).toEqual(['.', './styles.css', './package.json'])
  })
})
```

- [ ] **Step 2: Run the test and confirm it fails**

Run: `pnpm build && pnpm test -- tests/architecture/public-surface.test.ts`

Expected: FAIL because `VisuallyHidden` does not exist and the built `dist/index.d.ts` does not export it.

- [ ] **Step 3: Implement `VisuallyHidden` and its CSS**

Create `packages/react/src/visually-hidden/visually-hidden.tsx`:

```tsx
import { forwardRef, type ComponentPropsWithoutRef } from 'react'

export interface VisuallyHiddenProps extends ComponentPropsWithoutRef<'span'> {}

export const VisuallyHidden = forwardRef<HTMLSpanElement, VisuallyHiddenProps>(
  function VisuallyHidden({ className, ...props }, ref) {
    const classes = className === undefined ? 'xui-visually-hidden' : `xui-visually-hidden ${className}`
    return <span ref={ref} className={classes} {...props} />
  },
)
```

Update `packages/react/src/index.ts`:

```ts
export { VisuallyHidden, type VisuallyHiddenProps } from './visually-hidden/visually-hidden.js'
```

Add to `packages/react/src/styles.css` inside `@layer xui.components`:

```css
.xui-visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  clip-path: inset(50%);
  white-space: nowrap;
  border-width: 0;
}
```

- [ ] **Step 4: Build and run the public-surface test**

Run: `pnpm build && pnpm test -- tests/architecture/public-surface.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/react/src/visually-hidden packages/react/src/index.ts packages/react/src/styles.css tests/architecture/public-surface.test.ts
git -c user.name='xunserver' -c user.email='16137311+xunserver@users.noreply.github.com' commit -m "feat(react): publish the native VisuallyHidden primitive" -m "Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 8: Consumer typecheck and package allowlist

**Files:**
- Create: `tests/consumer/tsconfig.json`
- Create: `tests/consumer/public-api.tsx`
- Modify: root `package.json` scripts
- Modify: `tests/architecture/verify-scripts.test.ts`
- Modify: `tests/architecture/package-graph.test.ts`

**Interfaces:**
- `pnpm typecheck:consumer` compiles a consumer against the built `@xui/react` export map.
- Negative `@ts-expect-error` assertions prove: no `Dialog`/`Popover` public exports, no `@xui/react/internal/*` subpath, no `asChild`, no `as`.
- The published package set is exactly `@xui/react`, `@xui/theme`, `@xui/tailwind`, `@xui/data-grid`.

- [ ] **Step 1: Write the failing consumer typecheck**

Create `tests/consumer/tsconfig.json`:

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "noEmit": true,
    "composite": false,
    "declaration": false,
    "declarationMap": false,
    "jsx": "react-jsx",
    "lib": ["ES2022", "DOM"],
    "types": ["node"]
  },
  "include": ["**/*.ts", "**/*.tsx"]
}
```

Create `tests/consumer/public-api.tsx`:

```tsx
import { VisuallyHidden } from '@xui/react'

export const hidden = <VisuallyHidden>Screen reader only</VisuallyHidden>

// @ts-expect-error -- Dialog is not part of the Phase 2 public API
import { Dialog } from '@xui/react'

// @ts-expect-error -- engine and internal subpaths are not exported
import { composeRender } from '@xui/react/internal/composition/render.js'

// @ts-expect-error -- the public contract does not accept asChild
export const asChild = <VisuallyHidden asChild />

// @ts-expect-error -- the public contract does not accept as
export const asAlias = <VisuallyHidden as="div" />
```

Add to root `package.json`:

```json
"typecheck:consumer": "tsc -p tests/consumer/tsconfig.json --pretty false",
"verify": "pnpm build && pnpm typecheck && pnpm test && pnpm typecheck:consumer && pnpm pack:check"
```

- [ ] **Step 2: Run it and confirm the positive case fails for the right reason**

Run: `pnpm build && pnpm typecheck:consumer`

Expected: FAIL if any `@ts-expect-error` is unused or the public import is broken. If TypeScript accepts `asChild`/`as` through the broad span props type, replace those two assertions with a narrower `VisuallyHiddenProps` check that proves the keys are absent:

```tsx
// @ts-expect-error -- asChild is not present on the public props
const asChildKey: keyof import('@xui/react').VisuallyHiddenProps = 'asChild'
```

- [ ] **Step 3: Update the script contract test**

Modify `tests/architecture/verify-scripts.test.ts` so the expected `verify` string includes `pnpm typecheck:consumer` in the same position, and assert `typecheck:consumer` points at `tests/consumer/tsconfig.json`.

- [ ] **Step 4: Update the package allowlist test**

In `tests/architecture/package-graph.test.ts`, add:

```ts
const published = ['@xui/react', '@xui/theme', '@xui/tailwind', '@xui/data-grid']

it('publishes exactly the four XUI packages', () => {
  const dirs = readdirSync(path.join(repoRoot(), 'packages'))
  const names = dirs
    .map((dir) => path.join(repoRoot(), 'packages', dir, 'package.json'))
    .filter((file) => existsSync(file))
    .map((file) => JSON.parse(readFileSync(file, 'utf8')) as { name: string })
    .map((pkg) => pkg.name)
    .sort()
  expect(names).toEqual([...published].sort())
})
```

- [ ] **Step 5: Run the tests and the consumer typecheck**

Run: `pnpm build && pnpm typecheck:consumer && pnpm test -- tests/architecture/verify-scripts.test.ts tests/architecture/package-graph.test.ts`

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add package.json tests/consumer tests/architecture/verify-scripts.test.ts tests/architecture/package-graph.test.ts
git -c user.name='xunserver' -c user.email='16137311+xunserver@users.noreply.github.com' commit -m "test: lock the public type surface and package allowlist" -m "Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 9: Browser proof for the internal overlay adapter

**Files:**
- Create: `fixtures/vite-react/src/OverlayProbe.tsx`
- Modify: `fixtures/vite-react/src/App.tsx`
- Create: `tests/browser/overlay.spec.ts`
- Modify: `playwright.config.ts` only if a new project is needed (prefer the existing `vite-react` project)
- Modify: `fixtures/next-rsc/app/page.tsx`
- Modify: `tests/architecture/fixtures-next-rsc.test.ts`

**Interfaces:**
- `OverlayProbe` imports the internal overlay adapter by relative source path and renders throwaway test-only overlays. It is not a public component and is not exported from `@xui/react`.
- Browser tests cover: focus enters the content, Tab is trapped, Escape dismisses, focus returns to the trigger, body scroll locks while modal is open and unlocks after close, nested Escape closes only the top layer, floating content positions with a `data-side` value and dismisses on Escape without locking scroll.
- `VisuallyHidden` renders in the Next server component page.

- [ ] **Step 1: Create the throwaway probe**

Create `fixtures/vite-react/src/OverlayProbe.tsx`:

```tsx
import {
  FloatingOverlay,
  FloatingOverlayContent,
  FloatingOverlayPortal,
  FloatingOverlayTrigger,
  ModalOverlay,
  ModalOverlayBackdrop,
  ModalOverlayClose,
  ModalOverlayContent,
  ModalOverlayDescription,
  ModalOverlayPortal,
  ModalOverlayTitle,
  ModalOverlayTrigger,
} from '../../../packages/react/src/internal/overlay/index.js'

function NestedModal() {
  return (
    <ModalOverlay>
      <ModalOverlayTrigger data-testid="nested-trigger">Open nested</ModalOverlayTrigger>
      <ModalOverlayPortal>
        <ModalOverlayContent data-testid="nested-content">
          <ModalOverlayTitle>Nested overlay</ModalOverlayTitle>
          <ModalOverlayDescription>Nested layer probe</ModalOverlayDescription>
          <button data-testid="nested-button">Nested action</button>
        </ModalOverlayContent>
      </ModalOverlayPortal>
    </ModalOverlay>
  )
}

export function OverlayProbe() {
  return (
    <section aria-label="internal overlay probe">
      <ModalOverlay>
        <ModalOverlayTrigger data-testid="overlay-trigger">Open test overlay</ModalOverlayTrigger>
        <ModalOverlayPortal>
          <ModalOverlayBackdrop data-testid="overlay-backdrop" />
          <ModalOverlayContent data-testid="overlay-content">
            <ModalOverlayTitle>Test overlay</ModalOverlayTitle>
            <ModalOverlayDescription>Internal adapter probe</ModalOverlayDescription>
            <input data-testid="overlay-input" aria-label="Overlay input" />
            <button data-testid="overlay-second">Second action</button>
            <ModalOverlayClose data-testid="overlay-close">Close</ModalOverlayClose>
            <NestedModal />
          </ModalOverlayContent>
        </ModalOverlayPortal>
      </ModalOverlay>

      <FloatingOverlay>
        <FloatingOverlayTrigger data-testid="floating-trigger">Open floating</FloatingOverlayTrigger>
        <FloatingOverlayPortal>
          <FloatingOverlayContent data-testid="floating-content">
            Floating content
          </FloatingOverlayContent>
        </FloatingOverlayPortal>
      </FloatingOverlay>
    </section>
  )
}
```

Modify `fixtures/vite-react/src/App.tsx` to render `<OverlayProbe />` once.

- [ ] **Step 2: Write the failing browser test**

Create `tests/browser/overlay.spec.ts`:

```ts
import { expect, test } from '@playwright/test'

test.describe('internal overlay adapter', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'Chromium is the XUI browser gate')

  test('traps focus, locks scroll, restores focus, and dismisses on Escape', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'vite-react', 'internal overlay probe lives in vite-react')
    await page.goto('/')
    const trigger = page.getByTestId('overlay-trigger')
    const content = page.getByTestId('overlay-content')

    await expect(page.getByTestId('overlay-content')).toHaveCount(0)
    await trigger.click()
    await expect(content).toBeVisible()
    await expect(page.getByTestId('overlay-input')).toBeFocused()

    for (let index = 0; index < 6; index += 1) {
      await page.keyboard.press('Tab')
      const inside = await page.evaluate(
        () => document.activeElement?.closest('[data-testid="overlay-content"]') !== null,
      )
      expect(inside).toBe(true)
    }

    const lockedOverflow = await page.evaluate(() => document.body.style.overflow)
    expect(lockedOverflow).toBe('hidden')

    await page.keyboard.press('Escape')
    await expect(content).toHaveCount(0)
    await expect(trigger).toBeFocused()
    const restoredOverflow = await page.evaluate(() => document.body.style.overflow)
    expect(restoredOverflow).not.toBe('hidden')
  })

  test('dismisses only the topmost nested modal', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'vite-react', 'internal overlay probe lives in vite-react')
    await page.goto('/')
    await page.getByTestId('overlay-trigger').click()
    await expect(page.getByTestId('overlay-content')).toBeVisible()

    await page.getByTestId('nested-trigger').click()
    await expect(page.getByTestId('nested-content')).toBeVisible()
    await expect(page.getByTestId('overlay-content')).toBeVisible()

    await page.keyboard.press('Escape')
    await expect(page.getByTestId('nested-content')).toHaveCount(0)
    await expect(page.getByTestId('overlay-content')).toBeVisible()

    await page.keyboard.press('Escape')
    await expect(page.getByTestId('overlay-content')).toHaveCount(0)
  })

  test('positions floating content and dismisses it without locking scroll', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'vite-react', 'internal overlay probe lives in vite-react')
    await page.goto('/')
    await page.getByTestId('floating-trigger').click()
    const content = page.getByTestId('floating-content')
    await expect(content).toBeVisible()

    const side = await content.getAttribute('data-side')
    expect(['top', 'right', 'bottom', 'left']).toContain(side)
    expect(await page.evaluate(() => document.body.style.overflow)).not.toBe('hidden')

    await page.keyboard.press('Escape')
    await expect(content).toHaveCount(0)
  })
})
```

- [ ] **Step 3: Run the browser test and confirm it fails**

Run: `pnpm --filter @xui/fixture-vite-react run build && pnpm exec playwright test tests/browser/overlay.spec.ts --project=vite-react`

Expected: FAIL because the probe does not build or the overlay behavior is not yet wired.

- [ ] **Step 4: Fix only integration issues**

Likely fixes: Vite `server.fs.allow` for source-relative imports during preview build (build does not use the dev server, so usually no change), or Playwright needing an existing `data-side` attribute name. Do not add public exports or copy overlay code into the fixture. If Vite cannot resolve `.js` specifiers to `.tsx` sources outside the fixture root, add a local alias in `fixtures/vite-react/vite.config.ts` mapping the internal directory to its source path; do not change package exports.

- [ ] **Step 5: Render VisuallyHidden in the Next server fixture**

Modify `fixtures/next-rsc/app/page.tsx`:

```tsx
import { VisuallyHidden } from '@xui/react'

export default function Page() {
  return (
    <>
      <h1>XUI next-rsc fixture</h1>
      <VisuallyHidden>Server-rendered screen reader text</VisuallyHidden>
    </>
  )
}
```

Update `tests/architecture/fixtures-next-rsc.test.ts` to assert the page imports and renders `VisuallyHidden` and still has no `use client`.

- [ ] **Step 6: Re-run the browser test**

Run: `pnpm --filter @xui/fixture-vite-react run build && pnpm exec playwright test tests/browser/overlay.spec.ts --project=vite-react`

Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add fixtures/vite-react/src/OverlayProbe.tsx fixtures/vite-react/src/App.tsx fixtures/vite-react/vite.config.ts tests/browser/overlay.spec.ts fixtures/next-rsc/app/page.tsx tests/architecture/fixtures-next-rsc.test.ts
git -c user.name='xunserver' -c user.email='16137311+xunserver@users.noreply.github.com' commit -m "test: prove internal overlay focus dismiss layer scroll lock and position behavior" -m "Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 10: Documentation and changeset

**Files:**
- Create: `.changeset/phase-2-internal-infrastructure.md`
- Modify: `packages/react/README.md`
- Modify: `README.md`

- [ ] **Step 1: Add the changeset**

Create `.changeset/phase-2-internal-infrastructure.md`:

```md
---
"@xui/react": minor
---

Add the public `VisuallyHidden` primitive and complete Phase 2 internal
infrastructure. Composition (`render`), prop/ref/event merging, controlled state
helpers, allowed context topics, and the §19 overlay adapters now live under
`packages/react/src/internal/` and are not exported. Complex overlay behavior is
provided by a pinned behavior engine behind one internal adapter; engine types,
props, CSS variables, and instances are not part of the public contract.
```

- [ ] **Step 2: Update package and root documentation**

`packages/react/README.md` must state:

- Public API in Phase 2 is `VisuallyHidden` only.
- `.xui-visually-hidden` is the documented class.
- `src/internal/*` is unpublished and not reachable through the export map.
- The behavior engine is an implementation dependency, not a peer dependency; consumers do not install it.
- Composition is `render={<Element />}`; `as` / `asChild` / `component` are not part of the contract.
- Internal modules carry `'use client'` where interactive; `VisuallyHidden` is server-compatible.

`README.md` must update the Phase 1-only paragraph to describe Phase 2 and list the commands.

- [ ] **Step 3: Verify documentation contract tests**

Run: `pnpm test -- tests/architecture/internal-contract.test.ts`

Expected: PASS; no engine CSS variables or data attributes are documented.

- [ ] **Step 4: Commit**

```bash
git add .changeset/phase-2-internal-infrastructure.md packages/react/README.md README.md
git -c user.name='xunserver' -c user.email='16137311+xunserver@users.noreply.github.com' commit -m "docs: document the Phase 2 public surface and internal boundary" -m "Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 11: Full gate and pull request

**Files:**
- No source changes unless the gate finds a defect.

- [ ] **Step 1: Run install and the full verify gate**

```bash
pnpm install
pnpm verify
```

Expected: PASS. `verify` runs build, package typecheck, all Vitest contract and unit tests, the consumer typecheck, and dry-run packing.

- [ ] **Step 2: Run the browser gate**

```bash
pnpm exec playwright install chromium
pnpm test:browser
```

Expected: PASS for all four fixture projects.

- [ ] **Step 3: Confirm the worktree is clean of generated artifacts**

```bash
git status --short
```

Expected: empty. `dist`, `.next`, `playwright-report`, `test-results`, and `*.tgz` stay ignored.

- [ ] **Step 4: Push and open the pull request**

```bash
git push -u origin xui/phase-2-internal-infrastructure
gh pr create --title "Phase 2: internal infrastructure" --body "<evidence body>"
```

The PR body must include:

- The Phase 2 Definition-of-Done checklist, each line tied to a command or test.
- Engine choice and ADR link; what the adapter hides.
- Commands run with results.
- Deferred items and why.
- `🤖 Generated with [Claude Code](https://claude.com/claude-code)`

- [ ] **Step 5: Watch checks and resolve failures**

Run `gh pr checks --watch` and fix failures on the branch. Do not merge the PR.

---

## Summary

After this plan:

- `@xui/react` exports exactly one new public component, `VisuallyHidden`.
- The internal composition mechanism merges props, refs, handlers, classes, styles, and ARIA without aliases.
- Controlled/uncontrolled state follows §13 for `open`, `value`, `checked`, and `pressed`.
- React Context carries only locale, direction, portal container, and stable service references.
- Portal, Position, Focus, Dismiss, Layer, Presence, and ScrollLock exist as internal adapters over one engine.
- A consumer typecheck cannot import engine types or internal subpaths.
- The browser gate proves focus trap/restore, Escape dismissal, nested overlay ordering, modal scroll lock, and floating positioning through the internal adapter.

## Definition of Done evidence

| Scope DoD | Evidence |
| --- | --- |
| `render` merge preserves className, ref, native handlers, and ARIA from both sides | `tests/internal/composition.test.ts`, `tests/internal/merge-refs.test.ts` |
| Public package types cannot import engine types | `tests/consumer/public-api.tsx` (`@ts-expect-error`), `pnpm typecheck:consumer`, `tests/architecture/public-surface.test.ts` |
| Browser test opens/closes a test-only overlay: focus trapped, restored, Escape dismisses, modal scroll locks | `tests/browser/overlay.spec.ts` against `fixtures/vite-react/src/OverlayProbe.tsx` |
| `VisuallyHidden` exported and no `@xui/tailwind` / `@xui/data-grid` dependency | `tests/architecture/public-surface.test.ts`, `tests/architecture/package-graph.test.ts`, `packages/react/package.json` |
| No `as` / `asChild` / `component` | `tests/consumer/public-api.tsx`, `tests/architecture/public-surface.test.ts` |
| No XUI-owned interaction algorithms | `tests/architecture/internal-contract.test.ts` |
| No engine leakage into public `.d.ts` / CSS | `tests/architecture/public-surface.test.ts`, `tests/architecture/internal-contract.test.ts` |
| No browser globals at module top level | existing `tests/architecture/rsc-boundary.test.ts`, Next RSC fixture, `tests/architecture/internal-contract.test.ts` |
| Do not publish internal packages | `tests/architecture/package-graph.test.ts` |
| Engine replaceable behind one adapter | `tests/architecture/internal-contract.test.ts`, `docs/adr/PRIM-001-behavior-engine.md` |

## Deferred

- Public Button, Input, Field, Popover, and Dialog: Phase 3. Phase 2 only ships `VisuallyHidden`.
- Public `render` prop on components: the mechanism and its tests exist internally; it becomes public when Phase 3 components use it.
- Tooltip/menu keyboard behavior, roving focus, typeahead, select keyboard behavior: Phase 4–5, delegated to the same engine.
- Collection virtualization and realtime helpers: Phase 9 / application.
- DataGrid and resize engine choices: Phase 9 and Phase 6.

## Self-Review

- Every Phase 2 scope bullet maps to a task.
- Every Definition-of-Done line maps to a test or command.
- The plan never adds a public component other than `VisuallyHidden`.
- The plan never adds `as`, `asChild`, or `component`.
- The plan keeps engine imports inside one adapter file.
- The plan keeps visual tokens out of context and out of CSS variables added by this phase.
- The plan uses the repository's exact commit identity and trailer.
