# XUI 2.0 Component Guidance (P0)

**Scope:** P0 samples only: Button / IconButton, Input / Field, Select, Checkbox / Switch, Tabs, Dialog, and a DataGrid compatibility preview. The full 49-entry catalog, phase ownership, and P1–P6 sequence are in [`MIGRATION.md`](./MIGRATION.md).

All samples use the published package CSS and the official theme entry. Documentation-only CSS may lay out the page; it must not fake component appearance.

## Shared control recipe

- Height: `--x-control-height-*`; never set a hard-coded control height.
- Inline padding: 12px (`xs/sm` 8px); icon gap 8px.
- Border: 1px `--x-border`; radius `--x-radius-control`.
- Background: `--x-surface`; text: `--x-foreground`; placeholder/muted: `--x-muted-foreground`.
- Hover: `--x-border-strong`; never change geometry.
- Focus: `outline: 2px solid var(--x-focus-ring); outline-offset: 2px;`; keep visible inside groups.
- Invalid: `--x-danger` boundary plus the focus ring; both visible at once.
- Disabled: explicit disabled surface/text/border, plus a restrained 0.7 opacity fallback for Button/IconButton so consumer color overrides still read as disabled; readable but not interactive.
- Loading: same width/height; `aria-busy`; spinner uses `currentColor`.

## Button / IconButton

- Variants: `primary`, `secondary`, `outline`, `ghost`, `danger`; sizes `xs/sm/md/lg`.
- Primary: XUI indigo fill + white text. Hover/active darken with the ink reference; white contrast increases. No vertical transform.
- Secondary: raised surface + border; hover muted fill + strong border.
- Outline: transparent + border; hover surface fill.
- Ghost: transparent; hover muted fill.
- Danger: danger fill + theme-appropriate contrast text; hover increases contrast.
- IconButton matches the same size square; icon centered; accessible name required.
- Button Group: shared edges do not double; focused/hovered segment paints above neighbors; focus ring is not clipped.

## Input / Field

- Same shell as the shared control recipe; native input semantics unchanged.
- Read-only: `--x-surface-sunken` + muted text. Disabled: explicit values, not opacity.
- Field: label 13px/500; description 12px muted; error 12px danger/600; 4px gap; required marker and ARIA unchanged.
- Long text stays inside the field; no page-level overflow.

## Select

- Trigger matches Input height, padding, font, radius, surface, and border.
- Chevron is a 14px muted inline SVG/mask, not a text glyph.
- Content: raised surface, border, overlay radius, floating shadow, 4px viewport padding.
- Item min-height follows density: 28/32/36px compact/default/comfortable; item radius 4px.
- Hover/highlight uses muted fill plus an inset focus ring. Selected uses a check indicator + subtle primary tint. Selected and focused are independent.
- Long values ellipsize; the viewport scrolls; Escape/focus restore and controlled behavior unchanged.

## Checkbox / Switch

- Checkbox: 18px, 1.5px border; checked primary fill; indeterminate dash; focus ring offset 2px; disabled explicit; label outside the control.
- Switch: 36×20; off track muted, on track primary; thumb visible in both themes; reduced motion removes the slide but keeps the state; disabled explicit.

## Tabs

- List: sunken surface, 1px border, 6px radius, 4px padding.
- Trigger: 12px/500, `sm` height; inactive muted text; hover foreground.
- Active: raised surface + foreground + a lightweight shadow; not a solid card for every option.
- Focus ring inset and visible; horizontal overflow follows the existing contract.

## Dialog

- Overlay: neutral transparent layer from the page background; no default blur.
- Content: raised surface, 1px border, overlay radius, modal shadow; width `min(32rem, 100vw - 32px)`.
- Header/body/footer: 20px padding; title 16px/600; description 12–13px muted; footer divider uses `--x-divider`.
- Entry: 180ms fade/translate; reduced motion removes it.
- Confirm/Action uses the primary fill with white text in default, hover, and pressed; hover/pressed darken with the ink reference instead of mixing with the page background.
- Portal, focus trap, initial focus, Escape, focus restore, scroll lock, and controlled behavior unchanged.

## DataGrid (compatibility only)

- P0 changes tokens only: header/row/selected/current background, dividers, focus ring, muted text, numerals, and 13px body text.
- Selected rows add a 3px leading `--x-foreground` bar plus a `--x-border-strong` inset outline, so selection is identifiable when focus is elsewhere and when the row tint is too close to the background. The engine/API are unchanged.
- Do not change engine, virtualization, column layout, selection, sorting, or public API.
- Internal horizontal scroll is allowed at 390px; the page itself must not overflow.
- A dedicated DataGrid visual refactor remains P4.

## State matrix

| Component | default | hover | focus-visible | disabled | invalid | loading | selected/checked |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Button | ✓ | ✓ | ✓ | ✓ | — | ✓ | — |
| IconButton | ✓ | ✓ | ✓ | ✓ | — | ✓ | — |
| Input | ✓ | ✓ | ✓ | ✓ | ✓ | — | — |
| Field | ✓ | — | via control | ✓ | ✓ | — | — |
| Select | ✓ | ✓ | ✓ | ✓ | ✓ | — | ✓ + focus |
| Checkbox | ✓ | ✓ | ✓ | ✓ | ✓ | — | ✓ / indeterminate |
| Switch | ✓ | ✓ | ✓ | ✓ | ✓ | — | ✓ |
| Tabs | ✓ | ✓ | ✓ | ✓ | — | — | ✓ |
| Dialog | ✓ | — | ✓ | — | — | — | open |
| DataGrid | ✓ | row | cell | — | — | — | row |

## Downstream direction

- P1 (#78): apply this control recipe to all 18 basic action/form components; no new palette. The per-component breakdown, density contract, composition examples, and evidence entry points are in [`P1-FORMS.md`](./P1-FORMS.md).
- P2 (#79): use the same floating surface, menu row density, and motion for all 13 overlay/feedback components.
- P3–P5: navigation/layout/data display, DataGrid/terminal, and site consistency reuse the same tokens and state language.
