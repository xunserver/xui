# Phase 7 Supporting Components Implementation Plan

**Goal:** Finish the §22 Core catalog with `Alert`, `Toast`, `Progress`, `Spinner`, `Skeleton`, `EmptyState`, `Badge`, `Avatar`, `Card`, `Kbd`, `Separator`, `DescriptionList`, `Breadcrumb`, and `Pagination`. No engine packages are added; everything is native-first.

**Rules:** Simple vs compound per §10; Alert ≠ AlertDialog; Separator native-first; no trading semantics or domain tokens; Card is not a layout DSL; Toast never steals focus and uses a live region; Breadcrumb links support `render`; Pagination has page/boundary/keyboard/ARIA tests; compound namespaces stay server-safe; public props use XUI names only.

## Public contract

| Component | Model | Parts | Classes | State attributes | Local variables |
| --- | --- | --- | --- | --- | --- |
| Alert | compound | Root, Title, Description, Action | `.xui-alert`, `-title`, `-description`, `-action` | `data-tone`, `data-state` | `--alert-bg`, `--alert-border` |
| Toast | compound + hook | Provider, Viewport, useToast | `.xui-toast-viewport`, `.xui-toast`, `-title`, `-description`, `-close` | `data-state`, `data-tone` | `--toast-bg`, `--toast-border` |
| Progress | simple | — | `.xui-progress` | `data-state="indeterminate\|determinate"` | `--progress-track`, `--progress-bar` |
| Spinner | simple | — | `.xui-spinner` | `data-size` | `--spinner-fg` |
| Skeleton | simple | — | `.xui-skeleton` | `data-shape` | `--skeleton-bg` |
| EmptyState | compound | Root, Title, Description, Actions | `.xui-empty-state`, `-title`, `-description`, `-actions` | — | `--empty-state-fg` |
| Badge | simple | — | `.xui-badge` | `data-tone` | `--badge-bg`, `--badge-fg`, `--badge-border` |
| Avatar | simple | — | `.xui-avatar`, `-image`, `-fallback` | `data-size`, `data-shape` | `--avatar-bg`, `--avatar-fg` |
| Card | compound | Root, Header, Title, Description, Content, Footer | `.xui-card`, `-header`, `-title`, `-description`, `-content`, `-footer` | — | `--card-bg`, `--card-border` |
| Kbd | simple | — | `.xui-kbd` | — | `--kbd-bg`, `--kbd-border` |
| Separator | simple (native) | — | `.xui-separator` | `data-orientation` | `--separator-color` |
| DescriptionList | compound | Root, Term, Description | `.xui-description-list`, `-term`, `-description` | — | `--description-list-term-fg` |
| Breadcrumb | compound | Root, List, Item, Link, Page, Separator | `.xui-breadcrumb`, `-list`, `-item`, `-link`, `-page`, `-separator` | `data-state="current"` | `--breadcrumb-fg`, `--breadcrumb-current-fg` |
| Pagination | simple (controlled) | — | `.xui-pagination`, `-list`, `-item`, `-link` | `data-state="active"`, `data-disabled` | `--pagination-bg`, `--pagination-active-bg` |

Public props:

- `Alert.Root`: native div + `tone?: 'neutral' | 'info' | 'success' | 'warning' | 'danger'` (default neutral). Title/Description/Action are native wrappers.
- `Toast.Provider`: `children`, `duration?: number` (default 5000), `max?: number` (default 4), `label?: string` (default "Notifications"). `Toast.Viewport`: no required props. `useToast()` returns `{ show(options): string; dismiss(id): void }`; options `{ title: string; description?: string; tone?: AlertTone; duration?: number }`.
- `Progress`: native progress props + `value?`/`max?` (native `<progress>`; omitted value = indeterminate).
- `Spinner`: `size?: 'sm' | 'md' | 'lg'`, `label?: string` (default "Loading"), native span props.
- `Skeleton`: `shape?: 'text' | 'circle' | 'rect'`, native div props, `aria-hidden` by default.
- `EmptyState`: Root/Title/Description/Actions native wrappers.
- `Badge`: `tone?: 'neutral' | 'primary' | 'success' | 'warning' | 'danger'`, native span props.
- `Avatar`: `src?`, `alt` (required when `src`), `name?: string` (fallback initials), `size?: 'sm' | 'md' | 'lg'`, `shape?: 'circle' | 'square'`, native div props.
- `Card`: native wrappers Root/Header/Title/Description/Content/Footer.
- `Kbd`: native kbd props.
- `Separator`: native `<hr>` for `orientation="horizontal"`; `<div role="separator" aria-orientation="vertical">` for vertical; `decorative?: boolean` default false.
- `DescriptionList`: Root `<dl>`, Term `<dt>`, Description `<dd>`.
- `Breadcrumb.Root`: native nav + required `aria-label` (default "Breadcrumb"); `List` `<ol>`; `Item` `<li>`; `Link` anchor + `render`; `Page` `<span aria-current="page">`; `Separator` `<li aria-hidden>`.
- `Pagination`: `page` (1-based, required), `pageCount` (required), `onPageChange(page)`, `siblingCount?: number` (default 1), `label?: string` (default "Pagination"), `previousLabel?`, `nextLabel?`. Renders `<nav aria-label>` with previous/next buttons and page buttons; current page `aria-current="page"` + `data-state="active"`; previous/next disabled at bounds; ellipsis is a non-focusable `<span aria-hidden>`.

## Behavior and tests

- 14 unit test files assert parts, native tags/classes, required ARIA, and prop contracts.
- Toast: jsdom tests with fake timers for enqueue order, live-region attributes (`role="status"`, `aria-live="polite"`), auto-dismiss, manual dismiss, max queue, and no focus movement.
- Breadcrumb: link `render={<a onClick=.../>}` composition and `aria-current` on the page.
- Pagination: page range with ellipses, first/last bounds disable previous/next, keyboard activation via native buttons, `aria-current`, `onPageChange` payload.
- Browser `phase-7.spec.ts`: gallery composition, Toast live region + queue + no focus steal, Pagination keyboard/ARIA, Breadcrumb render, Separator orientation, Progress indeterminate/determinate, Avatar fallback on image error.
- `phase-7-theme.spec.ts`: computed styles on `visual-theme` (3 themes × 3 densities) and `vite-react` (trading-dark/light × 3 densities) for Alert/Badge/Progress/Card/Toast surfaces, plus density effects where applicable.
- Fixtures: `Phase7Probe` mounted in all five fixtures; `company-theme` and `no-tailwind` App pages host a gallery and keep booting.
- `next-rsc` renders at least one compound part (`Card` + `Breadcrumb.Page`) server-side and asserts the markup.
- Contracts: `phase-7-contract.test.ts` (subpaths, client directives, server-safe namespaces, no engine/workspace/domain tokens, CSS classes/variables); consumer `public-props.tsx`/`public-api.tsx`; packed artifact imports all new subpaths.
- Visual: Phase 7 rows in `visual.spec.ts` (3 themes × 3 densities where density applies; state sweeps for Alert/Badge/Avatar/Progress/Toast/Breadcrumb/Pagination); no committed pixel baselines (Phase 8).

## Deferred

- Visual regression baselines, animations, and toast stacking transitions (Phase 8).
- Toast promise/action APIs, swipe-to-dismiss, and position customization beyond the viewport CSS variables.
- New token roles; these components use existing semantic tokens only.
- DataGrid, Workspace, and §23 deferred widgets.
