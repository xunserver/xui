# COMP-003: Public locale surface

- **Status:** Accepted (owner ratified D1 on 2026-12-08; architecture confirmation 2026-12-08)
- **Date:** 2026-12-08
- **Phase:** 13 W1 (catalog expansion; post-1.0)
- **Spec:** `docs/adr/COMP-002-date-and-free-input-value-contract.md` D1; `docs/architecture.md` §§13, 21, 54–55, 63–64; Phase 13 W1 plan.
- **Supersedes:** none. Promotes the existing internal locale context without changing Frozen Core behavior.

## Context

`LocaleProvider` and `useLocale` already exist under `packages/react/src/internal/context/locale.tsx` with a default locale of `en`. Calendar, DatePicker, and TimePicker need locale-sensitive month/weekday names, week starts, and date-field order. COMP-002 says locale affects formatting/parsing only, through “the existing locale context”, but that context is not currently importable by applications.

Adding a `locale` prop to each date component would duplicate one concern across several public prop sets, make SSR provider setup inconsistent, and create a second locale channel for future components.

## Decision

Expose the existing provider as `@xui/react/locale`:

```ts
export interface LocaleProviderProps {
  locale: string
  children?: ReactNode
}

export function LocaleProvider(props: LocaleProviderProps): ReactElement
export function useLocale(): string
```

- Default remains `'en'` when no provider is present.
- The provider only supplies a BCP 47 locale tag. It does not set `lang`, direction, time zone, or a date library.
- No module-top `navigator`, `document`, `Intl.DateTimeFormat`, or `Date` read. The server and client use the same default unless an application passes a provider value; SSR output is deterministic.
- Date components read `useLocale()`; they do not add a public `locale` prop. Applications that need a different locale render `LocaleProvider` around the tree.
- `LocaleProvider` is a client component (`'use client'`). A Server Component may render it around server children; `useLocale` is client-only. `locale/index.ts` is server-safe in export shape, not because the provider itself is a server component.
- The locale surface supplies no direction. W1 does not add a direction provider or mirror the calendar for RTL; RTL is a recorded gap for a later ADR.

## Consequences

- New public subpath `@xui/react/locale`; root barrel exports `LocaleProvider` and `useLocale`.
- Frozen exports, props/types (if any public provider props are collected), docs fragment/manifest, llms guide, consumer typecheck, packed artifact, and RSC fixture must include the subpath.
- Phase 11 counts: react subpaths 45→51 after all W1 additions (five components + locale); manifest entries 46→52 (five components + LocaleProvider utility).
- Additive minor change for `@xui/react`; no existing component behavior changes.
- Rejected alternative: a per-component `locale` prop (duplicates the channel, risks inconsistent trees); changing `lang` from the provider (that is a document/application concern).
