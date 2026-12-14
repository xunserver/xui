# XUI 2.0 P3 evidence — navigation, desktop layout, data display

**Issue:** [#80](https://github.com/xunserver/xui/issues/80) · **Umbrella:** [#53](https://github.com/xunserver/xui/issues/53)
**Design basis:** [#77](https://github.com/xunserver/xui/issues/77), [P3-DESKTOP.md](../../design/P3-DESKTOP.md), [DS-007](../../adr/DS-007-desktop-layout-refresh.md)

This directory holds the P3 before/after browser evidence and the reproducible capture script.

## Contents

| Path | Purpose |
| --- | --- |
| `capture.mjs` | Reproducible Playwright capture matrix. `before` covers scenes that exist at the baseline; `after` adds the P3 showcase sections, scene A–C states, narrow viewports, and 200% zoom. |
| `pair-diff.mjs` | Matches before/after manifests by scene, theme, density, viewport, state, and language. |
| `contrast-report.mjs` | Samples resolved text/outline and composited background colors in both themes. |
| `tabs-hover-probe.mjs` | Reproduces the #143 Tabs hover/focus/marker pixel detector in both themes at DPR 1/2, including the injected old occlusion control. |
| `tabs-hover/` | Probe `log.json` and clean/active/focus/injected/restored screenshots for both themes and DPRs. |
| `before-ce807e4/` | 166 baseline images plus `manifest.json`, `SHA256SUMS`, and `counts.json`. |
| `after-520fbbc/` | 264 integrated images (166 comparable + 98 after-only sections/scenes) plus `manifest.json`, `SHA256SUMS`, and `counts.json`. |
| `T16-COMPATIBILITY.md` | LocaleProvider / VisuallyHidden compatibility verification (UT-01..03). |
| `pair-diff.json` | 166 comparable pairs, all changed; 98 after-only captures; 0 removed. |
| `contrast-report.json` | 24 painted-color pairs, 0 below threshold in both themes. |
| `acceptance.md` | All 88 P3 criteria with per-criterion status (including limitations) and evidence. |

## Baseline provenance

- **Source SHA:** `ce807e4d67a9ace69dc80c94ce00943b10340ad7` (the P2 merge, before the T0 P3 baseline).
- **Source package:** `@xunserver/xui` `1.0.0-rc.0`.
- **Final integration code SHA:** `520fbbc76ff22756b1d05d7b5416fd1bac182140`; the after directory is committed on top of that SHA.
- **Branch label:** `xunserver/xui-2-p3-desktop`.
- **Isolation:** the baseline was built and captured in a detached `git worktree` at `/tmp/xui-p3-before-ce807e4`, created from `ce807e4` and removed after capture. No other worktree, branch, or generated artifact was modified. T0 (`3f4c97a`) changes no component CSS, so its rendering is visually identical to `ce807e4`, but the before evidence is deliberately taken from the original SHA.
- **P3 development branches:** both start from `3f4c97a037a51b6b6a0921f8c1b5922455d1ddd8`.

## Capture environment

Recorded in `before-ce807e4/manifest.json` and repeated here:

- Playwright Chromium `140.0.7339.16`, `@playwright/test` `1.55.0`
- Node `v24.21.0`, Linux `6.8.0-151-generic`
- Viewport DPR 1, `reducedMotion: 'reduce'`, animations disabled, bundled Noto Sans SC
- Themes: `trading-dark`, `trading-light`
- Densities: `compact`, `default`, `comfortable`
- Component crops use the Chinese component routes; design-system pages cover zh-CN and en

## Capture matrix (before)

`before-ce807e4/` contains 166 images:

| Scene | Count | Keys |
| --- | --- | --- |
| 15 component basic examples, 2 themes × 3 densities | 90 | `1440x900`, density matrix |
| 15 component basic examples, 2 themes × 320/390 | 60 | narrow crops, default density |
| Bilingual design-system pages, 2 languages × 2 themes × 3 densities | 12 | `1280x800`, full page |
| Existing `#workbench` section, 2 languages × 2 themes | 4 | `1440x900`, section |

Every image entry records `scene`, `component`, `criterion`, `route`, `theme`, `density`, `viewport`, `state`, `lang`, pixel size, bytes, SHA-256, page overflow, and probes. `counts.json` summarizes the matrix; `SHA256SUMS` lists every file.

## Capture matrix (after)

`after-520fbbc/` contains 264 images for integration SHA `520fbbc76ff22756b1d05d7b5416fd1bac182140`:

| Scene | Count | Keys |
| --- | --- | --- |
| Before-comparable component, design-system, and workbench scenes | 166 | Same keys as the before manifest |
| P3 `#navigation`, `#desktop`, `#data`, `#display`, `#tools`, `#workbench` sections | 72 | 2 languages × 2 themes × 3 densities at 1440×900 |
| Scene A states | 10 | Default, filtered tab, page 2, selected detail, resized column × 2 themes |
| Scene B expanded | 2 | Advanced settings open, both themes |
| Scene C four states | 8 | ready/loading/empty/error × 2 themes |
| Scene A narrow and 200% | 6 | 390/320 wide and 720×450 DPR 2, both themes |
| **Total** | **264** | 0 page-level overflow samples |

`pair-diff.json` pairs 166 images by scene + theme + density + viewport + state + language: all 166 changed, 98 after-only captures, 0 removed. `contrast-report.json` samples 24 badge/text/panel/focus pairs in both themes with 0 below threshold.

## Comparable range at the baseline

The P3 showcase sections and integrated scenes A–D do not exist at `ce807e4`. The before baseline therefore cannot pair with:

- `#navigation`, `#desktop`, `#data`, `#display` sections
- scene A (three-column workbench), scene B (compact settings/detail), scene C (data browsing), scene D (state gallery)
- P3-specific interaction states (manual tabs, `keepMounted` inputs, resizable drag/focus, pagination boundaries, painted contrast probes)

What can be paired key-for-key after integration:

- each component’s existing `basic` example at the same theme/density/viewport
- the bilingual design-system full page
- the existing `#workbench` section

The after run adds the new P3 sections and state matrices; those are verified by `docs-p3-*.spec.ts` and `acceptance.md`, not by a before/after image pair.

## Reproduce

Baseline (from an isolated `ce807e4` worktree):

```bash
git worktree add --detach /tmp/xui-p3-before-ce807e4 ce807e4d67a9ace69dc80c94ce00943b10340ad7
cd /tmp/xui-p3-before-ce807e4
pnpm install --offline --frozen-lockfile
pnpm docs:build
pnpm --filter @xunserver/xui-docs exec vite preview \
  --host 127.0.0.1 --port 43211 --strictPort
# in the P3 worktree:
node docs/release/xui-2.0-p3/capture.mjs \
  --base http://127.0.0.1:43211 \
  --out docs/release/xui-2.0-p3/before-ce807e4 \
  --prefix before-ce807e4 \
  --sha ce807e4d67a9ace69dc80c94ce00943b10340ad7 \
  --source-version 1.0.0-rc.0 \
  --mode before
```

After integration (T20):

```bash
pnpm docs:build
pnpm --filter @xunserver/xui-docs exec vite preview \
  --host 127.0.0.1 --port 43211 --strictPort
node docs/release/xui-2.0-p3/capture.mjs \
  --base http://127.0.0.1:43211 \
  --out docs/release/xui-2.0-p3/after-<sha> \
  --prefix after-<sha> \
  --sha <full-sha> \
  --source-version 1.0.0-rc.0 \
  --mode after
```

The script writes `manifest.json`, `SHA256SUMS`, and `counts.json` next to the images. Pair after images to before images by `scene` + theme + density + viewport, not by filename order.

## Scope limits

- No npm publish, release, deployment change, or GitHub issue/PR update.
- The capture script never edits the package or docs source; it only reads the preview build.
- `company-theme` and the no-Tailwind consumers are covered by their own existing suites, not by this docs capture.
