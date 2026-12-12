# XUI 2.0 P0 baseline — 2026-12-11

Read-only visual and contract baseline for [#77](https://github.com/xunserver/xui/issues/77).
No product code was changed for this capture.

## Identity

| Item | Value |
| --- | --- |
| Repository | `xunserver/xui` |
| Worktree | `/home/xun/orca/workspaces/xui/xui-design-system-p0` |
| Branch | `xunserver/xui-design-system-p0` |
| Baseline SHA | `7cd03622e4b059f4d64d0da954a957e19ae3a0ea` |
| `origin/main` at capture | `7cd03622e4b059f4d64d0da954a957e19ae3a0ea` (identical to HEAD) |
| Live site | <https://xunserver.cn/xui/> |
| Live Core version | `1.0.0-rc.0` |
| Live DataGrid version | `0.1.0` beta |
| Page label | `XUI v1 · Core 1.0.0-rc.0 · pre-1.0` |
| Live HTTP `last-modified` | Fri, 11 Dec 2026 06:47:07 GMT |
| Captured | 2026-12-11 08:57–09:01 (Asia/Shanghai) |
| Browser | Orca embedded Chromium; Electron `45.6.1`, Chrome `156.0.8078.129` |
| User agent | `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.8078.129 Electron/45.6.1 Safari/537.36` |

The live deployment and the repository baseline SHA match the third visual-refresh
merge (`7cd0362`). Baseline screenshots therefore describe both the published
site and the source contract at that SHA.

## Evidence files

- `manifest.json` — machine-readable image index (page, scenario, theme, density,
  viewport, pixel size, byte size, SHA-256).
- `SHA256SUMS` — full SHA-256 for every PNG.
- PNG names use
  `live-core-<core>-grid-<grid>__base-<sha>__<page>__<theme>__<density>__<viewport>[mobile]__<scenario>.png`.

`full` images are full-page screenshots at the stated viewport; `dialog-open`,
`menu-open`, and `select-open` are 1440 × 900 viewport screenshots of an open
overlay.

### Screenshot index

| # | 页面/场景 | 主题 | 密度 | 视口 | 图像尺寸 | 文件 | SHA-256 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | en-button / full | trading-dark | default | 1440x900 | 1425×3076 | `live-core-1.0.0-rc.0-grid-0.1.0__base-7cd0362__en-button__trading-dark__default__1440x900__full.png` | `42592f657edf808a…` |
| 2 | en-home / full | trading-dark | default | 1440x900 | 1425×1676 | `live-core-1.0.0-rc.0-grid-0.1.0__base-7cd0362__en-home__trading-dark__default__1440x900__full.png` | `4cc59ba4319b7c53…` |
| 3 | zh-button / full | trading-dark | comfortable | 1440x900 | 1425×3091 | `live-core-1.0.0-rc.0-grid-0.1.0__base-7cd0362__zh-button__trading-dark__comfortable__1440x900__full.png` | `b1329a888145485d…` |
| 4 | zh-button / full | trading-dark | compact | 1440x900 | 1425×3059 | `live-core-1.0.0-rc.0-grid-0.1.0__base-7cd0362__zh-button__trading-dark__compact__1440x900__full.png` | `bce80d3535371e86…` |
| 5 | zh-button / full | trading-dark | default | 1440x900 | 1425×3075 | `live-core-1.0.0-rc.0-grid-0.1.0__base-7cd0362__zh-button__trading-dark__default__1440x900__full.png` | `44d66858831ecbc2…` |
| 6 | zh-button / full | trading-light | default | 1440x900 | 1425×3075 | `live-core-1.0.0-rc.0-grid-0.1.0__base-7cd0362__zh-button__trading-light__default__1440x900__full.png` | `4d2c06260ae3ce8d…` |
| 7 | zh-components / full | trading-dark | default | 1440x900 | 1425×3618 | `live-core-1.0.0-rc.0-grid-0.1.0__base-7cd0362__zh-components__trading-dark__default__1440x900__full.png` | `1bbe145ce40a76eb…` |
| 8 | zh-components / full | trading-dark | default | 390x844 mobile | 390×7101 | `live-core-1.0.0-rc.0-grid-0.1.0__base-7cd0362__zh-components__trading-dark__default__390x844mobile__full.png` | `c9f753cb12f2eb8d…` |
| 9 | zh-components / full | trading-light | default | 1440x900 | 1425×3618 | `live-core-1.0.0-rc.0-grid-0.1.0__base-7cd0362__zh-components__trading-light__default__1440x900__full.png` | `d15b5de50946a15e…` |
| 10 | zh-data-grid / full | trading-dark | comfortable | 1440x900 | 1425×7469 | `live-core-1.0.0-rc.0-grid-0.1.0__base-7cd0362__zh-data-grid__trading-dark__comfortable__1440x900__full.png` | `b9e2481fcacf1d25…` |
| 11 | zh-data-grid / full | trading-dark | compact | 1440x900 | 1425×7469 | `live-core-1.0.0-rc.0-grid-0.1.0__base-7cd0362__zh-data-grid__trading-dark__compact__1440x900__full.png` | `0745c0e905436d31…` |
| 12 | zh-data-grid / full | trading-dark | compact | 390x844 mobile | 390×8961 | `live-core-1.0.0-rc.0-grid-0.1.0__base-7cd0362__zh-data-grid__trading-dark__compact__390x844mobile__full.png` | `18c79202c7cb3d71…` |
| 13 | zh-dialog / dialog-open | trading-dark | default | 1440x900 | 1440×900 | `live-core-1.0.0-rc.0-grid-0.1.0__base-7cd0362__zh-dialog__trading-dark__default__1440x900__dialog-open.png` | `99882738b89b3311…` |
| 14 | zh-dialog / full | trading-dark | default | 1440x900 | 1425×5982 | `live-core-1.0.0-rc.0-grid-0.1.0__base-7cd0362__zh-dialog__trading-dark__default__1440x900__full.png` | `b01ae42c5299408b…` |
| 15 | zh-dialog / full | trading-dark | default | 390x844 mobile | 390×6907 | `live-core-1.0.0-rc.0-grid-0.1.0__base-7cd0362__zh-dialog__trading-dark__default__390x844mobile__full.png` | `2af9ed4145f5268a…` |
| 16 | zh-dialog / dialog-open | trading-light | default | 1440x900 | 1440×900 | `live-core-1.0.0-rc.0-grid-0.1.0__base-7cd0362__zh-dialog__trading-light__default__1440x900__dialog-open.png` | `d6fd17ce6b37a8da…` |
| 17 | zh-dialog / full | trading-light | default | 1440x900 | 1425×5982 | `live-core-1.0.0-rc.0-grid-0.1.0__base-7cd0362__zh-dialog__trading-light__default__1440x900__full.png` | `4f99691a254e5429…` |
| 18 | zh-dropdown-menu / menu-open | trading-dark | default | 1440x900 | 1440×900 | `live-core-1.0.0-rc.0-grid-0.1.0__base-7cd0362__zh-dropdown-menu__trading-dark__default__1440x900__menu-open.png` | `e264acf7b19723cd…` |
| 19 | zh-home / full | trading-dark | default | 1440x900 | 1425×1387 | `live-core-1.0.0-rc.0-grid-0.1.0__base-7cd0362__zh-home__trading-dark__default__1440x900__full.png` | `2551bb2d517a2008…` |
| 20 | zh-home / full | trading-dark | default | 320x844 mobile | 320×2705 | `live-core-1.0.0-rc.0-grid-0.1.0__base-7cd0362__zh-home__trading-dark__default__320x844mobile__full.png` | `56e25f9780c78186…` |
| 21 | zh-home / full | trading-dark | default | 390x844 mobile | 390×2298 | `live-core-1.0.0-rc.0-grid-0.1.0__base-7cd0362__zh-home__trading-dark__default__390x844mobile__full.png` | `696b729824fea6d7…` |
| 22 | zh-home / full | trading-light | default | 1440x900 | 1425×1387 | `live-core-1.0.0-rc.0-grid-0.1.0__base-7cd0362__zh-home__trading-light__default__1440x900__full.png` | `16a059dcbda8127d…` |
| 23 | zh-input / full | trading-dark | default | 1440x900 | 1425×2865 | `live-core-1.0.0-rc.0-grid-0.1.0__base-7cd0362__zh-input__trading-dark__default__1440x900__full.png` | `fffc3f3d3b61bb9b…` |
| 24 | zh-input / full | trading-light | default | 1440x900 | 1425×2865 | `live-core-1.0.0-rc.0-grid-0.1.0__base-7cd0362__zh-input__trading-light__default__1440x900__full.png` | `2414fe82b952136f…` |
| 25 | zh-live-demo / full | trading-dark | default | 1440x900 | 1425×1211 | `live-core-1.0.0-rc.0-grid-0.1.0__base-7cd0362__zh-live-demo__trading-dark__default__1440x900__full.png` | `5961ec157faecd9f…` |
| 26 | zh-select / select-open | trading-dark | default | 1440x900 | 1440×900 | `live-core-1.0.0-rc.0-grid-0.1.0__base-7cd0362__zh-select__trading-dark__default__1440x900__select-open.png` | `2f4dbe3a2be26323…` |
| 27 | zh-theming / full | trading-dark | default | 1440x900 | 1425×2592 | `live-core-1.0.0-rc.0-grid-0.1.0__base-7cd0362__zh-theming__trading-dark__default__1440x900__full.png` | `6234527938745eb0…` |
| 28 | zh-theming / full | trading-light | default | 1440x900 | 1425×2592 | `live-core-1.0.0-rc.0-grid-0.1.0__base-7cd0362__zh-theming__trading-light__default__1440x900__full.png` | `31373f3bec860f45…` |

## Numeric baseline

### Semantic tokens on the live site

| Semantic role | trading-dark | trading-light |
| --- | --- | --- |
| `--xui-background` | `#0b0f14` | `#f7f9fb` |
| `--xui-foreground` | `#eef2f6` | `#0b0f14` |
| `--xui-surface` | `#111820` | `#ffffff` |
| `--xui-surface-raised` | `#18212b` | `#ffffff` |
| `--xui-surface-sunken` | `#070a0e` | `#eef2f6` |
| `--xui-muted` | `#263341` | `#eef2f6` |
| `--xui-muted-foreground` | `#9aa7b4` | `#5b6775` |
| `--xui-border` | `#556a7f` | `#7b8a99` |
| `--xui-border-strong` | `#7b8a99` | `#657482` |
| `--xui-primary` | `#2563eb` | `#1d4ed8` |
| `--xui-primary-foreground` | `#ffffff` | `#ffffff` |
| `--xui-focus-ring` | `#60a5fa` | `#2563eb` |
| `--xui-danger` | `#f87171` | `#b91c1c` |
| `--xui-success` | `#4ade80` | `#15803d` |
| `--xui-warning` | `#fbbf24` | `#a16207` |
| `--xui-info` | `#60a5fa` | `#1d4ed8` |

Reference typography and shape on the live site:

- Font sizes: `xs 11px`, `sm 12px`, `md 13px`, `lg 15px`, `xl 18px`.
- Radii: control `6px`, surface `8px`, overlay `12px`.
- Motion: fast `120ms`, normal `180ms`, slow `240ms`; standard
  `cubic-bezier(0.2, 0, 0, 1)`.
- Docs body text is `15px/21.75px`; component text uses `--xui-font-size-md`
  (`13px`). The showcase must display the component contract, not the docs
  prose size.

### Density control heights (measured)

| Density | xs | sm | md | lg |
| --- | --- | --- | --- | --- |
| compact | 20px (`1.25rem`) | 24px (`1.5rem`) | 28px (`1.75rem`) | 32px (`2rem`) |
| default | 24px (`1.5rem`) | 28px (`1.75rem`) | 32px (`2rem`) | 36px (`2.25rem`) |
| comfortable | 28px (`1.75rem`) | 32px (`2rem`) | 36px (`2.25rem`) | 40px (`2.5rem`) |

These values already match the P0 target contract in #77. Do not change the
density or size contract while changing the visual language.

### Viewport overflow probes

| Page | Viewport | Page `scrollWidth - clientWidth` | Result |
| --- | --- | --- | --- |
| `/` | 390px | 0 | no page overflow |
| `/` | 320px | 0 | no page overflow |
| `/components/` | 390px | 0 | no page overflow |
| `/components/` | 320px | 0 | no page overflow |
| `/components/dialog/` | 390px | 0 | no page overflow |
| `/components/dialog/` | 320px | 0 | no page overflow |
| `/components/data-grid/` | 390px | 0 page; 55px inside `.xui-data-grid-viewport` | page fits; grid scrolls internally |

### Public surface at baseline

- Manifest: **49** entries — **48 Core** components plus the **DataGrid 0.1.0 beta** subpath.
- Categories: actions 5, forms 13, overlay 7, navigation 5, feedback 6,
  display 6, desktop 3, data 1, utility 2, data-grid 1.
- Documentation source: **49** Chinese fragments, **49** English fragments,
  **90** example `.tsx` files under `docs/components/examples/`.
- Core stylesheet: **3,536** lines, **179** distinct `.xui-*` class hooks,
  **52** `:focus-visible` rules, **2** `prefers-reduced-motion` blocks.
- State hooks already present: `data-state` (65), `data-disabled` (95),
  `data-invalid` (23), `data-loading` (12), `data-highlighted` (9),
  `data-selected` (4), `data-today` (1), `data-outside-month` (1).
- No `transition: all` in the published core stylesheet.

## Baseline observations for the redesign

Strengths to keep:

- The physical contract (density heights, size vocabulary, radii, motion
  durations, semantic token names) is already close to #77.
- Every core component has a public example and generated docs entry.
- Keyboard, invalid, disabled, loading, highlighted, and selected hooks exist
  across the stylesheet.

Gaps the P0 work must address:

- The live visual language is still the paused blue-gray visual route: a large
  hero, card grid, and blue-gray panel surfaces. The P0 showcase must introduce
  XUI's own dense workbench composition instead of another hero/card page.
- `--xui-border` currently acts as both a control-recognition boundary and a
  decorative divider. The P0 theme needs a separate decorative token
  (`--x-divider`) while preserving `--x-border` / `--x-border-strong` for
  control boundaries.
- Disabled controls often use opacity (`0.55` / `0.6`) rather than explicit
  disabled surface/text/border values.
- Dialog entry uses the `slow` (240ms) duration and a 1px backdrop blur. The P0
  target is a 150–200ms overlay transition without a default blur.
- There is no Design System / 设计系统 showcase route. The docs app only has
  home, components, guides, and live demo.
- `docs/architecture.md` is referenced by `README.md`, `AGENTS.md`, and the
  phase index, but is not present in the current tree. Commit `31e4cd8`
  ("remove obsolete docs and config directories") removed it. This baseline
  does not recreate it; implementation should use the phase index, ADRs, and
  architecture tests until the owner decides how to restore the freeze.
- The `vendor/superpowers` submodule and `.agents` skill checkout are absent
  from this worktree, so the repository's vendored Superpowers skills are not
  locally available.
- `node_modules` is not installed in this worktree, so `pnpm verify`,
  `pnpm test:browser`, and the visual suites were not run for this read-only
  baseline. The implementation round must run them.

## Reproduce

```bash
# Open the live site in Orca's embedded browser
orca tab create --url https://xunserver.cn/xui/ --json
orca viewport --page <browserPageId> --width 1440 --height 900 --scale 1 --json
orca full-screenshot --page <browserPageId>

# Theme and density are persisted by the docs app
# localStorage keys: xui-docs-theme, xui-docs-density, xui-docs-lang
```

The screenshots were captured through Orca's embedded browser, not a separate
Playwright run. The implementation round should re-capture the same scenes at
the post-#73 merge SHA before changing CSS.
