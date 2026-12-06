# NAV-001: Tabs and disclosure identity

- **Status:** Accepted (Phase 5)
- **Date:** 2026-12-06
- **Phase:** 5 (Overlay and Navigation)
- **Spec:** `docs/architecture.md` §§13, 21, 42, 55; Phase 5 scope.
- **Supersedes:** none

## Context

§21 fixes the *shape* of the navigation/disclosure family but leaves the identity
details to implementation:

```text
Tabs        value / defaultValue / onValueChange; identity is string, not index
Accordion   single and multiple
Collapsible one independent disclosure primitive
```

The following questions are not answered by the freeze and must not be improvised
independently by the Tabs, Accordion, and Collapsible implementations:

1. What is the public identity of a tab, and what happens when an application
   passes neither `value` nor `defaultValue`?
2. May two triggers share a value? What does XUI do about it?
3. Does an inactive tab unmount, or stay mounted and hidden? §42 says inactive
   heavy views *may* remain mounted to preserve state, and that XUI must not
   unsubscribe application data sources.
4. Is Accordion identity string-based too, and how do `single` and `multiple`
   differ in their public value shapes?
5. Does any of these components participate in routing or URL state?

## Decision

Ratified on 2026-12-06. The rules below are the accepted Phase 5 contract.

### 1. Identity is a caller-supplied string

`Tabs.Trigger` and `Tabs.Content` take a required `value: string`.
`Tabs.Root` takes `value?: string` / `defaultValue?: string` and
`onValueChange?: (value: string) => void`.

There is no numeric index anywhere in the public API. `index`, `tabIndex`,
`activeIndex`, and `selectedIndex` are not props. DOM order is an implementation
detail of roving focus, never identity.

`Accordion.Item` takes a required `value: string`. `Collapsible` has no value
identity at all; its state is the boolean `open`.

### 2. No implicit selection

When `Tabs.Root` receives neither `value` nor `defaultValue`, **no tab is
selected**: every trigger has `data-state="inactive"`, every panel is hidden, and
the first trigger receives focus on entry. XUI does not guess the first child's
value, because that guess depends on render order, breaks SSR/hydration
determinism, and silently changes when a tab is conditionally inserted.

Applications that want an initial tab pass `defaultValue`. The component README
must state this rule explicitly, including the "no selection" case.

The same rule applies to a `defaultValue` that does not match any rendered
trigger: it selects nothing. XUI does not throw for a missing match; a value can
legitimately arrive from persisted state for a tab the current build no longer
renders.

### 3. Values must be unique; duplicates warn in development

Within one `Tabs.Root` and within one `Accordion.Root(selectionMode="single")`, `value`
must be unique. Duplicates break `aria-controls` / `aria-labelledby` pairing and
make Escape/arrow behavior ambiguous.

In development builds (`process.env.NODE_ENV !== 'production'`), XUI logs one
`console.error` per duplicated value, naming the component and value. Production
builds do not throw and do not log: a duplicate is an application bug, not a
runtime failure XUI can repair.

### 4. Inactive Tabs content stays mounted and hidden

`Tabs.Content` always renders (`forceMount` semantics) and is hidden with the
native `hidden` attribute plus `data-state="inactive"` while inactive. This
preserves local state, scroll position, form input, and media elements across
tab switches, as §42 expects. The native `hidden` attribute also removes the
panel from the focus order and from the accessibility tree, so inactive panel
content is not focusable and is not announced. Applications must not override
`hidden` on a panel.

The tab/tabpanel ARIA relationship is correct in every state: each trigger keeps
`role="tab"`, `aria-selected`, `aria-controls` pointing at its panel, and each
panel keeps `role="tabpanel"`, `aria-labelledby` pointing at its trigger, whether
active or inactive. Reactivating a tab restores its DOM state (input values,
scroll position, media state) without remounting.

Consequences:

- XUI never unmounts inactive tab children, so it never unsubscribes application
  sockets or data sources (§42).
- Applications that want unmounting render the child conditionally themselves;
  XUI does not expose an `unmountInactive` alias.
- A hidden panel must not keep expensive visual work running. Heavy components
  are responsible for pausing their own measurement/virtualization while
  `hidden`; Tabs does not call into children.

`Accordion.Content` and `Collapsible.Content` keep Radix's default: closed
content unmounts. They are small disclosure surfaces, not tab workspaces.
`Collapsible.Content` additionally accepts `keepMounted?: boolean` for the cases
where preserving child state matters; when `true` the content renders hidden with
`data-state="closed"`.

### 5. Accordion value shapes follow `type`

```tsx
<Accordion.Root
  selectionMode="single"
  allowCollapse
  value={openItem}                 // string | undefined
  onValueChange={(value: string) => ...}
/>

<Accordion.Root
  selectionMode="multiple"
  value={openItems}                // string[]
  onValueChange={(value: string[]) => ...}
/>
```

`selectionMode` is required. `allowCollapse` is only valid (and only typed)
for `selectionMode="single"`; it lets the open item close.
`selectionMode="multiple"` has no `allowCollapse` prop. The names are XUI's
own; the behavior engine's `type` / `collapsible` prop names are not exposed
(ARCH-010, B1).

### 6. Not routing, not workspace

None of these components reads or writes the URL, the History API, or any router
context. Tabs is local view switching. There is no `WorkspaceTabs`, no persistent
tab set, no drag, and no tab identity tied to a route.

## Alternatives considered

### Numeric index identity

Rejected by §21. Indices change when children are inserted, cannot be persisted
across builds, and make `defaultValue` meaningless after a reorder.

### Implicit first-tab selection

Rejected. It makes SSR output depend on child order, hides missing `value` bugs,
and changes the selected panel whenever a conditional tab is inserted before the
first one.

### Unmount inactive tab content

Rejected for Tabs because §42 explicitly allows inactive views to stay mounted to
preserve state, and because unmounting would force applications to rebuild state
on every switch. Accordion and Collapsible keep unmounting because their content
is small and their open state is the only state being preserved.

### Boolean tab identity

Rejected: a tab set needs stable, human-readable identifiers for persistence and
for `aria-controls` pairing. Strings cover both.

## Consequences

- `Tabs.Content` is always in the DOM. Tests must assert presence plus `hidden`,
  not absence.
- Applications must supply `defaultValue` (or controlled `value`) to show a tab
  initially. The docs and fixtures demonstrate this.
- Duplicate values are a development-time error and a documented app
  responsibility in production.
- No routing integration exists or is promised.
- Accordion's discriminated union is part of the public TypeScript contract and
  changes by SemVer.

## Enforcement

- `tests/components/tabs.test.tsx`: string identity, no initial selection,
  `hidden` inactive panel (present, not focusable, not in the accessibility
  tree), `aria-controls`/`aria-labelledby` pairing in both states,
  duplicate-value dev error, `onValueChange` payload.
- `tests/architecture/phase-5-contract.test.ts`: the README states the
  no-implicit-selection rule and the mounted-hidden behavior.
- `tests/components/disclosure.test.tsx`: Accordion `single`/`multiple` value
  shapes, `collapsible`, Collapsible `keepMounted`.
- `tests/architecture/phase-5-contract.test.ts`: public modules contain no
  `index` identity prop, no router/history import, and no `WorkspaceTabs`.
- `tests/browser/phase-5.spec.ts`: arrow/Home/End keyboard behavior, inactive
  panel state preservation, inactive panel skipped by Tab and not exposed to
  assistive technology, ARIA association, and no URL change on tab switch.
