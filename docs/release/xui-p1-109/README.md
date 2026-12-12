# XUI P1 #109 — English 320px Combobox overflow

**Issue:** [#109](https://github.com/xunserver/xui/issues/109) · **Related:** [#78](https://github.com/xunserver/xui/issues/78) · **PR #94 merged production:** `8da8e50d8aedd900e9a558a826ce578ef7c6450c`

| State | SHA | Directory |
| --- | --- | --- |
| Before (production, ops capture) | `8da8e50` | [`before-8da8e50/`](./before-8da8e50/) |
| Fix | `f7dca9133d430eaa870a77de60ddd9707ec15776` | [`after-f7dca91/`](./after-f7dca91/) |

## Reproduction

`/en/design-system/`, 320×844, Trading Light, default density. Open the toolbar **Symbol** Combobox. Before the fix:

- Page-level horizontal overflow: **28px** (`scrollWidth - clientWidth`).
- Listbox: `x=8`, width **340.125px** on a 320px viewport.
- Content `max-width: none`; the long option “A very long symbol name for narrow verification” forced the popover wider than the viewport.

The same condition exists for every language/theme/viewport combination where the longest option exceeds the available width.

## Fix

`packages/xui/src/styles.css` only:

- `.x-combobox-content`: `min-width: min(10rem, var(--x-floating-available-width, 10rem))` and `max-width: min(24rem, var(--x-floating-available-width, calc(100vw - 2 * var(--x-space-4))))`, matching Select.
- `.x-combobox-item`: `min-width: 0` and `overflow-wrap: anywhere`, so long labels wrap instead of forcing width.

Vertical scrolling stays on the content (`max-height: 16rem`, `overflow-y: auto`). No public props, exports, focus behavior, or keyboard behavior changed.

## Evidence

All images use Playwright Chromium, DPR 1, `reducedMotion: reduce`, animations disabled, bundled Noto Sans SC, 320/390×844, default density.

| Language | Theme | Viewport | Before | After |
| --- | --- | --- | --- | --- |
| en | trading-light | 320 | `before-8da8e50__combobox-open__en__trading-light__default__320x844__open.png` | `after-f7dca91__combobox-open__en__trading-light__default__320x844__open.png` |
| en | trading-dark | 320 | `before-8da8e50__combobox-open__en__trading-dark__default__320x844__open.png` | `after-f7dca91__combobox-open__en__trading-dark__default__320x844__open.png` |
| en | trading-light | 390 | `before-8da8e50__combobox-open__en__trading-light__default__390x844__open.png` | `after-f7dca91__combobox-open__en__trading-light__default__390x844__open.png` |
| en | trading-dark | 390 | `before-8da8e50__combobox-open__en__trading-dark__default__390x844__open.png` | `after-f7dca91__combobox-open__en__trading-dark__default__390x844__open.png` |
| zh | trading-light | 320 | `before-8da8e50__combobox-open__zh__trading-light__default__320x844__open.png` | `after-f7dca91__combobox-open__zh__trading-light__default__320x844__open.png` |
| zh | trading-dark | 320 | `before-8da8e50__combobox-open__zh__trading-dark__default__320x844__open.png` | `after-f7dca91__combobox-open__zh__trading-dark__default__320x844__open.png` |
| zh | trading-light | 390 | `before-8da8e50__combobox-open__zh__trading-light__default__390x844__open.png` | `after-f7dca91__combobox-open__zh__trading-light__default__390x844__open.png` |
| zh | trading-dark | 390 | `before-8da8e50__combobox-open__zh__trading-dark__default__390x844__open.png` | `after-f7dca91__combobox-open__zh__trading-dark__default__390x844__open.png` |

The before images are the targeted ops captures from `docs/release/xui-2.0-p1/live-8da8e50/` at production `8da8e50`; only these eight Combobox scenes are copied into this patch. `before-8da8e50/SHA256SUMS` and `after-f7dca91/{manifest.json,SHA256SUMS}` record the files.

After checks (from the manifest):

- English 320: page overflow `0`, listbox `24..312`, content `288px` capped at `288px`, vertical scroll `auto`, horizontal content scroll `0px`.
- English 390: overflow `0`, listbox `42..382`, content `340.125px` within `358px`.
- Chinese 320/390: overflow `0`, content `195px` within `288/358px`.
- Long option wraps; keyboard ArrowDown/Enter selects without reopening overflow.

## Automation

`tests/browser/docs-forms.spec.ts`:

```text
combobox popover stays inside 320/390 in both languages and themes
```

For zh/en × 320/390 × light/dark it opens the real toolbar Combobox and asserts: page overflow ≤ 0, listbox within the viewport, vertical scroll retained, no horizontal content scroll, long option inside the listbox, focus ring 2px, ArrowDown/Enter selection, and focus returning to the input.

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
  --out docs/release/xui-p1-109/after-f7dca91 \
  --prefix after-f7dca91 --sha f7dca9133d430eaa870a77de60ddd9707ec15776
```

## Scope

Minimal CSS fix plus one targeted browser test. No merge, npm publish, or #79 work. #109 and #78 stay open for review.
