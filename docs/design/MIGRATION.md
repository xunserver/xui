# XUI 2.0 Component Migration Matrix

**Source of truth:** `apps/docs/src/generated/manifest.json` and the public exports at the implementation SHA. The manifest is generated from the published declarations, styles, and fragments; do not hand-edit it.

**P0 samples:** `Button`, `IconButton`, `Input`, `Field`, `Select`, `Checkbox`, `Switch`, `Tabs`, `Dialog`, and the DataGrid compatibility preview. The `样板复验` column marks these.

## Full public catalog (49 entries)

| Slug | Public name | Phase | P0 sample revalidated | Source entry | Spec / states | Test entry |
| --- | --- | --- | --- | --- | --- | --- |
| `button` | Button | P1 | 是 | `packages/xui/src/button/index.ts` | variants × sizes × default/hover/focus/disabled/loading | `tests/components/button.test.tsx` |
| `button-group` | ButtonGroup | P1 | — | `packages/xui/src/button-group/index.ts` | orientation, joined edges, focus | `tests/components/button-group.test.tsx` |
| `icon-button` | IconButton | P1 | 是 | `packages/xui/src/icon-button/index.ts` | variants × sizes, name, focus/disabled/loading | `tests/components/icon-button.test.tsx` |
| `toggle` | Toggle | P1 | — | `packages/xui/src/toggle/index.ts` | variants × sizes, pressed/disabled/focus | `tests/components/toggle.test.tsx` |
| `toggle-group` | ToggleGroup | P1 | — | `packages/xui/src/toggle-group/index.ts` | single/multiple, orientation, joined edges | `tests/components/toggle-group.test.tsx` |
| `calendar` | Calendar | P1 | — | `packages/xui/src/calendar/index.ts` | month/day states, outside/today/disabled, locale | `tests/components/calendar.test.tsx` |
| `checkbox` | Checkbox | P1 | 是 | `packages/xui/src/checkbox/index.ts` | checked/indeterminate/disabled/invalid/focus | `tests/components/checkbox.test.tsx` |
| `combobox` | Combobox | P1 | — | `packages/xui/src/combobox/index.ts` | query/open/selected/empty/disabled/loading | `tests/components/combobox.test.tsx` |
| `date-picker` | DatePicker | P1 | — | `packages/xui/src/date-picker/index.ts` | segments/open/invalid/disabled/locale/focus return | `tests/components/date-picker.test.tsx` |
| `field` | Field | P1 | 是 | `packages/xui/src/field/index.ts` | label/description/error/required/disabled | `tests/components/field.test.tsx` |
| `input` | Input | P1 | 是 | `packages/xui/src/input/index.ts` | default/hover/focus/readonly/disabled/invalid/long text | `tests/components/input.test.tsx` |
| `input-group` | InputGroup | P1 | — | `packages/xui/src/input-group/index.ts` | prefix/suffix/addon/action/disabled/focus | `tests/components/input-group.test.tsx` |
| `native-select` | NativeSelect | P1 | — | `packages/xui/src/native-select/index.ts` | native menu, disabled/invalid, placeholder | `tests/components/native-select.test.tsx` |
| `number-field` | NumberField | P1 | — | `packages/xui/src/number-field/index.ts` | steps/limits/negative/decimal/disabled | `tests/components/number-field.test.tsx` |
| `radio-group` | RadioGroup | P1 | — | `packages/xui/src/radio-group/index.ts` | orientation/checked/disabled/invalid/focus | `tests/components/radio-group.test.tsx` |
| `select` | Select | P1 | 是 | `packages/xui/src/select/index.ts` | closed/open/selected/highlight/disabled/invalid/long | `tests/components/select.test.tsx` |
| `switch` | Switch | P1 | 是 | `packages/xui/src/switch/index.ts` | on/off/disabled/focus/reduced motion | `tests/components/switch.test.tsx` |
| `textarea` | Textarea | P1 | — | `packages/xui/src/textarea/index.ts` | rows/resize/scroll/invalid/disabled/long | `tests/components/textarea.test.tsx` |
| `alert-dialog` | AlertDialog | P2 | — | `packages/xui/src/alert-dialog/index.ts` | default/destructive/focus trap/Escape/restore | `tests/components/alert-dialog.test.tsx` |
| `context-menu` | ContextMenu | P2 | — | `packages/xui/src/context-menu/index.ts` | pointer/keyboard/submenu/collision | `tests/components/menu.test.tsx` |
| `dialog` | Dialog | P2 | 是 | `packages/xui/src/dialog/index.ts` | basic/controlled/scroll/focus trap/Escape/portal | `tests/components/dialog.test.tsx` |
| `drawer` | Drawer | P2 | — | `packages/xui/src/drawer/index.ts` | four sides/scroll/focus/narrow | `tests/components/drawer.test.tsx` |
| `dropdown-menu` | DropdownMenu | P2 | — | `packages/xui/src/dropdown-menu/index.ts` | groups/checkbox/radio/submenu/disabled/danger | `tests/components/menu.test.tsx` |
| `popover` | Popover | P2 | — | `packages/xui/src/popover/index.ts` | placement/dismiss/focus/portal | `tests/components/popover.test.tsx` |
| `tooltip` | Tooltip | P2 | — | `packages/xui/src/tooltip/index.ts` | sides/align/arrow/focus/delay | `tests/components/tooltip.test.tsx` |
| `accordion` | Accordion | P3 | — | `packages/xui/src/accordion/index.ts` | single/multiple/disabled/focus | `tests/components/disclosure.test.tsx` |
| `breadcrumb` | Breadcrumb | P3 | — | `packages/xui/src/breadcrumb/index.ts` | links/current/overflow | `tests/components/navigation-support.test.tsx` |
| `collapsible` | Collapsible | P3 | — | `packages/xui/src/collapsible/index.ts` | open/disabled/focus | `tests/components/disclosure.test.tsx` |
| `pagination` | Pagination | P3 | — | `packages/xui/src/pagination/index.ts` | pages/ellipsis/current/focus | `tests/components/navigation-support.test.tsx` |
| `tabs` | Tabs | P3 | 是 | `packages/xui/src/tabs/index.ts` | active/hover/focus/manual/vertical | `tests/components/tabs.test.tsx` |
| `alert` | Alert | P2 | — | `packages/xui/src/alert/index.ts` | tones/title/body/action | `tests/components/feedback.test.tsx` |
| `empty-state` | EmptyState | P2 | — | `packages/xui/src/empty-state/index.ts` | no data/search/permission/action | `tests/components/feedback.test.tsx` |
| `progress` | Progress | P2 | — | `packages/xui/src/progress/index.ts` | determinate/indeterminate/values/reduced motion | `tests/components/feedback.test.tsx` |
| `skeleton` | Skeleton | P2 | — | `packages/xui/src/skeleton/index.ts` | rect/text/circle/reduced motion | `tests/components/feedback.test.tsx` |
| `spinner` | Spinner | P2 | — | `packages/xui/src/spinner/index.ts` | sizes/inline/standalone/reduced motion | `tests/components/feedback.test.tsx` |
| `toast` | Toast | P2 | — | `packages/xui/src/toast/index.ts` | tones/stack/close/auto-dismiss/reduced motion | `tests/components/feedback.test.tsx` |
| `avatar` | Avatar | P3 | — | `packages/xui/src/avatar/index.ts` | image/fallback/size | `tests/components/display.test.tsx` |
| `badge` | Badge | P3 | — | `packages/xui/src/badge/index.ts` | tones | `tests/components/display.test.tsx` |
| `card` | Card | P3 | — | `packages/xui/src/card/index.ts` | header/body/footer | `tests/components/display.test.tsx` |
| `description-list` | DescriptionList | P3 | — | `packages/xui/src/description-list/index.ts` | term/description | `tests/components/display.test.tsx` |
| `kbd` | Kbd | P3 | — | `packages/xui/src/kbd/index.ts` | keys | `tests/components/display.test.tsx` |
| `separator` | Separator | P3 | — | `packages/xui/src/separator/index.ts` | horizontal/vertical | `tests/components/display.test.tsx` |
| `panel` | Panel | P3 | — | `packages/xui/src/panel/index.ts` | surface/header/body/scroll | `tests/components/panel.test.tsx` |
| `resizable` | Resizable | P3 | — | `packages/xui/src/resizable/index.ts` | orientation/keyboard/limits | `tests/components/resizable.test.tsx` |
| `toolbar` | Toolbar | P3 | — | `packages/xui/src/toolbar/index.ts` | items/separator/link/focus | `tests/browser/phase-6.spec.ts` |
| `table` | Table | P3 | — | `packages/xui/src/table/index.ts` | header/body/footer/overflow | `tests/components/table.test.tsx` |
| `locale` | Locale | P3 | — | `packages/xui/src/locale/index.ts` | provider/locale/direction | `tests/components/locale.test.tsx` |
| `visually-hidden` | VisuallyHidden | P3 | — | `packages/xui/src/visually-hidden/index.ts` | screen-reader-only utility | `tests/architecture/public-surface.test.ts` |
| `data-grid` | DataGrid | P4 | 是 | `packages/xui/src/data-grid/index.ts` | sort/select/resize/realtime/empty/scroll; engine/API unchanged | `tests/components/data-grid.test.tsx + tests/browser/data-grid.spec.ts` |

Non-visual entries: `Locale` and `VisuallyHidden` are utility/behavior entries; they still receive token/foreground verification but do not have a standalone visual surface. `DataGrid` is a P0 compatibility preview and a P4 full refactor; its engine/API are out of scope for P0.

## Sample size × density matrix

| Component | Size contract | compact | default | comfortable | P0 evidence |
| --- | --- | --- | --- | --- | --- |
| Button / IconButton | `xs/sm/md/lg` | 20/24/28/32 | 24/28/32/36 | 28/32/36/40 | density samples + workbench |
| Input / Select | no size prop, md shell | 28 | 32 | 36 | workbench height tests |
| Field | text contract, no control size | wraps Input/Select | same | same | controls section |
| Checkbox | fixed 18px | 18 | 18 | 18 | choice panel |
| Switch | fixed 36×20 | 36×20 | 36×20 | 36×20 | choice panel |
| Tabs | trigger `sm` | 24 | 28 | 32 | tabs panel |
| Dialog | padding fixed, controls inherit | 28 | 32 | 36 | open-state matrix |
| DataGrid | density does not resize the grid | — | — | — | workbench + compatibility note |

## Combination states

- Compact toolbar: Button Group, Icon Button, Toggle Group, Input/Combobox, Select in one row; same density, aligned heights.
- Settings panel: Field, Input, Textarea, Number Field, Checkbox, Radio Group, Switch; default/filled/error/readonly/disabled.
- Time filter: Date Picker, Calendar, Select with long zh/en, open overlay, keyboard selection and error.
- XUI workbench: toolbar + live filter + real DataGrid + inspector; selection, filtering, empty state, narrow horizontal scroll.
- Modal composition: Dialog with nested Select/Popover/Tooltip; focus trap, Escape order, portal theme inheritance.

## P1–P6 sequence and boundaries

| Phase | Issue | Scope | Depends on | Boundary |
| --- | --- | --- | --- | --- |
| P1 | #78 | 18 basic action/form components: Button, IconButton, ButtonGroup, Toggle, ToggleGroup, Input, InputGroup, Field, Textarea, NumberField, Checkbox, RadioGroup, Switch, Select, NativeSelect, Combobox, Calendar, DatePicker | P0 tokens, control recipe, density | No DataGrid, site, or new API |
| P2 | #79 | 13 overlay/feedback components: AlertDialog, ContextMenu, Dialog, Drawer, DropdownMenu, Popover, Tooltip, Alert, EmptyState, Progress, Skeleton, Spinner, Toast | P0 + P1 shared controls | No new palette; Select/Combobox/DatePicker overlays stay in P1 scope |
| P3 | #80 | Navigation, layout, containers, data display: Accordion, Breadcrumb, Collapsible, Pagination, Tabs, Avatar, Badge, Card, DescriptionList, Kbd, Separator, Panel, Resizable, Toolbar, Table, Locale, VisuallyHidden | P0–P2 | No docking/workspace engine |
| P4 | #81 | DataGrid + trading terminal full visual refactor | P3 shell | Keep DataGrid engine/API and app-owned store; no Core domain components |
| P5 | #82 | Homepage, bilingual docs site, whole-site consistency | P0–P4 | No component API changes |
| P6 | #83 | Same integrated version full acceptance | P1–P5 | One SHA/build; full matrix across all families; independent review |

## P6 integrated acceptance

P6 is not a set of per-component snapshots. Build one SHA with P1–P5 applied, then verify:

1. All 49 manifest entries render from the published package on the same docs build.
2. Both official themes × three densities × applicable states on the same scenes.
3. 1440×900, 1280×800, 390/320 open overlays and workbench; no page-level horizontal overflow outside DataGrid's own viewport.
4. Consumer fixtures: Vite+Tailwind, no-Tailwind, company theme, Next RSC; company theme without `--x-divider` keeps its border fallback.
5. Keyboard/focus, reduced motion, axe, rendered-pixel contrast, and the full `pnpm verify`/browser/visual/docs/site/terminal/bench commands.
6. Independent review of every intentional visual baseline change; no family-local palette or density fork.

## Current P0 handoff

- P0 implementation and evidence: PR [#84](https://github.com/xunserver/xui/pull/84).
- Follow-up fixes for #85–#93 stay on the same PR/branch; they do not start P1–P6.
- P1 (#78) applies this matrix to the 18 basic action/form components. Its per-component breakdown, density contract, three composition examples, and evidence commands are in [`P1-FORMS.md`](./P1-FORMS.md).
- Each downstream issue cites this matrix and the P0 token/design docs; each migration PR updates its row only if the manifest or test entry changes.
