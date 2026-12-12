# XUI P1 #109 — English 320px Combobox overflow

**Issue:** [#109](https://github.com/xunserver/xui/issues/109) · **Related:** [#78](https://github.com/xunserver/xui/issues/78) · **PR #94 merged production:** `8da8e50d8aedd900e9a558a826ce578ef7c6450c`

| State | SHA | Directory |
| --- | --- | --- |
| Before (production, ops capture) | `8da8e50` | [`before-8da8e50/`](./before-8da8e50/) |
| Fix | `90f486d3588ff37b35e928242a27b087118347f9` | [`after-90f486d/`](./after-90f486d/) |

## Reproduction

`/en/design-system/`, 320×844, Trading Light, default density. Open the toolbar **Symbol** Combobox. Before the fix:

- Page-level horizontal overflow: **28px** (`scrollWidth - clientWidth`).
- Listbox: `x=8`, width **340.125px** on a 320px viewport.
- Content `max-width: none`; the long option “A very long symbol name for narrow verification” forced the popover wider than the viewport.

The same condition exists for every language/theme/viewport combination where the longest option exceeds the available width.

## Fixes

Width fix (`packages/xui/src/styles.css` only):

- `.x-combobox-content`: `min-width: min(10rem, var(--x-floating-available-width, 10rem))` and `max-width: min(24rem, var(--x-floating-available-width, calc(100vw - 2 * var(--x-space-4))))`, matching Select.
- `.x-combobox-item`: `min-width: 0` and `overflow-wrap: anywhere`, so long labels wrap instead of forcing width.

Vertical scrolling stays on the content (`max-height: 16rem`, `overflow-y: auto`). No public props, exports, focus behavior, or keyboard behavior changed.

Closed focus-ring fix (`apps/docs/src/showcase/P1FormsShowcase.tsx` composition only):

- Selecting an option (pointer or keyboard) can re-scroll the toolbar so the input lands on/over the scrollport edge **after** the focus-visible ring appears. No focus event fires at that point, so the original onFocus margin was skipped.
- The toolbar re-checks the focused control's ring box on focus and key-up (with a double frame for selection's delayed re-scroll), and nudges `scrollLeft` by the 4px ring plus 1px margin. It no longer listens to `scroll`, so a focused input can be manually scrolled aside to reach Apply.
- Manual scroll while the input remains focused reaches the scrollport end; the next Tab/Shift+Tab returns the ring into view.
- Added a real 24-option docs example (`docs/components/examples/combobox/long-list.tsx`) so the internal vertical scroll path is exercised with natural overflow.

## Evidence

All images use Playwright Chromium, DPR 1, `reducedMotion: reduce`, animations disabled, bundled Noto Sans SC, 320/390×844, default density.

| Language | Theme | Viewport | Before | After |
| --- | --- | --- | --- | --- |
| en | trading-light | 320 | `before-8da8e50__combobox-open__en__trading-light__default__320x844__open.png` | `after-90f486d__combobox-open__en__trading-light__default__320x844__open.png` |
| en | trading-dark | 320 | `before-8da8e50__combobox-open__en__trading-dark__default__320x844__open.png` | `after-90f486d__combobox-open__en__trading-dark__default__320x844__open.png` |
| en | trading-light | 390 | `before-8da8e50__combobox-open__en__trading-light__default__390x844__open.png` | `after-90f486d__combobox-open__en__trading-light__default__390x844__open.png` |
| en | trading-dark | 390 | `before-8da8e50__combobox-open__en__trading-dark__default__390x844__open.png` | `after-90f486d__combobox-open__en__trading-dark__default__390x844__open.png` |
| zh | trading-light | 320 | `before-8da8e50__combobox-open__zh__trading-light__default__320x844__open.png` | `after-90f486d__combobox-open__zh__trading-light__default__320x844__open.png` |
| zh | trading-dark | 320 | `before-8da8e50__combobox-open__zh__trading-dark__default__320x844__open.png` | `after-90f486d__combobox-open__zh__trading-dark__default__320x844__open.png` |
| zh | trading-light | 390 | `before-8da8e50__combobox-open__zh__trading-light__default__390x844__open.png` | `after-90f486d__combobox-open__zh__trading-light__default__390x844__open.png` |
| zh | trading-dark | 390 | `before-8da8e50__combobox-open__zh__trading-dark__default__390x844__open.png` | `after-90f486d__combobox-open__zh__trading-dark__default__390x844__open.png` |

After-only review scenes (18 files, no before counterpart):

| Scene | Count | Purpose |
| --- | --- | --- |
| `combobox-closed-focus` | 16 | Closed/selected ring after click-open and keyboard-open selection in zh/en × 320/390 × light/dark |
| `combobox-long-list` | 2 | Real 24-option internal scroll at 320/390; last long label wrapped and selectable |
| `combobox-manual-scroll` | 8 | Input stays focused while wheel-scrolling to Apply; `scrollLeft` stays put after the gesture |
| `combobox-manual-scroll-keyboard` | 8 | Tab to Select and Shift+Tab back restore the complete ring after the manual scroll |

The before images are the targeted ops captures from `docs/release/xui-2.0-p1/live-8da8e50/` at production `8da8e50`; only these eight Combobox scenes are copied into this patch. `before-8da8e50/SHA256SUMS` and `after-90f486d/{manifest.json,SHA256SUMS}` record the files.

After checks (from the manifest):

- English 320: page overflow `0`, listbox `24..312`, content `288px` capped at `288px`, vertical scroll `auto`, horizontal content scroll `0px`.
- English 390: overflow `0`, listbox `42..382`, content `340.125px` within `358px`.
- Chinese 320/390: overflow `0`, content `195px` within `288/358px`.
- Long option wraps; keyboard ArrowDown/Enter selects without reopening overflow.
- 16 closed-focus scenes (zh/en × 320/390 × light/dark × click/keyboard) record the input value, `focus-visible`, and the 4px ring box inside the scrollport; no scene clips a side.
- The 24-option example scrolls `scrollTop 0 → 551` at 320 and `0 → 532` at 390 (`scrollHeight 809/790` vs `clientHeight 254`); the last long label wraps, is in the viewport, and is selected with Enter while the closed ring stays visible.
- English 320 dark: after selection, a right wheel gesture moves `scrollLeft 429 → 601` (max 601), keeps the input focused, exposes Apply at `228..291` inside the `24..296` scrollport, and stays at 601 after 400ms. Tab to Venue and Shift+Tab back restore complete 4px rings.

## Verification

Environment: Node 24.21.0, pnpm 11.25.0, Playwright Chromium 140.0.7339.16, DPR 1, reduced-motion reduce, bundled Noto Sans SC.

```text
pnpm verify                  -> PASS (872 unit tests, build, typecheck, consumer, pack, contracts, four timezones)
pnpm test:browser            -> PASS (551 passed, 843 skipped)
pnpm test:visual             -> PASS (18 passed, 12 skipped; no baseline drift)
pnpm docs:check              -> PASS
pnpm test:docs               -> PASS (138 tests)
pnpm site:check              -> PASS (13 tests, X_SITE_PORT=14197)
```

## Automation

`tests/browser/docs-forms.spec.ts`:

```text
combobox popover stays inside 320/390 in both languages and themes
```

For zh/en × 320/390 × light/dark × click/keyboard it opens the real toolbar Combobox and asserts: page overflow ≤ 0, listbox within the viewport, vertical scroll retained, no horizontal content scroll, long option inside the listbox, focus ring 2px, ArrowDown/Enter selection, focus returning to the input, `:focus-visible`, and the closed ring's four sides inside the toolbar scrollport.

A third test wheel-scrolls after selection with the input still focused, asserts Apply becomes visible, the scroll position is not corrected, then Tab/Shift+Tab restore the focused ring and the adjacent Select keeps its highlight and Escape focus return.

A second test opens the 24-option example and asserts natural `scrollHeight > clientHeight`, a real `scrollTop` increase, the last long option in the viewport, zero horizontal content/page overflow, focus return, and the closed focus ring at 320/390.

Run:

```bash
pnpm docs:build
pnpm --filter @xunserver/xui-docs exec vite preview \
  --host 127.0.0.1 --port 43230 --strictPort
X_PW_PORT_OFFSET=6000 pnpm exec playwright test \
  tests/browser/docs-forms.spec.ts --project=docs \
  -g "combobox popover stays inside"

node docs/release/xui-p1-109/capture.mjs \
  --base http://127.0.0.1:43230 \
  --out docs/release/xui-p1-109/after-90f486d \
  --prefix after-90f486d --sha 90f486d3588ff37b35e928242a27b087118347f9
```

## Scope

Minimal CSS fix plus one targeted browser test. No merge, npm publish, or #79 work. #109 and #78 stay open for review.
