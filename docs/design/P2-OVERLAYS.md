# XUI 2.0 P2 — overlays, menus, feedback

**Issue:** [#79](https://github.com/xunserver/xui/issues/79) · **Umbrella:** [#53](https://github.com/xunserver/xui/issues/53)
**Design basis:** [#77](https://github.com/xunserver/xui/issues/77), [`DESIGN.md`](./DESIGN.md), [`TOKENS.md`](./TOKENS.md), [`MOTION.md`](./MOTION.md), [`COMPONENTS.md`](./COMPONENTS.md), and [ADR DS-006](../adr/DS-006-overlay-feedback-refresh.md).
**Baseline:** `5c4f74b466841b49d1e0529ee290f84dea152f76` (origin/main after the #109 narrow Combobox fix).

P2 does not add a palette, radius, density, or motion system. It applies the P0/P1 surface and density contract to the 13 published overlay, menu, and feedback components, and proves the result with the public package CSS, bilingual examples, browser assertions, and same-scene evidence.

## 1. Shared dependencies

| Dependency | Owner / source | Used by | Contract |
| --- | --- | --- | --- |
| Semantic tokens | `packages/xui/src/theme/trading-dark.css`, `trading-light.css` | all 13 | Foreground, surface, raised, sunken, muted, border, divider, primary, danger/success/warning/info, focus ring, radius, floating/modal shadow. Components never read reference tokens. |
| Density tokens | `packages/xui/src/theme/tokens.css` | menus, dialogs, drawers, alert dialog, popover, tooltip, toast, alert | `--x-control-height-xs|sm|md|lg` and `data-x-density`; menu rows use `md`, so compact/default/comfortable are 28/32/36px. |
| Motion tokens | `tokens.css`, [`MOTION.md`](./MOTION.md) | all animated overlays | 120ms micro, 180ms overlay, decelerate entry; reduced motion removes non-essential entry, shimmer, spinner, and indeterminate motion while keeping state. |
| Overlay engine adapter | `src/internal/engine/adapter.ts` | Dialog, Alert Dialog, Drawer, Popover, Tooltip, Dropdown Menu, Context Menu | Radix/React Aria types stay internal; public components never expose engine props. |
| Overlay primitives | `src/internal/overlay/*` | the seven floating/modal families | Shared portal, placement, collision padding, escape layer, focus restore, and submenu handling. |
| Portal scope | `src/internal/context/portal-scope.ts`, `scoped-portal.tsx` | portals and toasts | Captures the nearest `data-x-theme` / `data-x-density`; live root theme switches reach open and later portals (#106). |
| Escape stack | `src/internal/escape-stack.ts` | stacked modal and floating layers | One Escape closes the topmost layer only; submenu and nested Select/Popover follow existing order. |
| Focus management | Dialog/Alert Dialog/Drawer primitives | modal families | Focus trap, initial focus, close-on-outside contract, scroll lock, and trigger focus restore. Alert Dialog never closes on backdrop press. |
| Control recipe | `COMPONENTS.md` | triggers and footer actions | 1px border, 6px control radius, visible focus ring, independent invalid/disabled, no geometry change on hover/focus. |
| Menu primitive | `src/internal/overlay/dropdown-menu.tsx`, `context-menu.tsx` | Dropdown Menu, Context Menu | One menu grammar; indicator force-mount, typeahead, roving focus, submenu layer registry. |
| Toast queue | `src/toast/toast.tsx` | Toast | FIFO cap, auto-close duration, manual dismiss, portal scope, non-blocking live region; no focus movement. |
| Docs showcase shell | `apps/docs/src/showcase/P2OverlaysShowcase.tsx` | showcase only | Page layout, bilingual copy, deterministic demo state; component appearance comes from package CSS. |

Dependency order:

```text
semantic + density + motion tokens
  └─ shared control recipe (triggers, footer actions, focus ring)
      ├─ overlay engine adapter + portal scope + escape stack
      │   ├─ Dialog ─ Alert Dialog ─ Drawer
      │   ├─ Popover ─ Tooltip
      │   └─ Dropdown Menu ─ Context Menu
      └─ feedback primitives
          ├─ Alert ─ Toast
          └─ Progress ─ Skeleton ─ Spinner ─ Empty State
```

## 2. Component breakdown

| ID | Component | Public parts | Applicable states | Docs examples | Showcase / test |
| --- | --- | --- | --- | --- | --- |
| B01 | Alert Dialog | Root, Trigger, Content, Header, Body, Footer, Title, Description, Action, Cancel | basic, destructive, long title/body, 320/200%, keyboard, focus restore, backdrop press ignored | `basic`, `destructive`, `long` | `#overlays`, `docs-p2-overlays.spec.ts`, `docs-overlays.spec.ts` |
| B02 | Dialog | Root, Trigger, Content, Header, Body, Footer, Title, Description, Close | basic, controlled, long scroll, form, nested Select/Popover/Tooltip, edge, light/dark | `basic`, `controlled`, `scroll`, `form` | `#overlays`, `docs-p2-overlays.spec.ts`, `docs-showcase.spec.ts` |
| B03 | Drawer | Root, Trigger, Content, Header, Body, Footer, Title, Description, Close | right/left/top/bottom, long form, Combobox portal, narrow, scroll, focus restore | `basic`, `left`, `form-combobox`, `sides` | `#overlays` direction control, `docs-p2-overlays.spec.ts` |
| B04 | Dropdown Menu | Root, Trigger, Content, Group, Label, Item, CheckboxItem, RadioGroup, RadioItem, Separator, Sub, SubTrigger, SubContent | default, hover, focus, checked, checked+focus, disabled, danger, shortcut, submenu, long list | `basic`, `placement`, `states` | `#menus` anatomy, `docs-p2-overlays.spec.ts` |
| B05 | Context Menu | Root, Trigger, Content, Group, Label, Item, CheckboxItem, RadioGroup, RadioItem, Separator, Sub, SubTrigger, SubContent | pointer position, keyboard context key, selection, long zh/en, edge, submenu, danger | `basic`, `selection`, `long-label` | `#menus` row menu, `docs-p2-overlays.spec.ts`, #70 |
| B06 | Popover | Root, Trigger, Content, Close | simple, filter, controlled, side/align/distance/padding, four corners, nested in modal | `basic`, `controlled`, `placement`, `filter` | `#overlays` quick filter and corner grid |
| B07 | Tooltip | Provider, Root, Trigger, Content | hover, keyboard focus, short/long, four sides, align/offset, edge shift/flip, arrow containment | `basic`, `sides`, `alignment`, `edge` | `#menus` icon tooltips, `docs-p2-overlays.spec.ts`, #71 |
| B08 | Alert | Root, Title, Description, Action | neutral/info/success/warning/danger, icon, action, long copy, narrow | `basic`, `tones`, `error`, `long` | `#feedback` tone list |
| B09 | Empty State | Root, Title, Description, Actions | no data, no search result, no permission, icon/no icon, one/two actions, small/large container | `basic`, `with-icon`, `search`, `no-permission` | `#feedback` samples, `#workspace` empty |
| B10 | Progress | Progress | 0, 1, 5, 25, 60, 99, 100, 3/12, indeterminate, widths | `basic`, `values`, `low` | `#feedback` live values, painted contrast test, #68 |
| B11 | Skeleton | Skeleton | text/rect/circle, five-row list, loading→ready height stability, reduced motion | `basic`, `card`, `list` | `#feedback` toggle, `docs-p2-overlays.spec.ts` |
| B12 | Spinner | Spinner | sm/md/lg, inline, panel, button loading, reduced motion | `basic`, `sizes`, `scenes` | `#feedback` sizes, workspace sync |
| B13 | Toast | Provider, Viewport, useToast | info/success/warning/danger, single/queue/FIFO, long text, auto/manual close, custom container, no focus steal | `basic`, `tones`, `queue` | `#notifications`, workspace toasts, `docs-p2-overlays.spec.ts` |

## 3. Density and size contract

| Item | compact | default | comfortable |
| --- | --- | --- | --- |
| Menu row (`--x-control-height-md`) | 28px | 32px | 36px |
| Menu container padding | 4px | 4px | 6px |
| Menu item inline padding | 8px | 8px | 12px |
| Dialog / Alert Dialog / Drawer content padding | 20px | 20px | 24px |
| Popover padding | 12px | 12px | 16px |
| Alert / Toast padding | 12px | 12px | 16px |
| Progress track | 6px | 6px | 6px |
| Spinner sm/md/lg | 12/16/20px | 12/16/20px | 12/16/20px |
| Skeleton circle | 40px | 40px | 40px |
| Empty State icon | 32px | 32px | 32px |

Surface order: page background < surface < raised/floating. Dialog, Alert Dialog, Drawer, menu, popover, and toast use the raised surface; Alert uses the normal surface; Skeleton and progress track use muted. Decorative separators use `--x-divider` with a `--x-border` fallback.

## 4. Visual and behavioral changes

- Menu rows follow the `md` density height. The leading icon/check column is reserved across all items; checked and unchecked rows keep the same text axis.
- Check and radio indicators are force-mounted and hidden with `visibility`, so selection changes do not reflow labels. Selection uses the check mark; hover/highlight uses the muted fill; focus uses the inset ring.
- Danger items use a restrained danger text color and a 10% danger tint on highlight only. Disabled danger items fall back to muted text.
- Shortcuts use the additive `.x-menu-shortcut` class; menu item danger styling uses the additive `data-tone="danger"` hook. No prop was added.
- Alert and Toast keep neutral borders and surfaces; the semantic tone colors only the 3px leading accent (and an optional icon).
- Dialog, Alert Dialog, and Drawer share the raised panel, divider hairlines, and 20/24px padding. Drawer loses the tinted header band. A header close button is optically aligned and reserved space prevents title overlap.
- Alert Dialog Action/Cancel styling is scoped to `:not(.x-button)`, so a composed danger Button keeps its variant.
- Plain trigger styling excludes `.x-button` and `.x-icon-button`; composed Tooltip/Popover/Menu/IconButton triggers keep their own shell.
- Progress track is 6px and uses `--x-muted`; painted fill contrast is measured at low, middle, and full values.
- Skeleton shimmer is low-opacity and static under reduced motion; Spinner keeps a static recognizable ring; indeterminate Progress keeps a visible band.
- No public prop, export, variant, density token, theme name, queue rule, auto-close rule, portal, focus, or keyboard contract changed.

## 5. D acceptance matrix

| Matrix | Where it is verified |
| --- | --- |
| 2 themes × 3 densities | Showcase and example captures in both themes; menu row height assertions at 28/32/36. |
| 1440×900, 1280×800, 390×844, 320×844, 200% zoom | Playwright viewports; page overflow assertions; Dialog/AlertDialog/Drawer/Toast narrow scenes. |
| Chinese, English, long Chinese, long English, unbroken IDs | Bilingual showcase and examples; long record ID in the menus/workspace list; #70 long context label. |
| Mouse, keyboard only, reduced motion, touch-sized viewports | Playwright keyboard paths; reducedMotion contexts; 320/390 viewports. |
| Center, four edges, four corners, side/align/offset, scroll containers, submenus, nested modal | Dialog form nested Select; corner Popover grid; edge Tooltip; Context Menu long labels; Dropdown Menu submenu. |
| AlertDialog backdrop press ignored, Modal focus trap/restore, body scroll, long content, nested overlay | `docs-p2-overlays.spec.ts`; existing `docs-overlays.spec.ts` and `docs-showcase.spec.ts`. |
| Toast tones, auto/manual close, queue cap, default/custom container, long text, no focus steal | `toast/queue` example and `docs-p2-overlays.spec.ts`. |
| Alert 5 tones, Empty State 3 semantics, Progress values/indeterminate, Skeleton shapes, Spinner sizes | Inline feedback area and the per-component examples. |

## 6. Review follow-ups

- **#68:** painted progress samples at 1%, 60%, 3/12, and 100% stay ≥3:1 against the track in both themes (minimum measured 3.47:1).
- **#70:** Context Menu root and submenu stay inside 320/390 viewports with long translated labels.
- **#71:** Tooltip flips/shifts at both edges and the engine arrow stays inside the trigger range.
- **#106:** Portal surfaces follow a live theme/density switch; the showcase inherits the page scope and the existing portal test remains green.
- **#109:** The narrow Combobox cap and focus-ring behavior are untouched; the regression suite is rerun.

## 7. Evidence

- Capture matrix: [`docs/release/xui-2.0-p2/capture.mjs`](../release/xui-2.0-p2/capture.mjs).
- Before: `docs/release/xui-2.0-p2/before-5c4f74b/`.
- After: `docs/release/xui-2.0-p2/after-<sha>/`.
- Each directory has `manifest.json` and `SHA256SUMS` with route, theme, density, viewport, state, language, pixels, bytes, and SHA-256.
- Same browser settings for pairs: Playwright Chromium, DPR 1, `reducedMotion: 'reduce'`, animations disabled, bundled Noto Sans SC.
- Browser assertions: `tests/browser/docs-p2-overlays.spec.ts` plus the existing `docs-overlays.spec.ts`, `docs-showcase.spec.ts`, and `overlay-theme.spec.ts`.

```bash
pnpm docs:build
pnpm --filter @xunserver/xui-docs exec vite preview \
  --host 127.0.0.1 --port 43210 --strictPort
node docs/release/xui-2.0-p2/capture.mjs \
  --base http://127.0.0.1:43210 \
  --out docs/release/xui-2.0-p2/after-<sha> \
  --prefix after-<sha> --sha <sha> --mode after
```

## 8. Known constraints

- Menu shortcut text is display-only; the component does not register global shortcuts.
- The Token "queue limit 2" is a showcase provider configuration, not a new default; the public default remains `max = 4`.
- Native Select/NumberField platform menus and steppers remain OS-owned and are outside P2.
- DataGrid remains P4; the integrated workspace uses public layout primitives, while every overlay/feedback component is real.
- `docs/architecture.md` remains absent from the tree (recorded in #77); this issue uses the ADRs, design docs, and architecture tests.
- No npm publish, release, or #80–#83 work is performed.
