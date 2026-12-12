# XUI 2.0 Design Language

**Status:** P0 design contract. Supersedes the color decision in `DS-001` via `DS-005`; keeps the control behavior of `DS-002`–`DS-004`.

## Positioning

XUI is a desktop-first React UI foundation for dense, data-heavy interfaces. XUI 2.0 is a precision workbench, not a Linear clone: it borrows the reference's restraint, density, and hierarchy, but keeps XUI's own wordmark, logo mark, blue-indigo signal, and data-first composition.

The reference direction is intentionally limited to design language. XUI does not use Linear's logo, wordmark, proprietary icons, screenshots, issue-list layout, sidebar composition, marketing copy, or brand assets.

## Principles

1. **Data first, chrome second.** Content, numbers, and labels lead. Surfaces, borders, and controls recede.
2. **Graphite neutrality.** Neutral graphite surfaces. No blue-gray wash, neon, glassmorphism, heavy gradients, thick shadows, or card-inside-card.
3. **One signal color.** The XUI indigo (`#5E6AD2`) is reserved for primary actions, selection, and focus. Status colors are used in small areas, not as full-panel fills.
4. **Density is a contract.** `compact` / `default` / `comfortable` and `xs` / `sm` / `md` / `lg` stay independent. Density changes control height, never the API or the type scale.
5. **Calm motion.** 120/180ms micro-interactions, 180ms overlays. Opacity, transform, and color only. No `transition: all`, no layout animation, no default button scale.
6. **Native semantics first.** Native inputs, form semantics, ARIA, keyboard behavior, focus trap/restore, and portal ownership are preserved.
7. **States are not color alone.** Focus-visible, icons, check marks, text, and geometry remain independent signals.

## Brand

- Keep the XUI wordmark and the blue-indigo square "X" mark.
- The signal color is XUI indigo, not a copied Linear brand asset. It is allowed to be close to the reference direction because the product owner selected that direction; the identity and layout remain XUI's.
- Do not introduce a Linear-style logo, gradient wordmark, issue-list hero, or marketing composition.
- The reference is a design language input, never a source of assets or layout.

## Surface hierarchy

| Level | Role | Dark | Light |
| --- | --- | --- | --- |
| Page | `--x-background` | `#08090A` | `#F7F8FA` |
| Panel | `--x-surface` | `#141516` | `#FFFFFF` |
| Raised / overlay | `--x-surface-raised` | `#1C1D1F` | `#FFFFFF` |
| Well / read-only | `--x-surface-sunken` | `#101112` | `#EDEEF1` |
| Muted fill | `--x-muted` | `#222326` | `#EDEEF1` |

Rules:

- Use background, spacing, and text to build hierarchy before adding a border.
- `--x-border` and `--x-border-strong` identify controls and focusable regions and must stay at or above 3:1 against every surface where they are used.
- `--x-divider` is a decorative hairline only. It must never be the only signal for a state or a control boundary.
- Floating content uses raised surface + 1px border + the floating/modal shadow, not a heavy outline or a second card.

## Typography

- Component body: 13px (`--x-font-size-md`), secondary 12px (`--x-font-size-sm`), metadata 11px (`--x-font-size-xs`).
- Headings: 14 / 16 / 18px with 500–600 weight.
- Numeric data and DataGrid values use `font-variant-numeric: tabular-nums`.
- Code and IDs use the mono stack only when the content is code-like.
- Keep the existing system/CJK stack. Inter is optional only when locally available; no network font request.
- Do not apply global letter-spacing that harms CJK. Long Chinese wraps naturally; long unbroken IDs ellipsize or scroll inside their component.

## Density

| Density | xs | sm | md | lg |
| --- | --- | --- | --- | --- |
| compact | 20px | 24px | 28px | 32px |
| default | 24px | 28px | 32px | 36px |
| comfortable | 28px | 32px | 36px | 40px |

- The default density stays `compact`; the no-attribute theme stays `trading-dark`.
- Same-size controls in one row share height and text baseline.
- Do not mix density and size. Do not force all densities into one visual size.

## Shape and spacing

- 4px spacing base; use the existing `--x-space-*` scale.
- Control radius 6px, surface radius 8px, overlay radius 8–12px.
- Avoid pill-shaped controls except switches and deliberately round affordances.
- No nested card borders. A panel may contain a toolbar, grid, and inspector without wrapping each in a card.

## Icons

- Use the existing inline SVG / CSS mask mechanism. Do not add an icon runtime.
- Typical size 14/16px; consistent stroke width and optical alignment.
- Icon-only controls need an accessible name and a visible focus state.
- Icons align to the first text line, not to the control's vertical center, in multi-line content.

## Motion

See `MOTION.md`. In short: fast 120ms, normal/overlay 180ms; reduced motion removes non-essential entry animation but keeps a static state.

## Accessibility

- Normal text ≥4.5:1; large text and necessary non-text state/boundary/focus ≥3:1.
- Every interactive control keeps a visible `:focus-visible` ring that is not clipped by a group or a scroll container.
- Invalid + focused must show both the danger boundary and the focus ring.
- Disabled content stays readable and distinguishable. Use explicit disabled colors, plus a restrained 0.7 opacity fallback for Button/IconButton so consumer color overrides still read as disabled.
- Dialog/AlertDialog keep focus trap, initial focus, Escape, focus restore, scroll lock, and portal semantics.
- Select keeps selected state and keyboard focus independently visible.
- Reduced motion and forced colors must still leave the state identifiable.

## Do / Don't

Do:

- Use graphite surfaces, XUI indigo for one primary action, and neutral secondary actions.
- Use a toolbar + filter + grid + inspector composition for dense workbenches.
- Let table rows, numbers, and labels carry the page.
- Keep hover/active changes to background, border, and color.

Don't:

- Copy Linear's issue list, sidebar, logo, marketing hero, or proprietary assets.
- Turn every surface into a card, or every selected item into a solid brand block.
- Use large gradients, glow, glass, thick shadows, or decorative borders.
- Hide disabled/read-only/loading states behind opacity alone.
- Change density heights, size unions, public props, or behavior defaults for visual convenience.
- Add a new palette per component or per downstream issue.

## Migration rules

1. All core components consume semantic tokens, never reference tokens.
2. Company themes must keep working with the complete semantic set. New optional tokens use a fallback (`var(--x-divider, var(--x-border))`).
3. DataGrid consumes only tokens for its surface, dividers, selection, focus, and numerals; its engine, virtualization, column layout, and API stay untouched in P0.
4. Downstream component families (#78–#83) must cite this document, `TOKENS.md`, and `COMPONENTS.md`; they do not invent a palette, radius, density, or motion scale.
5. Visual baseline changes are reviewed one by one. Do not mechanically update all snapshots.
