# Phase 3 First Validation Components Implementation Plan

> **Superseded detail (ADR `PRIM-002`):** `Popover` and `Dialog` use the engine's high-level Popover and Dialog through the internal `floating.tsx` and `modal.tsx` adapters. The Phase 2 low-level portal/focus/dismiss/presence wrappers were removed because they had no production call site. Later text that names those wrappers is historical; the public contract (open vocabulary, portal output, focus trap, Escape, outside press, scroll lock, collision positioning) is unchanged. Phase 4 also corrects the public prop leak: engine callbacks and `modal` are not public.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship exactly five public components — `Button`, `Input`, `Field`, `Popover`, `Dialog` — as the first honest validation that the frozen XUI architecture is implementable: semantic tokens become component-local CSS variables, Tailwind utilities still win, native APIs survive, compound APIs stay shallow, the Phase 2 high-level floating/modal adapters are reused without leaking the behavior engine, form semantics stay outside a form framework, and Server Component imports do not break.

**Architecture:** Each component owns one public folder under `packages/react/src/<component>/` plus an explicit subpath export. `Button` and `Input` are presentational leaves. `Field` owns the label/description/error DOM, generated IDs, and ARIA propagation through an internal context; `Input` consumes that context so placing it inside `Field.Root` is enough. `Popover` and `Dialog` are shallow namespaced compounds that wrap the Phase 2 internal floating/modal adapters, so focus trap/restore, Escape, outside press, layer ordering, collision positioning, and modal scroll lock remain engine-owned. All visual values map semantic tokens into component-local variables (`--button-*`, `--input-*`, `--popover-*`, `--dialog-*`) and live in `@layer xui.components`.

**Tech Stack:** React 19.1, TypeScript 5.9 (`NodeNext`, strict, `exactOptionalPropertyTypes`), pnpm 11.25, Node >= 22.13, Vitest 3.2.4 + jsdom 31.0.1, Playwright 1.55.0, Vite 7.1.12, Next.js 15.5.25, Radix UI primitives behind the Phase 2 adapter (ADR `PRIM-001`).

**Spec:** `docs/architecture.md` §§2, 4.4, 8.2–8.5, 10–16, 19–20 (Dialog + Popover only), 34, 45–52, 55–57; scope `docs/superpowers/plans/2026-09-16-phase-3-first-validation-components.md`; phase index `docs/superpowers/plans/2026-09-16-xui-v1-phase-index.md`; ADRs `PRIM-001`, `DS-001`.

## Global Constraints

Copied from `docs/architecture.md` and the Phase 3 scope. Every task implicitly includes this section.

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
- Implement exactly five public components: Button, Input, Field, Popover, Dialog. Do not add IconButton, ButtonGroup, Toggle, InputGroup, Textarea, Checkbox, Select, Combobox, Tooltip, Menu, AlertDialog, Drawer, Tabs, or a public `Label`.
- The only composition API is `render={<Element />}`. Do not export `as`, `asChild`, or `component`.
- Do not reimplement focus trap/restore, outside press, Escape dismissal, nested overlay behavior, scroll lock, or collision positioning. Use the Phase 2 high-level floating/modal adapters.
- Do not leak engine packages, types, props, CSS variables, data attributes, or instances into public `.d.ts` or documented CSS.
- No `window` / `document` / `localStorage` / `ResizeObserver` at module top level. Interactive leaves carry `'use client'` themselves.
- Do not add a public `color`, `block`, `icon`, `iconPosition`, `rounded`, or `elevation` Button prop.
- Do not use browser `:invalid` as application validation timing. Use `invalid`, `aria-invalid`, and `data-invalid`.
- No `!important`, high-specificity selector chains, global resets, or global element styling in XUI CSS.
- Do not touch mutable git config. Commit with `git -c user.name='xunserver' -c user.email='16137311+xunserver@users.noreply.github.com' commit ...`.
- Do not disable, skip, or `--no-verify` a check.

## Public Contract Decisions

These are the contracts this phase documents, tests, and changesets.

| Component | Public parts | Structural classes | Stable state attributes |
| --- | --- | --- | --- |
| `Button` | simple | `.xui-button` | `data-variant`, `data-size`, `data-loading`, `data-disabled`, `aria-busy` |
| `Input` | simple | `.xui-input` | `data-invalid`, `data-disabled`, `aria-invalid` |
| `Field` | `Root`, `Label`, `Description`, `Error` | `.xui-field`, `.xui-field-label`, `.xui-field-description`, `.xui-field-error` | `data-invalid`, `data-required`, `data-disabled` |
| `Popover` | `Root`, `Trigger`, `Content`, `Close` | `.xui-popover-trigger`, `.xui-popover-content`, `.xui-popover-close` | engine-owned `data-state`, `data-side`, `data-align` |
| `Dialog` | `Root`, `Trigger`, `Content`, `Header`, `Body`, `Footer`, `Title`, `Description`, `Close` | `.xui-dialog-overlay`, `.xui-dialog-content`, `.xui-dialog-header`, `.xui-dialog-body`, `.xui-dialog-footer`, `.xui-dialog-title`, `.xui-dialog-description`, `.xui-dialog-close` | engine-owned `data-state` |

Component-local variables (mapped from semantic tokens, not a global registry):

```text
Button  --button-bg --button-fg --button-border
Input   --input-bg --input-fg --input-border
Popover --popover-bg --popover-border
Dialog  --dialog-bg
```

Client boundaries:

```text
Button       'use client' (activation guards; still SSR-rendered)
Input        'use client' (reads Field context)
Field        'use client' (useId, context, description registration)
Popover      'use client'
Dialog       'use client'
```

Root `packages/react/src/index.ts` stays a server-safe re-export barrel. Consumers import Button/Input/Field/Popover/Dialog from `@xui/react` without adding `'use client'` to repair packaging; Next owns the client boundary for the leaves that declare it.

## File Structure

```text
xui/
├─ packages/react/
│  ├─ package.json                                      # MODIFY: subpath exports
│  ├─ README.md                                         # MODIFY: five components, classes, states
│  ├─ src/
│  │  ├─ index.ts                                       # MODIFY: root re-exports
│  │  ├─ styles.css                                     # MODIFY: component CSS
│  │  ├─ button/
│  │  │  ├─ button.tsx                                  # CREATE
│  │  │  └─ index.ts                                    # CREATE
│  │  ├─ input/
│  │  │  ├─ input.tsx                                   # CREATE
│  │  │  └─ index.ts                                    # CREATE
│  │  ├─ field/
│  │  │  ├─ field-context.ts                            # CREATE
│  │  │  ├─ field.tsx                                   # CREATE
│  │  │  └─ index.ts                                    # CREATE
│  │  ├─ popover/
│  │  │  ├─ popover.tsx                                 # CREATE
│  │  │  └─ index.ts                                    # CREATE
│  │  └─ dialog/
│  │     ├─ dialog.tsx                                  # CREATE
│  │     └─ index.ts                                    # CREATE
├─ tests/
│  ├─ components/
│  │  ├─ button.test.tsx                                # CREATE (jsdom)
│  │  ├─ input.test.tsx                                 # CREATE (jsdom)
│  │  └─ field.test.tsx                                 # CREATE (jsdom)
│  ├─ browser/
│  │  ├─ components.spec.ts                             # CREATE: behavior + a11y
│  │  └─ next-rsc.spec.ts                               # CREATE: SSR + hydration
│  ├─ architecture/
│  │  ├─ public-surface.test.ts                         # MODIFY: five exports + subpaths
│  │  ├─ react-package.test.ts                          # MODIFY: subpath export map
│  │  └─ phase-3-contract.test.ts                       # CREATE: classes/states/no forbidden props
│  ├─ consumer/public-api.tsx                           # MODIFY: positive API + negatives
│  └─ package-artifact/packed-install.test.ts           # MODIFY: subpath import from tarball
├─ fixtures/
│  ├─ vite-react/src/ComponentProbe.tsx                 # CREATE
│  ├─ vite-react/src/App.tsx                            # MODIFY: mount probe
│  ├─ no-tailwind/src/ComponentProbe.tsx                # CREATE
│  ├─ no-tailwind/src/App.tsx                           # MODIFY: mount probe
│  ├─ company-theme/src/ComponentProbe.tsx              # CREATE
│  ├─ company-theme/src/App.tsx                         # MODIFY: mount probe
│  ├─ next-rsc/app/ComponentProbe.tsx                   # CREATE: 'use client' fixture demo
│  └─ next-rsc/app/page.tsx                             # MODIFY: server-render Button + client probe
├─ docs/superpowers/plans/2026-09-16-xui-v1-phase-index.md  # MODIFY: plan link
└─ .changeset/phase-3-first-validation-components.md    # CREATE
```

Implementation order is sequential. The five slices share `packages/react/package.json`, `src/index.ts`, `src/styles.css`, the consumer typecheck, and the browser fixtures, so parallel subagents would conflict on the same files. Each slice is committed separately after its focused tests pass.

---

### Task 1: `Button`

**Files:**
- Create: `packages/react/src/button/button.tsx`
- Create: `packages/react/src/button/index.ts`
- Test: `tests/components/button.test.tsx`
- Modify: `packages/react/src/index.ts`
- Modify: `packages/react/package.json`
- Modify: `packages/react/src/styles.css`
- Modify: `tests/consumer/public-api.tsx`
- Modify: `tests/architecture/public-surface.test.ts`
- Modify: `tests/architecture/react-package.test.ts`

**Interfaces:**
- Produces: `type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'`
- Produces: `type ButtonSize = 'xs' | 'sm' | 'md' | 'lg'`
- Produces: `interface ButtonProps extends Omit<React.ComponentPropsWithoutRef<'button'>, 'color'> { variant?: ButtonVariant | undefined; size?: ButtonSize | undefined; loading?: boolean | undefined; render?: React.ReactElement<Record<string, unknown>> | undefined }`
- Produces: `const Button: React.ForwardRefExoticComponent<ButtonProps & React.RefAttributes<HTMLButtonElement>>`
- Defaults: `variant="secondary"`, `size="md"`, `type="button"`.
- `loading` sets `aria-busy="true"` and `data-loading`, blocks click/keyboard activation, never sets the native `disabled` attribute, and keeps the element focusable.
- `disabled` sets native `disabled` on a native button and `data-disabled`; with `render`, it sets `aria-disabled="true"` and `data-disabled` instead.
- `render={<a href="/orders" />}` merges className/style/event handlers/ARIA/refs through `composeRender`.

- [ ] **Step 1: Write the failing Button test**

Create `tests/components/button.test.tsx`:

```tsx
// @vitest-environment jsdom
import { act, createElement, type ReactElement } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Button } from '../../packages/react/src/button/button.tsx'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

function render(element: ReactElement) {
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

describe('Button', () => {
  it('defaults to a secondary md native button', () => {
    const view = render(createElement(Button, null, 'Save'))
    const button = view.container.querySelector('button')!
    expect(button.type).toBe('button')
    expect(button.className).toBe('xui-button')
    expect(button.getAttribute('data-variant')).toBe('secondary')
    expect(button.getAttribute('data-size')).toBe('md')
    expect(button.hasAttribute('data-loading')).toBe(false)
    view.unmount()
  })

  it('maps variants and sizes to data attributes and merges className', () => {
    const view = render(
      createElement(Button, { variant: 'danger', size: 'lg', className: 'extra' }, 'Delete'),
    )
    const button = view.container.querySelector('button')!
    expect(button.getAttribute('data-variant')).toBe('danger')
    expect(button.getAttribute('data-size')).toBe('lg')
    expect(button.className).toBe('xui-button extra')
    view.unmount()
  })

  it('keeps loading focusable, exposes aria-busy, and blocks activation', () => {
    const onClick = vi.fn()
    const view = render(
      createElement(Button, { loading: true, onClick }, 'Saving'),
    )
    const button = view.container.querySelector('button')!
    expect(button.disabled).toBe(false)
    expect(button.getAttribute('aria-busy')).toBe('true')
    expect(button.hasAttribute('data-loading')).toBe(true)

    act(() => {
      button.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
    })
    expect(onClick).not.toHaveBeenCalled()
    view.unmount()
  })

  it('still calls the consumer onClick when not loading', () => {
    const onClick = vi.fn()
    const view = render(createElement(Button, { onClick }, 'Save'))
    const button = view.container.querySelector('button')!
    act(() => {
      button.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
    })
    expect(onClick).toHaveBeenCalledTimes(1)
    view.unmount()
  })

  it('composes with render and merges className, handlers, href, and ref', () => {
    const onClick = vi.fn()
    const ref = { current: null as HTMLAnchorElement | null }
    const view = render(
      createElement(
        Button,
        {
          render: createElement('a', { href: '/orders', className: 'link', onClick }),
          ref,
          className: 'xui-button-extra',
        },
        'Orders',
      ),
    )
    const link = view.container.querySelector('a')!
    expect(link.getAttribute('href')).toBe('/orders')
    expect(link.className).toBe('link xui-button xui-button-extra')
    expect(link.getAttribute('data-variant')).toBe('secondary')
    expect(ref.current).toBe(link)
    act(() => {
      link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
    })
    expect(onClick).toHaveBeenCalledTimes(1)
    view.unmount()
  })
})
```

- [ ] **Step 2: Run the test and confirm it fails**

Run: `pnpm test -- tests/components/button.test.tsx`

Expected: FAIL because `packages/react/src/button/button.tsx` does not exist.

- [ ] **Step 3: Implement `Button`**

Create `packages/react/src/button/button.tsx`:

```tsx
import {
  forwardRef,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
  type MouseEvent,
  type ReactElement,
} from 'react'
import { composeRender } from '../internal/composition/render.js'

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg'

export interface ButtonProps extends Omit<ComponentPropsWithoutRef<'button'>, 'color'> {
  variant?: ButtonVariant | undefined
  size?: ButtonSize | undefined
  loading?: boolean | undefined
  render?: ReactElement<Record<string, unknown>> | undefined
}

function joinClassNames(...values: Array<string | undefined>): string {
  return values.filter((value): value is string => Boolean(value)).join(' ')
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'secondary',
    size = 'md',
    loading = false,
    disabled = false,
    render,
    type = 'button',
    className,
    onClickCapture,
    onKeyDown,
    ...rest
  },
  ref,
) {
  const blockActivation = loading
    ? (event: MouseEvent<HTMLElement>) => {
        event.preventDefault()
        event.stopPropagation()
      }
    : onClickCapture

  const ownProps: Record<string, unknown> = {
    ...rest,
    className: joinClassNames('xui-button', className),
    'data-variant': variant,
    'data-size': size,
    'data-disabled': disabled ? '' : undefined,
    'data-loading': loading ? '' : undefined,
    'aria-busy': loading ? true : undefined,
    onClickCapture: blockActivation,
    onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
      if (loading && (event.key === 'Enter' || event.key === ' ')) {
        event.preventDefault()
        event.stopPropagation()
        return
      }
      onKeyDown?.(event as KeyboardEvent<HTMLButtonElement>)
    },
  }

  if (render === undefined) {
    ownProps.type = type
    ownProps.disabled = disabled
    return <button {...(ownProps as ComponentPropsWithoutRef<'button'>)} ref={ref} />
  }

  if (disabled) ownProps['aria-disabled'] = true
  return composeRender(render, ownProps, ref)
})
```

Create `packages/react/src/button/index.ts`:

```ts
export { Button, type ButtonProps, type ButtonSize, type ButtonVariant } from './button.js'
```

- [ ] **Step 4: Add Button CSS**

Append inside the existing `@layer xui.components { ... }` block in `packages/react/src/styles.css`:

```css
  .xui-button {
    --button-bg: var(--xui-surface-raised);
    --button-fg: var(--xui-foreground);
    --button-border: var(--xui-border);

    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--xui-space-1);
    height: var(--xui-control-height-md);
    padding-inline: var(--xui-space-3);
    border: 1px solid var(--button-border);
    border-radius: var(--xui-radius-control);
    background-color: var(--button-bg);
    color: var(--button-fg);
    font-family: var(--xui-font-sans);
    font-size: var(--xui-font-size-md);
    font-weight: 500;
    line-height: var(--xui-line-height-tight);
    white-space: nowrap;
    cursor: pointer;
    user-select: none;
    transition:
      background-color var(--xui-duration-fast) var(--xui-ease-standard),
      border-color var(--xui-duration-fast) var(--xui-ease-standard),
      color var(--xui-duration-fast) var(--xui-ease-standard);
  }

  .xui-button[data-size='xs'] {
    height: var(--xui-control-height-xs);
    padding-inline: var(--xui-space-2);
    font-size: var(--xui-font-size-xs);
  }

  .xui-button[data-size='sm'] {
    height: var(--xui-control-height-sm);
    padding-inline: var(--xui-space-2);
    font-size: var(--xui-font-size-sm);
  }

  .xui-button[data-size='lg'] {
    height: var(--xui-control-height-lg);
    padding-inline: var(--xui-space-4);
    font-size: var(--xui-font-size-lg);
  }

  .xui-button[data-variant='primary'] {
    --button-bg: var(--xui-primary);
    --button-fg: var(--xui-primary-foreground);
    --button-border: var(--xui-primary);
  }

  .xui-button[data-variant='outline'] {
    --button-bg: transparent;
    --button-border: var(--xui-border);
  }

  .xui-button[data-variant='ghost'] {
    --button-bg: transparent;
    --button-border: transparent;
  }

  .xui-button[data-variant='danger'] {
    --button-bg: var(--xui-danger);
    --button-fg: var(--xui-background);
    --button-border: var(--xui-danger);
  }

  .xui-button[data-variant='primary']:hover:not([data-disabled]),
  .xui-button[data-variant='secondary']:hover:not([data-disabled]),
  .xui-button[data-variant='danger']:hover:not([data-disabled]) {
    background-color: color-mix(in srgb, var(--button-bg) 88%, var(--xui-foreground));
  }

  .xui-button[data-variant='outline']:hover:not([data-disabled]),
  .xui-button[data-variant='ghost']:hover:not([data-disabled]) {
    background-color: var(--xui-muted);
  }

  .xui-button:focus-visible {
    outline: 2px solid var(--xui-focus-ring);
    outline-offset: 2px;
  }

  .xui-button[data-disabled] {
    cursor: not-allowed;
    opacity: 0.55;
  }

  .xui-button[data-loading] {
    cursor: progress;
  }
```

Danger is a solid fill whose foreground is `--xui-background`. Contrast is symmetric, so the DS-001 measured `danger / background` ratio (6.95:1 dark, 6.13:1 light) applies to the inverted pair. This avoids white-on-light-red, which would fail.

- [ ] **Step 5: Export the subpath and root re-export**

Add to `packages/react/package.json` before `"./styles.css"`:

```json
"./button": {
  "types": "./dist/button/index.d.ts",
  "import": "./dist/button/index.js"
},
```

Update `packages/react/src/index.ts`:

```ts
export { Button, type ButtonProps, type ButtonSize, type ButtonVariant } from './button/index.js'
export { VisuallyHidden, type VisuallyHiddenProps } from './visually-hidden/visually-hidden.js'
```

Update `tests/architecture/public-surface.test.ts`:
- Rename the export test and assert `Button` plus `VisuallyHidden` are present.
- Change the export-map expectation to `['.', './button', './styles.css', './package.json']`.

Update `tests/architecture/react-package.test.ts`:
- Assert `pkg.exports['./button']` equals `{ types: './dist/button/index.d.ts', import: './dist/button/index.js' }` instead of `undefined`.

- [ ] **Step 6: Run the focused tests and build**

Run: `pnpm test -- tests/components/button.test.tsx tests/architecture/public-surface.test.ts tests/architecture/react-package.test.ts`

Expected: PASS. If `public-surface` reads `dist`, run `pnpm build` first.

- [ ] **Step 7: Commit**

```bash
git add packages/react/src/button packages/react/src/index.ts packages/react/src/styles.css packages/react/package.json tests/components/button.test.tsx tests/architecture/public-surface.test.ts tests/architecture/react-package.test.ts
git -c user.name='xunserver' -c user.email='16137311+xunserver@users.noreply.github.com' commit -m "feat(react): add Button with variants, sizes, loading, and render composition" -m "Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 2: `Input` and `Field`

**Files:**
- Create: `packages/react/src/field/field-context.ts`
- Create: `packages/react/src/field/field.tsx`
- Create: `packages/react/src/field/index.ts`
- Create: `packages/react/src/input/input.tsx`
- Create: `packages/react/src/input/index.ts`
- Test: `tests/components/input.test.tsx`
- Test: `tests/components/field.test.tsx`
- Modify: `packages/react/src/index.ts`
- Modify: `packages/react/package.json`
- Modify: `packages/react/src/styles.css`
- Modify: `tests/consumer/public-api.tsx`
- Modify: `tests/architecture/public-surface.test.ts`
- Modify: `tests/architecture/react-package.test.ts`

**Interfaces:**
- Produces: `const Input: React.ForwardRefExoticComponent<InputProps & React.RefAttributes<HTMLInputElement>>`, where `InputProps extends React.ComponentPropsWithoutRef<'input'>`.
- Produces: `const Field` namespace: `Field.Root`, `Field.Label`, `Field.Description`, `Field.Error`.
- `Field.Root` props: native div props plus `invalid`, `required`, `disabled`, and `id` (the control id base).
- `Field.Root` generates stable IDs with `useId`: `controlId`, `labelId`, `descriptionId`, `errorId`. `labelId`/`descriptionId`/`errorId` are not control-owned.
- `Field.Label` renders a native `<label>` with `htmlFor={controlId}` unless the consumer supplies `htmlFor`.
- `Field.Description` registers its presence with the root so `Input` only references an existing description.
- `Field.Error` renders only while `invalid` is true; `Input` includes the error id in `aria-describedby` exactly when `invalid` is true.
- `Input` keeps the native React API: `onChange(event)`, `name`, `form`, `required`, `min`, `max`, `step`, `pattern`, `inputMode`, `autoComplete`/`autocomplete`, `value`, `defaultValue`. It has no `label`, `error`, `prefix`, or `suffix` prop.
- `invalid` propagates as `aria-invalid="true"` and `data-invalid`; it never becomes browser `:invalid` timing. `disabled` propagates as native `disabled` and `data-disabled`. `required` propagates as native `required` and `data-required`.

- [ ] **Step 1: Write the failing Field/Input tests**

Create `tests/components/field.test.tsx`:

```tsx
// @vitest-environment jsdom
import { act, createElement, type ReactElement } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Field } from '../../packages/react/src/field/field.tsx'
import { Input } from '../../packages/react/src/input/input.tsx'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

function render(element: ReactElement) {
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  act(() => root.render(element))
  return {
    container,
    rerender: (next: ReactElement) => act(() => root.render(next)),
    unmount: () => {
      act(() => root.unmount())
      container.remove()
    },
  }
}

afterEach(() => {
  document.body.replaceChildren()
})

function fieldDemo(props: { invalid?: boolean; required?: boolean; disabled?: boolean } = {}) {
  return createElement(
    Field.Root,
    props,
    createElement(Field.Label, null, 'Email'),
    createElement(Input, { name: 'email', defaultValue: 'a@b.c' }),
    createElement(Field.Description, null, 'We never share it.'),
    createElement(Field.Error, null, 'Enter a valid email.'),
  )
}

describe('Field and Input', () => {
  it('associates the native label and description with the control', () => {
    const view = render(fieldDemo())
    const label = view.container.querySelector('label')!
    const input = view.container.querySelector('input')!
    const description = view.container.querySelector('.xui-field-description')!

    expect(label.htmlFor).toBe(input.id)
    expect(input.id).not.toBe('')
    expect(input.getAttribute('aria-describedby')).toBe(description.id)
    expect(label.id).not.toBe('')
    expect(description.id).not.toBe('')
    expect(new Set([label.id, description.id, input.id]).size).toBe(3)
    view.unmount()
  })

  it('propagates invalid, required, and disabled without owning value', () => {
    const view = render(fieldDemo({ invalid: true, required: true, disabled: true }))
    const root = view.container.querySelector('.xui-field')!
    const input = view.container.querySelector('input')!
    const error = view.container.querySelector('.xui-field-error')!

    expect(root.hasAttribute('data-invalid')).toBe(true)
    expect(root.hasAttribute('data-required')).toBe(true)
    expect(root.hasAttribute('data-disabled')).toBe(true)
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(input.hasAttribute('data-invalid')).toBe(true)
    expect(input.required).toBe(true)
    expect(input.disabled).toBe(true)
    expect(input.getAttribute('aria-describedby')).toContain(error.id)
    expect(input.defaultValue).toBe('a@b.c')
    view.unmount()
  })

  it('renders no error element while valid, and drops the error reference', () => {
    const view = render(fieldDemo({ invalid: false }))
    expect(view.container.querySelector('.xui-field-error')).toBeNull()
    const describedBy = view.container.querySelector('input')!.getAttribute('aria-describedby')!
    expect(describedBy).not.toContain('-error')
    view.unmount()
  })

  it('lets explicit input props override Field propagation', () => {
    const view = render(
      createElement(
        Field.Root,
        { invalid: true, required: true, disabled: true },
        createElement(Input, {
          id: 'custom',
          required: false,
          disabled: false,
          'aria-invalid': 'false',
        }),
      ),
    )
    const input = view.container.querySelector('input')!
    expect(input.id).toBe('custom')
    expect(input.required).toBe(false)
    expect(input.disabled).toBe(false)
    expect(input.getAttribute('aria-invalid')).toBe('false')
    expect(input.hasAttribute('data-invalid')).toBe(false)
    view.unmount()
  })

  it('keeps the native onChange event API', () => {
    const onChange = vi.fn()
    const view = render(createElement(Input, { onChange, defaultValue: '' }))
    const input = view.container.querySelector('input')!
    input.value = 'typed'
    act(() => {
      input.dispatchEvent(new Event('input', { bubbles: true }))
    })
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange.mock.calls[0]![0].target.value).toBe('typed')
    view.unmount()
  })
})
```

Create `tests/components/input.test.tsx`:

```tsx
// @vitest-environment jsdom
import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it } from 'vitest'
import { Input } from '../../packages/react/src/input/input.tsx'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

afterEach(() => {
  document.body.replaceChildren()
})

describe('Input', () => {
  it('renders a native input with the documented class and native props', () => {
    const container = document.createElement('div')
    document.body.append(container)
    const root = createRoot(container)
    act(() =>
      root.render(
        createElement(Input, {
          name: 'symbol',
          form: 'trade-form',
          min: '1',
          max: '10',
          step: '1',
          pattern: '[A-Z]+',
          inputMode: 'text',
          autoComplete: 'off',
          required: true,
          className: 'extra',
          'data-testid': 'input',
        }),
      ),
    )
    const input = container.querySelector('input')!
    expect(input.className).toBe('xui-input extra')
    expect(input.name).toBe('symbol')
    expect(input.getAttribute('form')).toBe('trade-form')
    expect(input.min).toBe('1')
    expect(input.max).toBe('10')
    expect(input.step).toBe('1')
    expect(input.pattern).toBe('[A-Z]+')
    expect(input.inputMode).toBe('text')
    expect(input.autocomplete).toBe('off')
    expect(input.required).toBe(true)
    act(() => root.unmount())
  })

  it('does not turn aria-invalid="false" into data-invalid', () => {
    const container = document.createElement('div')
    document.body.append(container)
    const root = createRoot(container)
    act(() => root.render(createElement(Input, { 'aria-invalid': 'false' })))
    const input = container.querySelector('input')!
    expect(input.hasAttribute('data-invalid')).toBe(false)
    act(() => root.unmount())
  })
})
```

- [ ] **Step 2: Run the tests and confirm they fail**

Run: `pnpm test -- tests/components/field.test.tsx tests/components/input.test.tsx`

Expected: FAIL because the modules do not exist.

- [ ] **Step 3: Implement the Field context**

Create `packages/react/src/field/field-context.ts`:

```ts
'use client'

import { createContext, useContext } from 'react'

export interface FieldContextValue {
  controlId: string
  labelId: string
  descriptionId: string
  errorId: string
  invalid: boolean
  required: boolean
  disabled: boolean
  hasDescription: boolean
  registerDescription: () => () => void
}

export const FieldContext = createContext<FieldContextValue | null>(null)

export function useFieldContext(): FieldContextValue | null {
  return useContext(FieldContext)
}

export function useFieldPart(part: string): FieldContextValue {
  const field = useFieldContext()
  if (field === null) {
    throw new Error(`${part} must be rendered inside Field.Root`)
  }
  return field
}
```

- [ ] **Step 4: Implement `Field`**

Create `packages/react/src/field/field.tsx`:

```tsx
'use client'

import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from 'react'
import { FieldContext, useFieldPart, type FieldContextValue } from './field-context.js'

function joinClassNames(...values: Array<string | undefined>): string {
  return values.filter((value): value is string => Boolean(value)).join(' ')
}

export interface FieldRootProps extends ComponentPropsWithoutRef<'div'> {
  invalid?: boolean | undefined
  required?: boolean | undefined
  disabled?: boolean | undefined
  id?: string | undefined
}

export const FieldRoot = forwardRef<HTMLDivElement, FieldRootProps>(function FieldRoot(
  {
    invalid = false,
    required = false,
    disabled = false,
    id,
    className,
    children,
    ...props
  },
  ref,
) {
  const reactId = useId()
  const controlId = id ?? `${reactId}-control`
  const labelId = `${reactId}-label`
  const descriptionId = `${reactId}-description`
  const errorId = `${reactId}-error`

  const [hasDescription, setHasDescription] = useState(false)
  const registerDescription = useCallback(() => {
    setHasDescription(true)
    return () => setHasDescription(false)
  }, [])

  const value = useMemo<FieldContextValue>(
    () => ({
      controlId,
      labelId,
      descriptionId,
      errorId,
      invalid,
      required,
      disabled,
      hasDescription,
      registerDescription,
    }),
    [
      controlId,
      labelId,
      descriptionId,
      errorId,
      invalid,
      required,
      disabled,
      hasDescription,
      registerDescription,
    ],
  )

  return (
    <FieldContext.Provider value={value}>
      <div
        {...props}
        ref={ref}
        className={joinClassNames('xui-field', className)}
        data-invalid={invalid ? '' : undefined}
        data-required={required ? '' : undefined}
        data-disabled={disabled ? '' : undefined}
      >
        {children}
      </div>
    </FieldContext.Provider>
  )
})

export interface FieldLabelProps extends ComponentPropsWithoutRef<'label'> {}

export const FieldLabel = forwardRef<HTMLLabelElement, FieldLabelProps>(function FieldLabel(
  { className, htmlFor, id, children, ...props },
  ref,
) {
  const field = useFieldPart('Field.Label')
  return (
    <label
      {...props}
      ref={ref}
      id={id ?? field.labelId}
      htmlFor={htmlFor ?? field.controlId}
      className={joinClassNames('xui-field-label', className)}
      data-disabled={field.disabled ? '' : undefined}
    >
      {children}
    </label>
  )
})

export interface FieldDescriptionProps extends ComponentPropsWithoutRef<'div'> {}

export const FieldDescription = forwardRef<HTMLDivElement, FieldDescriptionProps>(
  function FieldDescription({ className, id, children, ...props }, ref) {
    const field = useFieldPart('Field.Description')
    useEffect(() => field.registerDescription(), [field.registerDescription])
    return (
      <div
        {...props}
        ref={ref}
        id={id ?? field.descriptionId}
        className={joinClassNames('xui-field-description', className)}
      >
        {children}
      </div>
    )
  },
)

export interface FieldErrorProps extends ComponentPropsWithoutRef<'div'> {}

export const FieldError = forwardRef<HTMLDivElement, FieldErrorProps>(function FieldError(
  { className, id, children, ...props },
  ref,
) {
  const field = useFieldPart('Field.Error')
  if (!field.invalid) return null
  return (
    <div
      {...props}
      ref={ref}
      id={id ?? field.errorId}
      className={joinClassNames('xui-field-error', className)}
      data-invalid=""
    >
      {children}
    </div>
  )
})

export const Field = {
  Root: FieldRoot,
  Label: FieldLabel,
  Description: FieldDescription,
  Error: FieldError,
}

export type FieldRootComponent = typeof FieldRoot
export type FieldLabelComponent = typeof FieldLabel
export type FieldDescriptionComponent = typeof FieldDescription
export type FieldErrorComponent = typeof FieldError
```

Note: `children` in `FieldRootProps` is inherited from `ComponentPropsWithoutRef<'div'>`; the explicit `ReactNode` import is only needed if we export a narrower props type. Remove it if unused.

- [ ] **Step 5: Implement `Input`**

Create `packages/react/src/input/input.tsx`:

```tsx
'use client'

import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { useFieldContext } from '../field/field-context.js'

export interface InputProps extends ComponentPropsWithoutRef<'input'> {}

function joinClassNames(...values: Array<string | undefined>): string {
  return values.filter((value): value is string => Boolean(value)).join(' ')
}

function isInvalidValue(value: InputProps['aria-invalid']): boolean {
  return value === true || value === 'true'
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    className,
    id,
    required,
    disabled,
    'aria-invalid': ariaInvalid,
    'aria-describedby': ariaDescribedBy,
    ...rest
  },
  ref,
) {
  const field = useFieldContext()
  const resolvedId = id ?? field?.controlId
  const resolvedRequired = required ?? field?.required
  const resolvedDisabled = disabled ?? field?.disabled
  const resolvedInvalid = ariaInvalid ?? (field?.invalid ? true : undefined)
  const invalid = isInvalidValue(resolvedInvalid)

  const describedBy = [
    field?.hasDescription ? field.descriptionId : undefined,
    invalid ? field?.errorId : undefined,
    ariaDescribedBy,
  ]
    .filter((value): value is string => Boolean(value))
    .join(' ')

  return (
    <input
      {...rest}
      ref={ref}
      id={resolvedId}
      required={resolvedRequired}
      disabled={resolvedDisabled}
      aria-invalid={resolvedInvalid}
      aria-describedby={describedBy === '' ? undefined : describedBy}
      className={joinClassNames('xui-input', className)}
      data-invalid={invalid ? '' : undefined}
      data-disabled={resolvedDisabled ? '' : undefined}
    />
  )
})
```

Create `packages/react/src/field/index.ts`:

```ts
export {
  Field,
  type FieldDescriptionProps,
  type FieldErrorProps,
  type FieldLabelProps,
  type FieldRootProps,
} from './field.js'
```

Do not export the flat part functions or the context module from the package barrel. The namespaced `Field` object is the public compound API; keeping the parts unexported avoids a parallel flat surface.

Create `packages/react/src/input/index.ts`:

```ts
export { Input, type InputProps } from './input.js'
```

- [ ] **Step 6: Add Input and Field CSS**

Append inside `@layer xui.components`:

```css
  .xui-input {
    --input-bg: var(--xui-surface-sunken);
    --input-fg: var(--xui-foreground);
    --input-border: var(--xui-border);

    height: var(--xui-control-height-md);
    padding-inline: var(--xui-space-2);
    border: 1px solid var(--input-border);
    border-radius: var(--xui-radius-control);
    background-color: var(--input-bg);
    color: var(--input-fg);
    font-family: var(--xui-font-sans);
    font-size: var(--xui-font-size-md);
  }

  .xui-input::placeholder {
    color: var(--xui-muted-foreground);
  }

  .xui-input:focus-visible {
    border-color: var(--xui-focus-ring);
    outline: 2px solid var(--xui-focus-ring);
    outline-offset: 1px;
  }

  .xui-input[data-invalid] {
    --input-border: var(--xui-danger);
  }

  .xui-input[data-disabled] {
    cursor: not-allowed;
    opacity: 0.55;
  }

  .xui-field {
    display: grid;
    gap: var(--xui-space-1);
  }

  .xui-field-label {
    color: var(--xui-foreground);
    font-family: var(--xui-font-sans);
    font-size: var(--xui-font-size-md);
    font-weight: 500;
  }

  .xui-field-description {
    color: var(--xui-muted-foreground);
    font-family: var(--xui-font-sans);
    font-size: var(--xui-font-size-sm);
  }

  .xui-field-error {
    color: var(--xui-danger);
    font-family: var(--xui-font-sans);
    font-size: var(--xui-font-size-sm);
  }

  .xui-field[data-disabled] .xui-field-label {
    color: var(--xui-muted-foreground);
  }
```

- [ ] **Step 7: Export both subpaths and root re-exports**

Add to `packages/react/package.json`:

```json
"./field": {
  "types": "./dist/field/index.d.ts",
  "import": "./dist/field/index.js"
},
"./input": {
  "types": "./dist/input/index.d.ts",
  "import": "./dist/input/index.js"
},
```

Update `packages/react/src/index.ts`:

```ts
export { Button, type ButtonProps, type ButtonSize, type ButtonVariant } from './button/index.js'
export {
  Field,
  type FieldDescriptionProps,
  type FieldErrorProps,
  type FieldLabelProps,
  type FieldRootProps,
} from './field/index.js'
export { Input, type InputProps } from './input/index.js'
export { VisuallyHidden, type VisuallyHiddenProps } from './visually-hidden/visually-hidden.js'
```

Update the architecture tests to include `'./field'` and `'./input'` in the export-map expectations.

- [ ] **Step 8: Run focused tests and build**

Run: `pnpm test -- tests/components/field.test.tsx tests/components/input.test.tsx tests/architecture/public-surface.test.ts tests/architecture/react-package.test.ts`

Expected: PASS.

- [ ] **Step 9: Commit**

```bash
git add packages/react/src/field packages/react/src/input packages/react/src/index.ts packages/react/src/styles.css packages/react/package.json tests/components/field.test.tsx tests/components/input.test.tsx tests/architecture/public-surface.test.ts tests/architecture/react-package.test.ts
git -c user.name='xunserver' -c user.email='16137311+xunserver@users.noreply.github.com' commit -m "feat(react): add native Input and compound Field with ARIA propagation" -m "Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 3: `Popover`

**Files:**
- Create: `packages/react/src/popover/popover.tsx`
- Create: `packages/react/src/popover/index.ts`
- Modify: `packages/react/src/index.ts`
- Modify: `packages/react/package.json`
- Modify: `packages/react/src/styles.css`
- Modify: `tests/architecture/public-surface.test.ts`
- Modify: `tests/architecture/react-package.test.ts`

**Interfaces:**
- Produces: `Popover` namespace with `Root`, `Trigger`, `Content`, `Close`.
- `Root` props: `open`, `defaultOpen`, `onOpenChange`, `modal`, `children`.
- `Trigger` and `Close` render native `<button type="button">` with documented classes.
- `Content` auto-portals and forwards `side` (`top | right | bottom | left`, default `bottom`), `sideOffset` (default `4`), `align` (`start | center | end`, default `center`), and `alignOffset`. Engine callbacks and `collisionPadding` / `avoidCollisions` are not public; dismiss intent is reported through the XUI `onDismiss(reason)` prop on `Root` (see the PRIM-002 correction note at the top).
- Reuses `internal/overlay/floating.tsx`; no engine import in the public module.
- `Content` receives engine `data-state`, `data-side`, and `data-align`; XUI documents these as stable state attributes.

- [ ] **Step 1: Implement `Popover`**

Create `packages/react/src/popover/popover.tsx`:

```tsx
'use client'

import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import {
  FloatingOverlay,
  FloatingOverlayClose,
  FloatingOverlayContent,
  FloatingOverlayPortal,
  FloatingOverlayTrigger,
} from '../internal/overlay/floating.js'

function joinClassNames(...values: Array<string | undefined>): string {
  return values.filter((value): value is string => Boolean(value)).join(' ')
}

export type PopoverSide = 'top' | 'right' | 'bottom' | 'left'
export type PopoverAlign = 'start' | 'center' | 'end'

export interface PopoverRootProps {
  open?: boolean | undefined
  defaultOpen?: boolean | undefined
  onOpenChange?: ((open: boolean) => void) | undefined
  modal?: boolean | undefined
  children?: ReactNode
}

export function PopoverRoot({
  open,
  defaultOpen,
  onOpenChange,
  modal = false,
  children,
}: PopoverRootProps) {
  return (
    <FloatingOverlay
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      modal={modal}
    >
      {children}
    </FloatingOverlay>
  )
}

export interface PopoverTriggerProps extends ComponentPropsWithoutRef<'button'> {}

export const PopoverTrigger = forwardRef<HTMLButtonElement, PopoverTriggerProps>(
  function PopoverTrigger({ className, type = 'button', ...props }, ref) {
    return (
      <FloatingOverlayTrigger
        {...props}
        ref={ref}
        type={type}
        className={joinClassNames('xui-popover-trigger', className)}
      />
    )
  },
)

export interface PopoverContentProps extends ComponentPropsWithoutRef<'div'> {
  side?: PopoverSide | undefined
  sideOffset?: number | undefined
  align?: PopoverAlign | undefined
  alignOffset?: number | undefined
  avoidCollisions?: boolean | undefined
  collisionPadding?: number | Partial<Record<PopoverSide, number>> | undefined
  onEscapeKeyDown?: ((event: KeyboardEvent) => void) | undefined
  onPointerDownOutside?: ((event: Event) => void) | undefined
  onFocusOutside?: ((event: Event) => void) | undefined
  onInteractOutside?: ((event: Event) => void) | undefined
  onOpenAutoFocus?: ((event: Event) => void) | undefined
  onCloseAutoFocus?: ((event: Event) => void) | undefined
}

export const PopoverContent = forwardRef<HTMLDivElement, PopoverContentProps>(
  function PopoverContent(
    {
      className,
      side = 'bottom',
      sideOffset = 4,
      align = 'center',
      children,
      ...props
    },
    ref,
  ) {
    return (
      <FloatingOverlayPortal>
        <FloatingOverlayContent
          {...props}
          ref={ref}
          side={side}
          sideOffset={sideOffset}
          align={align}
          className={joinClassNames('xui-popover-content', className)}
        >
          {children}
        </FloatingOverlayContent>
      </FloatingOverlayPortal>
    )
  },
)

export interface PopoverCloseProps extends ComponentPropsWithoutRef<'button'> {}

export const PopoverClose = forwardRef<HTMLButtonElement, PopoverCloseProps>(
  function PopoverClose({ className, type = 'button', ...props }, ref) {
    return (
      <FloatingOverlayClose
        {...props}
        ref={ref}
        type={type}
        className={joinClassNames('xui-popover-close', className)}
      />
    )
  },
)

export const Popover = {
  Root: PopoverRoot,
  Trigger: PopoverTrigger,
  Content: PopoverContent,
  Close: PopoverClose,
}
```

Create `packages/react/src/popover/index.ts`:

```ts
export {
  Popover,
  type PopoverAlign,
  type PopoverCloseProps,
  type PopoverContentProps,
  type PopoverRootProps,
  type PopoverSide,
  type PopoverTriggerProps,
} from './popover.js'
```

- [ ] **Step 2: Add Popover CSS**

Append inside `@layer xui.components`:

```css
  .xui-popover-content {
    --popover-bg: var(--xui-surface-raised);
    --popover-border: var(--xui-border);

    z-index: 50;
    min-width: 10rem;
    padding: var(--xui-space-3);
    border: 1px solid var(--popover-border);
    border-radius: var(--xui-radius-overlay);
    background-color: var(--popover-bg);
    color: var(--xui-foreground);
    box-shadow: var(--xui-shadow-floating);
    font-family: var(--xui-font-sans);
    font-size: var(--xui-font-size-md);
    outline: none;
  }

  .xui-popover-content:focus-visible {
    outline: 2px solid var(--xui-focus-ring);
    outline-offset: 2px;
  }

  .xui-popover-close {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: var(--xui-control-height-sm);
    padding-inline: var(--xui-space-2);
    border: 1px solid transparent;
    border-radius: var(--xui-radius-control);
    background-color: transparent;
    color: var(--xui-foreground);
    font: inherit;
    cursor: pointer;
  }

  .xui-popover-close:hover {
    background-color: var(--xui-muted);
  }

  .xui-popover-close:focus-visible {
    outline: 2px solid var(--xui-focus-ring);
    outline-offset: 2px;
  }
```

- [ ] **Step 3: Export the subpath and root re-export**

Add `"./popover"` to `packages/react/package.json` and update the root index with `Popover` plus its public types. Update the architecture export-map expectations.

- [ ] **Step 4: Add a jsdom smoke test for the public parts**

Add to `tests/components/button.test.tsx`? No. Create `tests/components/popover.test.tsx` with a render smoke test that asserts `Popover.Root`, `Popover.Trigger`, and `Popover.Content` exist and that the trigger keeps `type="button"` and the documented class:

```tsx
// @vitest-environment jsdom
import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it } from 'vitest'
import { Popover } from '../../packages/react/src/popover/popover.tsx'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

afterEach(() => {
  document.body.replaceChildren()
})

describe('Popover public parts', () => {
  it('exposes shallow namespaced parts and a native trigger', () => {
    const container = document.createElement('div')
    document.body.append(container)
    const root = createRoot(container)
    act(() =>
      root.render(
        createElement(
          Popover.Root,
          null,
          createElement(Popover.Trigger, null, 'Open'),
          createElement(Popover.Content, { 'aria-label': 'Help' }, 'Content'),
        ),
      ),
    )
    const trigger = container.querySelector('.xui-popover-trigger')!
    expect(trigger.tagName).toBe('BUTTON')
    expect(trigger.getAttribute('type')).toBe('button')
    expect(container.querySelector('.xui-popover-content')).toBeNull()
    act(() => root.unmount())
  })
})
```

Expected: PASS (content is closed until the trigger is activated).

- [ ] **Step 5: Run focused tests**

Run: `pnpm test -- tests/components/popover.test.tsx tests/architecture/public-surface.test.ts tests/architecture/react-package.test.ts`

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add packages/react/src/popover packages/react/src/index.ts packages/react/src/styles.css packages/react/package.json tests/components/popover.test.tsx tests/architecture/public-surface.test.ts tests/architecture/react-package.test.ts
git -c user.name='xunserver' -c user.email='16137311+xunserver@users.noreply.github.com' commit -m "feat(react): add compound Popover on the internal floating overlay adapter" -m "Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 4: `Dialog`

**Files:**
- Create: `packages/react/src/dialog/dialog.tsx`
- Create: `packages/react/src/dialog/index.ts`
- Modify: `packages/react/src/index.ts`
- Modify: `packages/react/package.json`
- Modify: `packages/react/src/styles.css`
- Modify: `tests/architecture/public-surface.test.ts`
- Modify: `tests/architecture/react-package.test.ts`

**Interfaces:**
- Produces: `Dialog` namespace with `Root`, `Trigger`, `Content`, `Header`, `Body`, `Footer`, `Title`, `Description`, `Close`.
- `Content` auto-portals, renders the backdrop, and forwards modal dismiss/focus handlers. The backdrop gets `.xui-dialog-overlay`; the content gets `.xui-dialog-content`.
- `Title` is the accessibility name source (`aria-labelledby`); `Description` is the optional description source (`aria-describedby`).
- `Header`, `Body`, and `Footer` are structural `div`s. `Body` is the only scrolling region; the content is a flex column with a bounded max-height.
- `Close` renders native `<button type="button">` and does not submit a form.
- Focus trap/restore, Escape, outside press, scroll lock, and nested overlay behavior are provided by the Phase 2 modal adapter.

- [ ] **Step 1: Implement `Dialog`**

Create `packages/react/src/dialog/dialog.tsx`:

```tsx
'use client'

import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import {
  ModalOverlay,
  ModalOverlayBackdrop,
  ModalOverlayClose,
  ModalOverlayContent,
  ModalOverlayDescription,
  ModalOverlayPortal,
  ModalOverlayTitle,
  ModalOverlayTrigger,
} from '../internal/overlay/modal.js'

function joinClassNames(...values: Array<string | undefined>): string {
  return values.filter((value): value is string => Boolean(value)).join(' ')
}

export interface DialogRootProps {
  open?: boolean | undefined
  defaultOpen?: boolean | undefined
  onOpenChange?: ((open: boolean) => void) | undefined
  modal?: boolean | undefined
  children?: ReactNode
}

export function DialogRoot({
  open,
  defaultOpen,
  onOpenChange,
  modal = true,
  children,
}: DialogRootProps) {
  return (
    <ModalOverlay open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange} modal={modal}>
      {children}
    </ModalOverlay>
  )
}

export interface DialogTriggerProps extends ComponentPropsWithoutRef<'button'> {}

export const DialogTrigger = forwardRef<HTMLButtonElement, DialogTriggerProps>(
  function DialogTrigger({ className, type = 'button', ...props }, ref) {
    return (
      <ModalOverlayTrigger
        {...props}
        ref={ref}
        type={type}
        className={joinClassNames('xui-dialog-trigger', className)}
      />
    )
  },
)

export interface DialogContentProps extends ComponentPropsWithoutRef<'div'> {
  onEscapeKeyDown?: ((event: KeyboardEvent) => void) | undefined
  onPointerDownOutside?: ((event: Event) => void) | undefined
  onFocusOutside?: ((event: Event) => void) | undefined
  onInteractOutside?: ((event: Event) => void) | undefined
  onOpenAutoFocus?: ((event: Event) => void) | undefined
  onCloseAutoFocus?: ((event: Event) => void) | undefined
}

export const DialogContent = forwardRef<HTMLDivElement, DialogContentProps>(
  function DialogContent({ className, children, ...props }, ref) {
    return (
      <ModalOverlayPortal>
        <ModalOverlayBackdrop className="xui-dialog-overlay" />
        <ModalOverlayContent
          {...props}
          ref={ref}
          className={joinClassNames('xui-dialog-content', className)}
        >
          {children}
        </ModalOverlayContent>
      </ModalOverlayPortal>
    )
  },
)

export interface DialogHeaderProps extends ComponentPropsWithoutRef<'div'> {}

export const DialogHeader = forwardRef<HTMLDivElement, DialogHeaderProps>(function DialogHeader(
  { className, ...props },
  ref,
) {
  return <div {...props} ref={ref} className={joinClassNames('xui-dialog-header', className)} />
})

export interface DialogBodyProps extends ComponentPropsWithoutRef<'div'> {}

export const DialogBody = forwardRef<HTMLDivElement, DialogBodyProps>(function DialogBody(
  { className, ...props },
  ref,
) {
  return <div {...props} ref={ref} className={joinClassNames('xui-dialog-body', className)} />
})

export interface DialogFooterProps extends ComponentPropsWithoutRef<'div'> {}

export const DialogFooter = forwardRef<HTMLDivElement, DialogFooterProps>(function DialogFooter(
  { className, ...props },
  ref,
) {
  return <div {...props} ref={ref} className={joinClassNames('xui-dialog-footer', className)} />
})

export interface DialogTitleProps extends ComponentPropsWithoutRef<'h2'> {}

export const DialogTitle = forwardRef<HTMLHeadingElement, DialogTitleProps>(
  function DialogTitle({ className, ...props }, ref) {
    return (
      <ModalOverlayTitle
        {...props}
        ref={ref}
        className={joinClassNames('xui-dialog-title', className)}
      />
    )
  },
)

export interface DialogDescriptionProps extends ComponentPropsWithoutRef<'p'> {}

export const DialogDescription = forwardRef<HTMLParagraphElement, DialogDescriptionProps>(
  function DialogDescription({ className, ...props }, ref) {
    return (
      <ModalOverlayDescription
        {...props}
        ref={ref}
        className={joinClassNames('xui-dialog-description', className)}
      />
    )
  },
)

export interface DialogCloseProps extends ComponentPropsWithoutRef<'button'> {}

export const DialogClose = forwardRef<HTMLButtonElement, DialogCloseProps>(
  function DialogClose({ className, type = 'button', ...props }, ref) {
    return (
      <ModalOverlayClose
        {...props}
        ref={ref}
        type={type}
        className={joinClassNames('xui-dialog-close', className)}
      />
    )
  },
)

export const Dialog = {
  Root: DialogRoot,
  Trigger: DialogTrigger,
  Content: DialogContent,
  Header: DialogHeader,
  Body: DialogBody,
  Footer: DialogFooter,
  Title: DialogTitle,
  Description: DialogDescription,
  Close: DialogClose,
}
```

Create `packages/react/src/dialog/index.ts` exporting the `Dialog` namespace and its prop types. Do not add flat part value exports.

- [ ] **Step 2: Add Dialog CSS**

Append inside `@layer xui.components`:

```css
  .xui-dialog-overlay {
    position: fixed;
    inset: 0;
    z-index: 40;
    background-color: rgb(0 0 0 / 0.5);
  }

  .xui-dialog-content {
    --dialog-bg: var(--xui-surface-raised);

    position: fixed;
    top: 50%;
    left: 50%;
    z-index: 50;
    display: flex;
    flex-direction: column;
    width: min(32rem, calc(100vw - 2 * var(--xui-space-4)));
    max-height: min(85vh, 40rem);
    border: 1px solid var(--xui-border);
    border-radius: var(--xui-radius-overlay);
    background-color: var(--dialog-bg);
    color: var(--xui-foreground);
    box-shadow: var(--xui-shadow-modal);
    font-family: var(--xui-font-sans);
    font-size: var(--xui-font-size-md);
    outline: none;
    transform: translate(-50%, -50%);
  }

  .xui-dialog-content:focus-visible {
    outline: 2px solid var(--xui-focus-ring);
    outline-offset: 2px;
  }

  .xui-dialog-header {
    display: flex;
    flex-direction: column;
    gap: var(--xui-space-1);
    padding: var(--xui-space-4);
  }

  .xui-dialog-title {
    margin: 0;
    color: var(--xui-foreground);
    font-size: var(--xui-font-size-lg);
    line-height: var(--xui-line-height-tight);
  }

  .xui-dialog-description {
    margin: 0;
    color: var(--xui-muted-foreground);
    font-size: var(--xui-font-size-sm);
  }

  .xui-dialog-body {
    flex: 1 1 auto;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    padding: 0 var(--xui-space-4) var(--xui-space-4);
  }

  .xui-dialog-footer {
    display: flex;
    justify-content: flex-end;
    gap: var(--xui-space-2);
    padding: var(--xui-space-4);
    border-top: 1px solid var(--xui-border);
  }

  .xui-dialog-close {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: var(--xui-control-height-md);
    padding-inline: var(--xui-space-3);
    border: 1px solid transparent;
    border-radius: var(--xui-radius-control);
    background-color: transparent;
    color: var(--xui-foreground);
    font: inherit;
    cursor: pointer;
  }

  .xui-dialog-close:hover {
    background-color: var(--xui-muted);
  }

  .xui-dialog-close:focus-visible {
    outline: 2px solid var(--xui-focus-ring);
    outline-offset: 2px;
  }
```

`Dialog.Body` is the only `overflow-y: auto` region. `overscroll-behavior: contain` prevents scroll chaining out of the dialog without seizing scroll from a future inner DataGrid, which keeps its own scroll container.

- [ ] **Step 3: Add a jsdom smoke test**

Create `tests/components/dialog.test.tsx` asserting the namespace has exactly the nine documented parts and that `Dialog` parts are functions/forwardRef objects. Radix behavior is covered in the browser tests instead of jsdom.

```tsx
import { describe, expect, it } from 'vitest'
import { Dialog } from '../../packages/react/src/dialog/dialog.tsx'

describe('Dialog public parts', () => {
  it('exposes exactly the documented shallow parts', () => {
    expect(Object.keys(Dialog).sort()).toEqual(
      ['Body', 'Close', 'Content', 'Description', 'Footer', 'Header', 'Root', 'Title', 'Trigger'].sort(),
    )
  })
})
```

- [ ] **Step 4: Export the subpath and root re-export**

Add `"./dialog"` to `packages/react/package.json`; update the root index and the architecture export-map expectations.

- [ ] **Step 5: Run focused tests**

Run: `pnpm test -- tests/components/dialog.test.tsx tests/architecture/public-surface.test.ts tests/architecture/react-package.test.ts`

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add packages/react/src/dialog packages/react/src/index.ts packages/react/src/styles.css packages/react/package.json tests/components/dialog.test.tsx tests/architecture/public-surface.test.ts tests/architecture/react-package.test.ts
git -c user.name='xunserver' -c user.email='16137311+xunserver@users.noreply.github.com' commit -m "feat(react): add compound Dialog on the internal modal adapter" -m "Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 5: Fixtures and browser interaction proof

**Files:**
- Create: `fixtures/vite-react/src/ComponentProbe.tsx`
- Modify: `fixtures/vite-react/src/App.tsx`
- Create: `fixtures/no-tailwind/src/ComponentProbe.tsx`
- Modify: `fixtures/no-tailwind/src/App.tsx`
- Create: `fixtures/company-theme/src/ComponentProbe.tsx`
- Modify: `fixtures/company-theme/src/App.tsx`
- Create: `fixtures/next-rsc/app/ComponentProbe.tsx` (`'use client'`)
- Modify: `fixtures/next-rsc/app/page.tsx`
- Create: `tests/browser/components.spec.ts`
- Create: `tests/browser/next-rsc.spec.ts`

**Interfaces:**
- Every fixture renders the same test IDs, so one browser spec runs against all four projects.
- `next-rsc/app/page.tsx` stays a Server Component. It imports and server-renders `Button`, `Field`, and `Input` directly. Interactive `Popover`/`Dialog` live in `ComponentProbe.tsx`, which is a fixture-owned client demo.
- The probe demonstrates: default and primary buttons, a loading button that must not fire its click handler, a Button rendered as an anchor, a Field with label/description/error and an invalid state, a native input, a Popover, a Dialog with title/description/body/footer/close, and a nested Dialog.

- [ ] **Step 1: Create the shared probe structure**

For Vite fixtures, `src/ComponentProbe.tsx` (no directive needed):

```tsx
import { useState } from 'react'
import { Button, Dialog, Field, Input, Popover } from '@xui/react'

export function ComponentProbe() {
  const [clicks, setClicks] = useState(0)

  return (
    <section aria-label="component probe">
      <div>
        <Button data-testid="button-default" onClick={() => setClicks((value) => value + 1)}>
          Save
        </Button>
        <Button data-testid="button-primary" variant="primary" size="lg">
          Primary
        </Button>
        <Button data-testid="button-loading" loading onClick={() => setClicks((value) => value + 1)}>
          Saving
        </Button>
        <Button data-testid="button-link" render={<a href="#orders" />}>
          Orders
        </Button>
        <Button data-testid="button-tailwind" className="bg-xui-surface">
          Tailwind override
        </Button>
        <output data-testid="click-count">{clicks}</output>
      </div>

      <Field.Root invalid required data-testid="field-root">
        <Field.Label>Email</Field.Label>
        <Input data-testid="field-input" name="email" defaultValue="not-an-email" />
        <Field.Description>We never share it.</Field.Description>
        <Field.Error>Enter a valid email.</Field.Error>
      </Field.Root>

      <Popover.Root>
        <Popover.Trigger data-testid="popover-trigger">Account help</Popover.Trigger>
        <Popover.Content aria-label="Account help" data-testid="popover-content">
          <p>Popover body</p>
          <Popover.Close data-testid="popover-close">Close popover</Popover.Close>
        </Popover.Content>
      </Popover.Root>

      <Dialog.Root>
        <Dialog.Trigger data-testid="dialog-trigger">Open settings</Dialog.Trigger>
        <Dialog.Content data-testid="dialog-content">
          <Dialog.Header>
            <Dialog.Title>Settings</Dialog.Title>
            <Dialog.Description>Change the current workspace settings.</Dialog.Description>
          </Dialog.Header>
          <Dialog.Body>
            <Input data-testid="dialog-input" aria-label="Workspace name" defaultValue="Desk" />
            <Dialog.Root>
              <Dialog.Trigger data-testid="nested-dialog-trigger">Open nested</Dialog.Trigger>
              <Dialog.Content data-testid="nested-dialog-content">
                <Dialog.Header>
                  <Dialog.Title>Nested settings</Dialog.Title>
                </Dialog.Header>
                <Dialog.Footer>
                  <Dialog.Close data-testid="nested-dialog-close">Close nested</Dialog.Close>
                </Dialog.Footer>
              </Dialog.Content>
            </Dialog.Root>
          </Dialog.Body>
          <Dialog.Footer>
            <Dialog.Close data-testid="dialog-close">Cancel</Dialog.Close>
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Root>
    </section>
  )
}
```

Mount `<ComponentProbe />` in each Vite `App`. For `next-rsc`, copy the same content into `app/ComponentProbe.tsx` with `'use client'` as the first line.

- [ ] **Step 2: Server-render Button and mount the client probe in the Next page**

Keep `next-rsc/app/page.tsx` without `'use client'`. Import `Button` and `VisuallyHidden` from `@xui/react` and render them directly; keep the interactive compound components inside the fixture-owned `ComponentProbe` client demo. A namespaced compound object exported from a `'use client'` module (`Field.Root`, `Dialog.Root`) cannot be dereferenced by a Server Component, so the page must not render those namespaces directly. Importing the modules in the server graph remains safe; the probe proves SSR/hydration for all five components.

```tsx
import { Button, VisuallyHidden } from '@xui/react'
import { ComponentProbe } from './ComponentProbe'

export default function Page() {
  return (
    <>
      <h1>XUI next-rsc fixture</h1>
      <VisuallyHidden>Server-rendered screen reader text</VisuallyHidden>
      <Button data-testid="server-button">Server button</Button>
      <ComponentProbe />
    </>
  )
}
```

- [ ] **Step 3: Build all four fixtures**

Run: `pnpm test:browser -- --list` is not enough to build. Run:

```bash
pnpm --filter "./fixtures/**" run build
```

Expected: all four builds succeed. If Next complains about `useId` or context in a Server Component, the `'use client'` directives are missing from `field.tsx`/`field-context.ts`/`input.tsx`.

- [ ] **Step 4: Write the browser behavior and a11y spec**

Create `tests/browser/components.spec.ts`:

```ts
import { expect, test } from '@playwright/test'

test.describe('Phase 3 components', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('Button exposes variants, loading semantics, and blocks loading activation', async ({
    page,
  }) => {
    const defaultButton = page.getByTestId('button-default')
    await expect(defaultButton).toHaveAttribute('data-variant', 'secondary')
    await expect(defaultButton).toHaveAttribute('data-size', 'md')
    await expect(defaultButton).toHaveAttribute('type', 'button')

    const loading = page.getByTestId('button-loading')
    await expect(loading).toHaveAttribute('aria-busy', 'true')
    await expect(loading).toHaveAttribute('data-loading', '')
    await expect(loading).not.toBeDisabled()
    await loading.click()
    await expect(page.getByTestId('click-count')).toHaveText('0')
    await expect(loading).toBeFocused()

    await defaultButton.click()
    await expect(page.getByTestId('click-count')).toHaveText('1')
  })

  test('Button render composition produces a link with the button contract', async ({ page }) => {
    const link = page.getByTestId('button-link')
    await expect(link).toHaveRole('link')
    await expect(link).toHaveAttribute('href', '#orders')
    await expect(link).toHaveClass(/\bxui-button\b/)
    await expect(link).toHaveAttribute('data-variant', 'secondary')
  })

  test('Field owns label, description, error, and ARIA propagation', async ({ page }) => {
    const input = page.getByTestId('field-input')
    await expect(page.getByLabel('Email')).toHaveAttribute('for', await input.getAttribute('id') ?? '')
    await expect(input).toHaveAttribute('aria-invalid', 'true')
    await expect(input).toHaveAttribute('data-invalid', '')

    const describedBy = (await input.getAttribute('aria-describedby')) ?? ''
    const descriptionId = (await page.getByText('We never share it.').getAttribute('id')) ?? ''
    const errorId = (await page.getByText('Enter a valid email.').getAttribute('id')) ?? ''
    expect(describedBy.split(' ')).toEqual(expect.arrayContaining([descriptionId, errorId]))
  })

  test('Input keeps native change events', async ({ page }) => {
    const input = page.getByTestId('field-input')
    await input.fill('desk@example.com')
    await expect(input).toHaveValue('desk@example.com')
  })

  test('Popover portals, positions, dismisses with Escape, and restores focus', async ({ page }) => {
    const trigger = page.getByTestId('popover-trigger')
    const content = page.getByTestId('popover-content')
    await expect(content).toHaveCount(0)

    await trigger.click()
    await expect(content).toBeVisible()
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    const portaled = await content.evaluate(
      (element) => element.closest('[aria-label="component probe"]') === null,
    )
    expect(portaled).toBe(true)
    expect(['top', 'right', 'bottom', 'left']).toContain(
      await content.getAttribute('data-side'),
    )

    await page.keyboard.press('Escape')
    await expect(content).toHaveCount(0)
    await expect(trigger).toBeFocused()
  })

  test('Popover dismisses on outside pointer press without locking scroll', async ({ page }) => {
    await page.getByTestId('popover-trigger').click()
    await expect(page.getByTestId('popover-content')).toBeVisible()
    expect(await page.evaluate(() => getComputedStyle(document.body).overflow)).not.toBe('hidden')
    await page.getByRole('heading', { level: 1 }).click()
    await expect(page.getByTestId('popover-content')).toHaveCount(0)
  })

  test('Dialog traps focus, locks scroll, exposes the title, and restores focus', async ({
    page,
  }) => {
    const trigger = page.getByTestId('dialog-trigger')
    const content = page.getByTestId('dialog-content')
    await trigger.click()
    await expect(content).toBeVisible()

    const title = page.getByRole('heading', { level: 2, name: 'Settings' })
    const titleId = await title.getAttribute('id')
    await expect(content).toHaveAttribute('aria-labelledby', titleId ?? '')
    await expect(page.getByRole('dialog', { name: 'Settings' })).toBeVisible()

    for (let index = 0; index < 6; index += 1) {
      await page.keyboard.press('Tab')
      expect(
        await page.evaluate(
          () => document.activeElement?.closest('[data-testid="dialog-content"]') !== null,
        ),
      ).toBe(true)
    }

    await expect
      .poll(() => page.evaluate(() => getComputedStyle(document.body).overflow))
      .toBe('hidden')

    await page.keyboard.press('Escape')
    await expect(content).toHaveCount(0)
    await expect(trigger).toBeFocused()
    await expect
      .poll(() => page.evaluate(() => getComputedStyle(document.body).overflow))
      .not.toBe('hidden')
  })

  test('nested Dialog dismisses only the topmost layer', async ({ page }) => {
    await page.getByTestId('dialog-trigger').click()
    await page.getByTestId('nested-dialog-trigger').click()
    await expect(page.getByTestId('nested-dialog-content')).toBeVisible()

    await page.keyboard.press('Escape')
    await expect(page.getByTestId('nested-dialog-content')).toHaveCount(0)
    await expect(page.getByTestId('dialog-content')).toBeVisible()

    await page.keyboard.press('Escape')
    await expect(page.getByTestId('dialog-content')).toHaveCount(0)
  })

  test('component-local variables resolve from semantic tokens', async ({ page }) => {
    const values = await page.getByTestId('button-primary').evaluate((element) => {
      const style = getComputedStyle(element)
      return {
        background: style.getPropertyValue('--button-bg').trim(),
        foreground: style.getPropertyValue('--button-fg').trim(),
      }
    })
    expect(values.background).not.toBe('')
    expect(values.foreground).not.toBe('')
  })
})
```

The dialog title query uses `level: 2` because `Dialog.Title` renders an `h2`.

- [ ] **Step 5: Write theme, override, and SSR specs**

Append project-specific tests:

```ts
test.describe('theme and CSS override', () => {
  test('Tailwind utilities override Button component defaults', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'vite-react', 'Tailwind override is exercised by vite-react')
    await page.goto('/')
    const background = await page
      .getByTestId('button-tailwind')
      .evaluate((element) => getComputedStyle(element).backgroundColor)
    expect(background).toBe('rgb(17, 24, 32)') // --xui-surface, not surface-raised
  })

  test('Button defaults still paint without Tailwind', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'no-tailwind', 'no-tailwind fixture')
    await page.goto('/')
    const styles = await page.getByTestId('button-default').evaluate((element) => {
      const style = getComputedStyle(element)
      return { background: style.backgroundColor, color: style.color }
    })
    expect(styles.background).toBe('rgb(24, 33, 43)') // --xui-surface-raised, trading-dark
    expect(styles.color).toBe('rgb(238, 242, 246)') // --xui-foreground, trading-dark
  })

  test('company theme replaces component colors', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'company-theme', 'company theme fixture')
    await page.goto('/')
    const background = await page
      .getByTestId('button-primary')
      .evaluate((element) => getComputedStyle(element).backgroundColor)
    expect(background).toBe('rgb(15, 118, 110)') // company --xui-primary
  })
})
```

Create `tests/browser/next-rsc.spec.ts`:

```ts
import { expect, test } from '@playwright/test'

test.skip(({ }, testInfo) => testInfo.project.name !== 'next-rsc', 'Next SSR proof')

test('server page renders Button, Field, and Input without a page-level use client', async ({
  page,
}) => {
  const response = await page.request.get('/')
  const html = await response.text()
  expect(html).toContain('server-button')
  expect(html).toContain('xui-button')
  expect(html).toContain('field-input')
  expect(html).toContain('xui-field-label')
  expect(html).toContain('xui-dialog-trigger')

  await page.goto('/')
  await expect(page.getByTestId('server-button')).toBeVisible()
  await expect(page.getByTestId('button-default')).toBeVisible()
  await expect(page.getByTestId('field-input')).toBeVisible()
})
```

- [ ] **Step 6: Run the browser suite**

Run: `pnpm exec playwright install chromium` if browsers are missing, then `pnpm test:browser`.

Expected: PASS on all four projects.

- [ ] **Step 7: Commit**

```bash
git add fixtures/vite-react fixtures/no-tailwind fixtures/company-theme fixtures/next-rsc tests/browser/components.spec.ts tests/browser/next-rsc.spec.ts
git -c user.name='xunserver' -c user.email='16137311+xunserver@users.noreply.github.com' commit -m "test: prove Phase 3 behavior across all four consumer fixtures" -m "Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 6: Architecture contracts, consumer types, artifact, docs, changeset

**Files:**
- Create: `tests/architecture/phase-3-contract.test.ts`
- Modify: `tests/consumer/public-api.tsx`
- Modify: `tests/package-artifact/packed-install.test.ts`
- Modify: `packages/react/README.md`
- Modify: `docs/superpowers/plans/2026-09-16-xui-v1-phase-index.md`
- Create: `.changeset/phase-3-first-validation-components.md`

- [ ] **Step 1: Add the Phase 3 contract test**

Create `tests/architecture/phase-3-contract.test.ts`:

```ts
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { repoRoot, readRepoJson, readRepoText } from './helpers.ts'

const publicModules = [
  'button/button.tsx',
  'input/input.tsx',
  'field/field.tsx',
  'popover/popover.tsx',
  'dialog/dialog.tsx',
]

describe('Phase 3 public components', () => {
  it('exposes exactly five component subpaths', () => {
    const pkg = readRepoJson<{ exports: Record<string, unknown> }>('packages/react/package.json')
    expect(Object.keys(pkg.exports)).toEqual([
      '.',
      './button',
      './input',
      './field',
      './popover',
      './dialog',
      './styles.css',
      './package.json',
    ])
  })

  it('does not add forbidden Button props or composition aliases', () => {
    const source = readRepoText('packages/react/src/button/button.tsx')
    for (const forbidden of ['color?', 'block?', 'icon?', 'iconPosition?', 'rounded?', 'elevation?']) {
      expect(source).not.toContain(forbidden)
    }
    for (const relative of publicModules) {
      const source = readRepoText(`packages/react/src/${relative}`)
      expect(source).not.toMatch(/\basChild\b/)
      expect(source).not.toMatch(/\bcomponent\s*:/)
    }
  })

  it('keeps the engine out of public modules and public declarations', () => {
    for (const relative of publicModules) {
      const source = readRepoText(`packages/react/src/${relative}`)
      expect(source).not.toContain('@radix-ui')
      expect(source).not.toContain('react-remove-scroll')
      expect(source).not.toContain('@floating-ui')
    }
  })

  it('declares client boundaries only where hooks or overlay behavior require them', () => {
    const root = path.join(repoRoot(), 'packages/react/src')
    const firstLine = (relative: string) =>
      readFileSync(path.join(root, relative), 'utf8').split('\n')[0]?.trim()
    expect(firstLine('button/button.tsx')).toBe("'use client'")
    expect(firstLine('input/input.tsx')).toBe("'use client'")
    expect(firstLine('field/field.tsx')).toBe("'use client'")
    expect(firstLine('field/field-context.ts')).toBe("'use client'")
    expect(firstLine('popover/popover.tsx')).toBe("'use client'")
    expect(firstLine('dialog/dialog.tsx')).toBe("'use client'")
  })

  it('documents the structural classes and component-local variables', () => {
    const css = readRepoText('packages/react/src/styles.css')
    for (const marker of [
      '.xui-button',
      '.xui-input',
      '.xui-field',
      '.xui-field-label',
      '.xui-field-description',
      '.xui-field-error',
      '.xui-popover-content',
      '.xui-dialog-content',
      '--button-bg',
      '--input-border',
      '--popover-bg',
      '--dialog-bg',
    ]) {
      expect(css).toContain(marker)
    }
    expect(css).not.toContain('!important')
    expect(css).not.toMatch(/--radix-/)
  })
})
```

- [ ] **Step 2: Update the consumer typecheck**

Replace `tests/consumer/public-api.tsx` with positive and negative cases:

```tsx
import { Button, Dialog, Field, Input, Popover, VisuallyHidden } from '@xui/react'
import { Button as SubpathButton } from '@xui/react/button'
import { Dialog as SubpathDialog } from '@xui/react/dialog'
import { Field as SubpathField } from '@xui/react/field'
import { Input as SubpathInput } from '@xui/react/input'
import { Popover as SubpathPopover } from '@xui/react/popover'

export const hidden = <VisuallyHidden>Screen reader only</VisuallyHidden>
export const button = <Button variant="primary" size="lg" loading>Save</Button>
export const linkButton = <Button render={<a href="/orders" />}>Orders</Button>
export const subpathButton = <SubpathButton>Save</SubpathButton>

export const field = (
  <Field.Root invalid required disabled>
    <Field.Label>Email</Field.Label>
    <Input name="email" onChange={(event) => event.target.value} />
    <Field.Description>We never share it.</Field.Description>
    <Field.Error>Enter a valid email.</Field.Error>
  </Field.Root>
)
export const subpathField = <SubpathField.Root />
export const subpathInput = <SubpathInput name="email" />

export const popover = (
  <Popover.Root defaultOpen={false} onOpenChange={(open) => void open}>
    <Popover.Trigger>Open</Popover.Trigger>
    <Popover.Content side="bottom" align="start" aria-label="Help">
      <Popover.Close>Close</Popover.Close>
    </Popover.Content>
  </Popover.Root>
)
export const subpathPopover = <SubpathPopover.Root />

export const dialog = (
  <Dialog.Root>
    <Dialog.Trigger>Open</Dialog.Trigger>
    <Dialog.Content>
      <Dialog.Header>
        <Dialog.Title>Settings</Dialog.Title>
        <Dialog.Description>Workspace settings</Dialog.Description>
      </Dialog.Header>
      <Dialog.Body>Body</Dialog.Body>
      <Dialog.Footer>
        <Dialog.Close>Cancel</Dialog.Close>
      </Dialog.Footer>
    </Dialog.Content>
  </Dialog.Root>
)
export const subpathDialog = <SubpathDialog.Root />

// @ts-expect-error -- internal subpaths are not exported
import { composeRender } from '@xui/react/internal/composition/render.js'

// @ts-expect-error -- the public contract does not accept asChild
export const asChild = <VisuallyHidden asChild />

// @ts-expect-error -- the public contract does not accept as
export const asAlias = <VisuallyHidden as="div" />

// @ts-expect-error -- Button has no business variants
export const buyButton = <Button variant="buy" />

// @ts-expect-error -- Button has no color prop
export const colorButton = <Button color="red" />

// @ts-expect-error -- Input has no label prop
export const labelInput = <Input label="Email" />

// @ts-expect-error -- Field does not own value
export const valueField = <Field.Root value="x" />

// @ts-expect-error -- unknown Dialog part
export const unknownPart = <Dialog.Nope />
```

- [ ] **Step 3: Update the packed-artifact test**

Add after the existing `import {} from '@xui/react'` check:

```ts
    const subpath = execFileSync(
      process.execPath,
      [
        '--input-type=module',
        '-e',
        "import { Button } from '@xui/react/button'; import { Dialog } from '@xui/react/dialog'; import { Field } from '@xui/react/field'; import { Input } from '@xui/react/input'; import { Popover } from '@xui/react/popover'; console.log([Button, Dialog.Root, Field.Root, Input, Popover.Root].every(Boolean) ? 'subpaths-ok' : 'missing')",
      ],
      { cwd: tmp, encoding: 'utf8' },
    )
    expect(subpath).toContain('subpaths-ok')
```

Also assert the installed `dist/styles.css` contains `.xui-button`, `.xui-input`, `.xui-field`, `.xui-popover-content`, and `.xui-dialog-content`.

Note: importing `@xui/react/button` in plain Node evaluates the module. `button.tsx` imports React and internal composition, no DOM. `dialog/popover` imports engine adapters, which import Radix at module scope; Radix modules may touch `document` at import time? Radix primitives are generally SSR-safe at module scope. Phase 2's internal-import test proves the built internal modules import without browser globals, including engine adapters. So this should pass.

- [ ] **Step 4: Update README, phase index, and changeset**

README: document the five components, their subpaths, classes/data attributes, component-local variables, `'use client'` boundaries, and that `Field` does not own value/dirty/touched/schema/submit.

Phase index: change the Phase 3 row's implementation-plan cell from `not written` to the new plan link.

Changeset:

```md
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
```

- [ ] **Step 5: Run the verify suite**

Run: `pnpm verify`

Expected: PASS. This covers build, typecheck, unit/architecture tests, consumer typecheck, and pack dry-run.

- [ ] **Step 6: Commit**

```bash
git add tests/architecture/phase-3-contract.test.ts tests/consumer/public-api.tsx tests/package-artifact/packed-install.test.ts packages/react/README.md docs/superpowers/plans/2026-09-16-xui-v1-phase-index.md .changeset/phase-3-first-validation-components.md
git -c user.name='xunserver' -c user.email='16137311+xunserver@users.noreply.github.com' commit -m "docs: record the Phase 3 public contract and artifact evidence" -m "Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 7: Full gate and pull request

- [ ] **Step 1: Install Chromium if needed**

Run: `pnpm exec playwright install chromium`

Expected: Chromium already installed or downloaded successfully.

- [ ] **Step 2: Run the full gate from a clean state**

```bash
pnpm install
pnpm verify
pnpm test:browser
git status --short
```

Expected:
- `pnpm verify` PASS.
- `pnpm test:browser` PASS on `vite-react`, `no-tailwind`, `company-theme`, and `next-rsc`.
- `git status --short` empty. Generated `dist`, `.next`, `playwright-report`, `test-results`, and `*.tgz` are ignored; no unrelated files are staged.

- [ ] **Step 3: Re-run any failed browser project in isolation**

If a project fails, run:

```bash
pnpm exec playwright test --project=vite-react
pnpm exec playwright test --project=no-tailwind
pnpm exec playwright test --project=company-theme
pnpm exec playwright test --project=next-rsc
```

Fix the root cause. Do not mark a test skipped or weaken an assertion to get green.

- [ ] **Step 4: Open the pull request**

Push the branch and open the PR with `gh`:

```bash
git push -u origin xui/phase-3-first-validation-components
gh pr create --base main --head xui/phase-3-first-validation-components \
  --title "Phase 3: first validation components (Button, Input, Field, Popover, Dialog)" \
  --body "<body with the DoD checklist, commands, deferred items>"
```

The PR body must include the Definition-of-Done checklist from the scope file, each line tied to a command or test, the commands run with results, and deferred items. It must end with:

```text
🤖 Generated with [Claude Code](https://claude.com/claude-code)
```

- [ ] **Step 5: Watch checks and keep the PR green**

Run `gh pr checks --watch`. Fix failures locally, push, and repeat. Do not merge the PR.

---

## Definition of Done Evidence Map

| Scope assumption | Evidence |
| --- | --- |
| tokens | `tests/browser/components.spec.ts` reads computed `--button-bg` / `--button-fg`; `phase-3-contract.test.ts` asserts `--input-border`, `--popover-bg`, `--dialog-bg` exist in CSS. |
| theme | `tests/browser/theme.spec.ts` plus the component color assertions in `components.spec.ts`; nested trading-light scope already proven by the existing theme spec. |
| CSS override (Tailwind utilities win; no-tailwind correct) | `components.spec.ts` Tailwind-override test (vite-react) and no-tailwind default-paint test. |
| native API (`Input onChange(event)`) | `tests/components/field.test.tsx` native change test and `tests/components/input.test.tsx` native prop test. |
| compound API (Field, Popover, Dialog) | `tests/components/field.test.tsx`, `popover.test.tsx`, `dialog.test.tsx`; browser interaction tests for Popover/Dialog. |
| portal | `components.spec.ts` asserts Popover content is outside the probe subtree; Dialog content is portaled the same way. |
| behavior engine (no leak) | `tests/architecture/internal-contract.test.ts`, `public-surface.test.ts` declaration-closure scan, `phase-3-contract.test.ts` public-module scan. |
| form semantics (Field, not a form framework) | `field.test.tsx` asserts label/description/error/ARIA and value preservation with no value ownership; `Input` native props test. |
| composition (Button render) | `button.test.tsx` render test and `components.spec.ts` link assertion. |
| RSC / client boundaries | `next-rsc.spec.ts` server HTML contains Button/Field/Input markup with no page-level `'use client'`; `phase-3-contract.test.ts` directive assertions; `next build` in the browser gate. |
| all four fixtures | `pnpm test:browser` runs `components.spec.ts` against all four Playwright projects. |
| packed artifact | `tests/package-artifact/packed-install.test.ts` imports all five subpaths from the installed tarball and checks component CSS. |

## Deferred

- `Label` as a standalone public component. Phase 3 composes a native `<label>` inside `Field.Label` so the catalog stays at exactly five components.
- `Field.Control` render composition. `Input` consumes the Field context directly, which keeps `<Field.Root><Input /></Field.Root>` short.
- `render` composition on Popover/Dialog triggers and closes. Only Button needs the composition proof in Phase 3; overlay parts remain native buttons with documented classes.
- Popover/Dialog enter/exit animations and visual regression snapshots. Phase 8 owns visual hardening.
- `AlertDialog`, `Drawer`, `Tooltip`, `Menu`, and all remaining Phase 4/5 components.
- Automatic `aria-live` announcements for `Field.Error`. The error is linked through `aria-describedby`; live-region policy belongs with the application's validation timing.

## Self-Review

- Every task writes a failing test first, then implements, then reruns the focused test and commits.
- The five components are the only public additions; `Label` stays a Field part and internal context stays unpublished.
- The public `.d.ts` closure must not contain `@radix-ui`, `react-remove-scroll`, `@floating-ui`, `DismissableLayer`, `FocusScope`, `PopperContent`, or `asChild`.
- No module touches browser globals at module top level. `Button` stays hook-free; hooks live in client modules.
- All CSS stays in `@layer xui.components` with no `!important` and no global element selectors.
- The gate is `pnpm install`, `pnpm verify`, `pnpm test:browser`, and a clean `git status`; the PR is opened only when all three pass.
