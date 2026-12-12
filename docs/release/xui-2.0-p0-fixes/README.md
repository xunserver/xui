# XUI 2.0 P0 review fixes — evidence (#85–#93)

**Fix commit:** `8cceb182b5fedd5005b337a0df4b02601325efb6` (rendering, tests, baselines, capture scripts).
**Evidence commit:** the commit that adds this README, `after-8cceb18/`, `baseline-039f577-fullpage/`, and the `baseline-review-*` reports; the PR head is reported in the review thread.
**Second evidence pass:** dynamic states were re-shot with real triggers at all three densities, and the `039f577` homepage baseline was re-captured with the same script; see “Actual recapture” in #89.
**PR:** #84. **Umbrella:** #77.

## Baselines

| SHA | Meaning | Used for |
| --- | --- | --- |
| `039f5771936a0970c2a13f1fa6df9bf8d1ccc2b1` | Post-PR #73, before XUI 2.0 | Core component pages, full-page home pairs |
| `fdd9dc098639ebf835cb15b8c6e26b639f484918` | Reviewed P0 implementation before #85–#93 | Workbench pairs, this-round snapshot diff |
| `d2f9f4cd87c03c8b6a8efbc2709ceb192d732eb7` | Historical intermediate baseline refresh | Audit of the 33-image churn; superseded by `8cceb18` |
| `9eb454be53de57e1858fb508686f820a1fb7ccae` | Fixed head before this round | Reproduces the reviewer's 277/38 counts |

**Capture environment:** Playwright 1.55.0 with Chromium 140.0.7339.16, DPR 1, `reducedMotion: 'reduce'`,
bundled Noto Sans SC, animations disabled, same viewport/theme/density/state in each pair.
Full-page screenshots can be 1425px wide at a 1440px viewport because the page scrollbar is
part of the image; every pair uses the same browser and viewport.

## Reproduce

### Current evidence matrix

```bash
pnpm docs:build
# Serve the built docs on a free port; do not reuse another worktree's 4190.
pnpm --filter @xunserver/xui-docs exec vite preview \
  --host 127.0.0.1 --port 43197 --strictPort

node docs/release/xui-2.0-p0-fixes/capture-matrix.mjs \
  --base http://127.0.0.1:43197 \
  --out docs/release/xui-2.0-p0-fixes/after-8cceb18 \
  --prefix after-8cceb18 \
  --sha 8cceb18 \
  --mode evidence
```

- Modes: `core`, `workbench`, `fullpage`, `states`, `selected-scroll`, `evidence`/`all`
  (the last two capture the complete 140-image set; use one mode for a targeted rerun).
- `--fullpage home` limits full-page capture to `/` (needed for `039f577`, which has no
  `/design-system/` route). `--merge` replaces only the files captured in this run and
  keeps the rest of an existing manifest.
- Routes: `/components/{button,input,select,dialog,alert-dialog,data-grid}/`,
  `/design-system/`, `/en/design-system/`, and `/` for full-page pairs.
- Each image is recorded in `after-8cceb18/manifest.json` with scene, route, theme,
  density, viewport, state, language, pixel size, bytes and SHA-256, plus the
  pre-capture `checks` for dynamic states, and in `SHA256SUMS`.
- `workbench*__…__full.png` is an **element crop of `#workbench`** (960×565 at a 1440
  viewport), not the whole page. Whole-page evidence is the `*-fullpage` series below.

### Baseline builds and captures

```bash
# 039f577 homepage baseline, re-captured with the same script.
git worktree add --detach /tmp/xui-039f577-evidence 039f577
(cd /tmp/xui-039f577-evidence && pnpm install --frozen-lockfile && pnpm docs:build)
(cd /tmp/xui-039f577-evidence && pnpm --filter @xunserver/xui-docs exec \
  vite preview --host 127.0.0.1 --port 43198 --strictPort)

# From this worktree; --fullpage home is required because /design-system/ did not
# exist at 039f577 and must not be captured as a 404.
node docs/release/xui-2.0-p0-fixes/capture-matrix.mjs \
  --base http://127.0.0.1:43198 \
  --out docs/release/xui-2.0-p0-fixes/baseline-039f577-fullpage \
  --prefix before-039f577-fullpage \
  --sha 039f577 \
  --mode fullpage --fullpage home

# Current homepage, same script and config.
node docs/release/xui-2.0-p0-fixes/capture-matrix.mjs \
  --base http://127.0.0.1:43197 \
  --out docs/release/xui-2.0-p0-fixes/after-8cceb18 \
  --prefix after-8cceb18 \
  --sha 8cceb18 \
  --mode fullpage

# Other baselines: same pattern, then --mode core (039f577) or --mode workbench
# (fdd9dc0); the committed before-fdd9dc0 set is the 26 names in the pair table.
git worktree add --detach /tmp/xui-fdd9dc0-evidence fdd9dc0
# In that worktree: pnpm install --frozen-lockfile && pnpm docs:build, then serve
# it on its own port and run capture-matrix with --mode workbench.
```

Environment for the homepage baseline: Playwright 1.55.0 with Chromium 140.0.7339.16, DPR 1,
`reducedMotion: 'reduce'`, bundled Noto Sans SC, 1440×900, `zh`, default density,
`trading-dark` and `trading-light`. Result: 1440×1387 in both themes, and the
SHA-256 is **identical** to the existing
`docs/release/xui-2.0-p0-migration/post-73-039f577__zh-home__{theme}__default__1440x900__full.png`
(`d9dfecc4…` dark, `372a5260…` light), which proves the new entry reproduces the
old baseline rather than relying on an unexplained image.

### Snapshot audit (pixel diffs, not hash-only)

```bash
node docs/release/xui-2.0-p0-fixes/review-baselines.mjs \
  --from 039f577 --to 8cceb18 \
  --reason "P0 official-theme palette and component recipe (approved at initial review)" \
  --out docs/release/xui-2.0-p0-fixes/baseline-review-039f577-8cceb18

node docs/release/xui-2.0-p0-fixes/review-baselines.mjs \
  --from fdd9dc0 --to 8cceb18 \
  --reason "This-round fixes" \
  --out docs/release/xui-2.0-p0-fixes/baseline-review-fdd9dc0-8cceb18

node docs/release/xui-2.0-p0-fixes/review-baselines.mjs \
  --from d2f9f4c^ --to d2f9f4c \
  --reason "Historical intermediate refresh" \
  --out docs/release/xui-2.0-p0-fixes/baseline-review-d2f9f4c
```

Pass `--to worktree` to review uncommitted files. The reports include the resolved
SHAs, the exact command, per-project groups, and per-file changed pixels, ratio,
size before → after, bounding box, top diff colors, `wholesale`/`localized` scope,
and anomaly flag.

### Consumer fixtures

| Fixture | Build / serve | Route | Evidence |
| --- | --- | --- | --- |
| Vite + React + Tailwind | `pnpm --filter @xunserver/xui-fixture-vite-react build` then `… exec vite preview --port 45985` | `/` | [after-a29ab0b/after-a29ab0b__fixture-vite-react__1440x900__full.png](after-a29ab0b/after-a29ab0b__fixture-vite-react__1440x900__full.png) |
| No Tailwind | `pnpm --filter @xunserver/xui-fixture-no-tailwind build` then `… exec vite preview --port 44985` | `/` | [after-a29ab0b/after-a29ab0b__fixture-no-tailwind__1440x900__full.png](after-a29ab0b/after-a29ab0b__fixture-no-tailwind__1440x900__full.png) |
| Company theme | `pnpm --filter @xunserver/xui-fixture-company-theme build` then `… exec vite preview --port 45987` | `/?divider=1` for the divider probe; `/` for the theme scope | [after-a29ab0b/after-a29ab0b__fixture-company-theme__1440x900__full.png](after-a29ab0b/after-a29ab0b__fixture-company-theme__1440x900__full.png) |
| Next RSC | `pnpm --filter @xunserver/xui-fixture-next-rsc build` then `… exec next start --port 3100` | `/` | [after-a29ab0b/after-a29ab0b__fixture-next-rsc__1440x900__full.png](after-a29ab0b/after-a29ab0b__fixture-next-rsc__1440x900__full.png) |

The four fixture images were captured at `a29ab0b`; the only route change since is the
company `DividerProbe` moving behind `?divider=1` (same probe DOM, same computed colors;
the regression test loads that route explicitly).

## Directory layout

- `baseline-039f577/` — 14 core-page screenshots.
- `before-fdd9dc0/` — 26 workbench screenshots.
- `after-a29ab0b/` — 44 screenshots from the first fix round (historical).
- `after-8cceb18/` — 140 current screenshots: 14 core, 32 workbench, 4 full-page,
  78 state crops (6 overview + 72 per-density), 12 selected-scroll/grid.
- `baseline-039f577-fullpage/` — 2 homepage baseline screenshots re-captured with the
  same script, byte-identical to the `xui-2.0-p0-migration` homepage images.
- `baseline-review-*.md` / `.json` — per-file pixel-diff audits.
- Each image directory has `manifest.json` and `SHA256SUMS`.

## Paired before/after matrix

40 same-configuration pairs: 14 core (`039f577` → `8cceb18`) and 26 workbench
(`fdd9dc0` → `8cceb18`). Every pair uses Playwright 1.55 / Chromium 140, DPR 1, reduced-motion, and the
same viewport/theme/density/state.

| Scene | Before | After | Base | Config |
| --- | --- | --- | --- | --- |
| alert-dialog | [baseline-039f577/before-039f577__alert-dialog__trading-dark__default__1440x900__full.png](baseline-039f577/before-039f577__alert-dialog__trading-dark__default__1440x900__full.png) | [after-8cceb18/after-8cceb18__alert-dialog__trading-dark__default__1440x900__full.png](after-8cceb18/after-8cceb18__alert-dialog__trading-dark__default__1440x900__full.png) | 039f577 | Playwright 1.55 / Chromium 140, DPR 1, reduced-motion, 1440×900, default |
| alert-dialog | [baseline-039f577/before-039f577__alert-dialog__trading-dark__default__1440x900__open.png](baseline-039f577/before-039f577__alert-dialog__trading-dark__default__1440x900__open.png) | [after-8cceb18/after-8cceb18__alert-dialog__trading-dark__default__1440x900__open.png](after-8cceb18/after-8cceb18__alert-dialog__trading-dark__default__1440x900__open.png) | 039f577 | … open |
| alert-dialog | [baseline-039f577/before-039f577__alert-dialog__trading-light__default__1440x900__full.png](baseline-039f577/before-039f577__alert-dialog__trading-light__default__1440x900__full.png) | [after-8cceb18/after-8cceb18__alert-dialog__trading-light__default__1440x900__full.png](after-8cceb18/after-8cceb18__alert-dialog__trading-light__default__1440x900__full.png) | 039f577 | … light, default |
| alert-dialog | [baseline-039f577/before-039f577__alert-dialog__trading-light__default__1440x900__open.png](baseline-039f577/before-039f577__alert-dialog__trading-light__default__1440x900__open.png) | [after-8cceb18/after-8cceb18__alert-dialog__trading-light__default__1440x900__open.png](after-8cceb18/after-8cceb18__alert-dialog__trading-light__default__1440x900__open.png) | 039f577 | … light, open |
| button | [baseline-039f577/before-039f577__button__trading-dark__default__1440x900__full.png](baseline-039f577/before-039f577__button__trading-dark__default__1440x900__full.png) | [after-8cceb18/after-8cceb18__button__trading-dark__default__1440x900__full.png](after-8cceb18/after-8cceb18__button__trading-dark__default__1440x900__full.png) | 039f577 | dark, full |
| button | [baseline-039f577/before-039f577__button__trading-light__default__1440x900__full.png](baseline-039f577/before-039f577__button__trading-light__default__1440x900__full.png) | [after-8cceb18/after-8cceb18__button__trading-light__default__1440x900__full.png](after-8cceb18/after-8cceb18__button__trading-light__default__1440x900__full.png) | 039f577 | light, full |
| data-grid | [baseline-039f577/before-039f577__data-grid__trading-dark__default__1440x900__full.png](baseline-039f577/before-039f577__data-grid__trading-dark__default__1440x900__full.png) | [after-8cceb18/after-8cceb18__data-grid__trading-dark__default__1440x900__full.png](after-8cceb18/after-8cceb18__data-grid__trading-dark__default__1440x900__full.png) | 039f577 | dark, full |
| data-grid | [baseline-039f577/before-039f577__data-grid__trading-light__default__1440x900__full.png](baseline-039f577/before-039f577__data-grid__trading-light__default__1440x900__full.png) | [after-8cceb18/after-8cceb18__data-grid__trading-light__default__1440x900__full.png](after-8cceb18/after-8cceb18__data-grid__trading-light__default__1440x900__full.png) | 039f577 | light, full |
| dialog | [baseline-039f577/before-039f577__dialog__trading-dark__default__1440x900__full.png](baseline-039f577/before-039f577__dialog__trading-dark__default__1440x900__full.png) | [after-8cceb18/after-8cceb18__dialog__trading-dark__default__1440x900__full.png](after-8cceb18/after-8cceb18__dialog__trading-dark__default__1440x900__full.png) | 039f577 | dark, full |
| dialog | [baseline-039f577/before-039f577__dialog__trading-light__default__1440x900__full.png](baseline-039f577/before-039f577__dialog__trading-light__default__1440x900__full.png) | [after-8cceb18/after-8cceb18__dialog__trading-light__default__1440x900__full.png](after-8cceb18/after-8cceb18__dialog__trading-light__default__1440x900__full.png) | 039f577 | light, full |
| input | [baseline-039f577/before-039f577__input__trading-dark__default__1440x900__full.png](baseline-039f577/before-039f577__input__trading-dark__default__1440x900__full.png) | [after-8cceb18/after-8cceb18__input__trading-dark__default__1440x900__full.png](after-8cceb18/after-8cceb18__input__trading-dark__default__1440x900__full.png) | 039f577 | dark, full |
| input | [baseline-039f577/before-039f577__input__trading-light__default__1440x900__full.png](baseline-039f577/before-039f577__input__trading-light__default__1440x900__full.png) | [after-8cceb18/after-8cceb18__input__trading-light__default__1440x900__full.png](after-8cceb18/after-8cceb18__input__trading-light__default__1440x900__full.png) | 039f577 | light, full |
| select | [baseline-039f577/before-039f577__select__trading-dark__default__1440x900__full.png](baseline-039f577/before-039f577__select__trading-dark__default__1440x900__full.png) | [after-8cceb18/after-8cceb18__select__trading-dark__default__1440x900__full.png](after-8cceb18/after-8cceb18__select__trading-dark__default__1440x900__full.png) | 039f577 | dark, full |
| select | [baseline-039f577/before-039f577__select__trading-light__default__1440x900__full.png](baseline-039f577/before-039f577__select__trading-light__default__1440x900__full.png) | [after-8cceb18/after-8cceb18__select__trading-light__default__1440x900__full.png](after-8cceb18/after-8cceb18__select__trading-light__default__1440x900__full.png) | 039f577 | light, full |
| design-system-dialog-open | [before-fdd9dc0/before-fdd9dc0__design-system-dialog-open__trading-dark__default__320x844__open.png](before-fdd9dc0/before-fdd9dc0__design-system-dialog-open__trading-dark__default__320x844__open.png) | [after-8cceb18/after-8cceb18__design-system-dialog-open__trading-dark__default__320x844__open.png](after-8cceb18/after-8cceb18__design-system-dialog-open__trading-dark__default__320x844__open.png) | trading-dark default 320x844 open |
| design-system-dialog-open | [before-fdd9dc0/before-fdd9dc0__design-system-dialog-open__trading-dark__default__390x844__open.png](before-fdd9dc0/before-fdd9dc0__design-system-dialog-open__trading-dark__default__390x844__open.png) | [after-8cceb18/after-8cceb18__design-system-dialog-open__trading-dark__default__390x844__open.png](after-8cceb18/after-8cceb18__design-system-dialog-open__trading-dark__default__390x844__open.png) | trading-dark default 390x844 open |
| design-system-dialog-open | [before-fdd9dc0/before-fdd9dc0__design-system-dialog-open__trading-light__default__320x844__open.png](before-fdd9dc0/before-fdd9dc0__design-system-dialog-open__trading-light__default__320x844__open.png) | [after-8cceb18/after-8cceb18__design-system-dialog-open__trading-light__default__320x844__open.png](after-8cceb18/after-8cceb18__design-system-dialog-open__trading-light__default__320x844__open.png) | trading-light default 320x844 open |
| design-system-dialog-open | [before-fdd9dc0/before-fdd9dc0__design-system-dialog-open__trading-light__default__390x844__open.png](before-fdd9dc0/before-fdd9dc0__design-system-dialog-open__trading-light__default__390x844__open.png) | [after-8cceb18/after-8cceb18__design-system-dialog-open__trading-light__default__390x844__open.png](after-8cceb18/after-8cceb18__design-system-dialog-open__trading-light__default__390x844__open.png) | trading-light default 390x844 open |
| design-system-select-open | [before-fdd9dc0/before-fdd9dc0__design-system-select-open__trading-dark__default__320x844__open.png](before-fdd9dc0/before-fdd9dc0__design-system-select-open__trading-dark__default__320x844__open.png) | [after-8cceb18/after-8cceb18__design-system-select-open__trading-dark__default__320x844__open.png](after-8cceb18/after-8cceb18__design-system-select-open__trading-dark__default__320x844__open.png) | trading-dark default 320x844 open |
| design-system-select-open | [before-fdd9dc0/before-fdd9dc0__design-system-select-open__trading-dark__default__390x844__open.png](before-fdd9dc0/before-fdd9dc0__design-system-select-open__trading-dark__default__390x844__open.png) | [after-8cceb18/after-8cceb18__design-system-select-open__trading-dark__default__390x844__open.png](after-8cceb18/after-8cceb18__design-system-select-open__trading-dark__default__390x844__open.png) | trading-dark default 390x844 open |
| design-system-select-open | [before-fdd9dc0/before-fdd9dc0__design-system-select-open__trading-light__default__320x844__open.png](before-fdd9dc0/before-fdd9dc0__design-system-select-open__trading-light__default__320x844__open.png) | [after-8cceb18/after-8cceb18__design-system-select-open__trading-light__default__320x844__open.png](after-8cceb18/after-8cceb18__design-system-select-open__trading-light__default__320x844__open.png) | trading-light default 320x844 open |
| design-system-select-open | [before-fdd9dc0/before-fdd9dc0__design-system-select-open__trading-light__default__390x844__open.png](before-fdd9dc0/before-fdd9dc0__design-system-select-open__trading-light__default__390x844__open.png) | [after-8cceb18/after-8cceb18__design-system-select-open__trading-light__default__390x844__open.png](after-8cceb18/after-8cceb18__design-system-select-open__trading-light__default__390x844__open.png) | trading-light default 390x844 open |
| workbench-en | [before-fdd9dc0/before-fdd9dc0__workbench-en__trading-dark__comfortable__1440x900__full.png](before-fdd9dc0/before-fdd9dc0__workbench-en__trading-dark__comfortable__1440x900__full.png) | [after-8cceb18/after-8cceb18__workbench-en__trading-dark__comfortable__1440x900__full.png](after-8cceb18/after-8cceb18__workbench-en__trading-dark__comfortable__1440x900__full.png) | trading-dark comfortable 1440x900 full |
| workbench-en | [before-fdd9dc0/before-fdd9dc0__workbench-en__trading-dark__compact__1440x900__full.png](before-fdd9dc0/before-fdd9dc0__workbench-en__trading-dark__compact__1440x900__full.png) | [after-8cceb18/after-8cceb18__workbench-en__trading-dark__compact__1440x900__full.png](after-8cceb18/after-8cceb18__workbench-en__trading-dark__compact__1440x900__full.png) | trading-dark compact 1440x900 full |
| workbench-en | [before-fdd9dc0/before-fdd9dc0__workbench-en__trading-dark__default__1440x900__full.png](before-fdd9dc0/before-fdd9dc0__workbench-en__trading-dark__default__1440x900__full.png) | [after-8cceb18/after-8cceb18__workbench-en__trading-dark__default__1440x900__full.png](after-8cceb18/after-8cceb18__workbench-en__trading-dark__default__1440x900__full.png) | trading-dark default 1440x900 full |
| workbench-en | [before-fdd9dc0/before-fdd9dc0__workbench-en__trading-light__comfortable__1440x900__full.png](before-fdd9dc0/before-fdd9dc0__workbench-en__trading-light__comfortable__1440x900__full.png) | [after-8cceb18/after-8cceb18__workbench-en__trading-light__comfortable__1440x900__full.png](after-8cceb18/after-8cceb18__workbench-en__trading-light__comfortable__1440x900__full.png) | trading-light comfortable 1440x900 full |
| workbench-en | [before-fdd9dc0/before-fdd9dc0__workbench-en__trading-light__compact__1440x900__full.png](before-fdd9dc0/before-fdd9dc0__workbench-en__trading-light__compact__1440x900__full.png) | [after-8cceb18/after-8cceb18__workbench-en__trading-light__compact__1440x900__full.png](after-8cceb18/after-8cceb18__workbench-en__trading-light__compact__1440x900__full.png) | trading-light compact 1440x900 full |
| workbench-en | [before-fdd9dc0/before-fdd9dc0__workbench-en__trading-light__default__1440x900__full.png](before-fdd9dc0/before-fdd9dc0__workbench-en__trading-light__default__1440x900__full.png) | [after-8cceb18/after-8cceb18__workbench-en__trading-light__default__1440x900__full.png](after-8cceb18/after-8cceb18__workbench-en__trading-light__default__1440x900__full.png) | trading-light default 1440x900 full |
| workbench-filter-empty | [before-fdd9dc0/before-fdd9dc0__workbench-filter-empty__trading-dark__default__1440x900__filtered.png](before-fdd9dc0/before-fdd9dc0__workbench-filter-empty__trading-dark__default__1440x900__filtered.png) | [after-8cceb18/after-8cceb18__workbench-filter-empty__trading-dark__default__1440x900__filtered.png](after-8cceb18/after-8cceb18__workbench-filter-empty__trading-dark__default__1440x900__filtered.png) | trading-dark default 1440x900 filtered |
| workbench-filter-empty | [before-fdd9dc0/before-fdd9dc0__workbench-filter-empty__trading-light__default__1440x900__filtered.png](before-fdd9dc0/before-fdd9dc0__workbench-filter-empty__trading-light__default__1440x900__filtered.png) | [after-8cceb18/after-8cceb18__workbench-filter-empty__trading-light__default__1440x900__filtered.png](after-8cceb18/after-8cceb18__workbench-filter-empty__trading-light__default__1440x900__filtered.png) | trading-light default 1440x900 filtered |
| workbench-selected | [before-fdd9dc0/before-fdd9dc0__workbench-selected__trading-dark__default__1440x900__selected.png](before-fdd9dc0/before-fdd9dc0__workbench-selected__trading-dark__default__1440x900__selected.png) | [after-8cceb18/after-8cceb18__workbench-selected__trading-dark__default__1440x900__selected.png](after-8cceb18/after-8cceb18__workbench-selected__trading-dark__default__1440x900__selected.png) | trading-dark default 1440x900 selected |
| workbench-selected | [before-fdd9dc0/before-fdd9dc0__workbench-selected__trading-light__default__1440x900__selected.png](before-fdd9dc0/before-fdd9dc0__workbench-selected__trading-light__default__1440x900__selected.png) | [after-8cceb18/after-8cceb18__workbench-selected__trading-light__default__1440x900__selected.png](after-8cceb18/after-8cceb18__workbench-selected__trading-light__default__1440x900__selected.png) | trading-light default 1440x900 selected |
| workbench | [before-fdd9dc0/before-fdd9dc0__workbench__trading-dark__comfortable__1440x900__full.png](before-fdd9dc0/before-fdd9dc0__workbench__trading-dark__comfortable__1440x900__full.png) | [after-8cceb18/after-8cceb18__workbench__trading-dark__comfortable__1440x900__full.png](after-8cceb18/after-8cceb18__workbench__trading-dark__comfortable__1440x900__full.png) | trading-dark comfortable 1440x900 full |
| workbench | [before-fdd9dc0/before-fdd9dc0__workbench__trading-dark__compact__1440x900__full.png](before-fdd9dc0/before-fdd9dc0__workbench__trading-dark__compact__1440x900__full.png) | [after-8cceb18/after-8cceb18__workbench__trading-dark__compact__1440x900__full.png](after-8cceb18/after-8cceb18__workbench__trading-dark__compact__1440x900__full.png) | trading-dark compact 1440x900 full |
| workbench | [before-fdd9dc0/before-fdd9dc0__workbench__trading-dark__default__1280x800__full.png](before-fdd9dc0/before-fdd9dc0__workbench__trading-dark__default__1280x800__full.png) | [after-8cceb18/after-8cceb18__workbench__trading-dark__default__1280x800__full.png](after-8cceb18/after-8cceb18__workbench__trading-dark__default__1280x800__full.png) | trading-dark default 1280x800 full |
| workbench | [before-fdd9dc0/before-fdd9dc0__workbench__trading-dark__default__1440x900__full.png](before-fdd9dc0/before-fdd9dc0__workbench__trading-dark__default__1440x900__full.png) | [after-8cceb18/after-8cceb18__workbench__trading-dark__default__1440x900__full.png](after-8cceb18/after-8cceb18__workbench__trading-dark__default__1440x900__full.png) | trading-dark default 1440x900 full |
| workbench | [before-fdd9dc0/before-fdd9dc0__workbench__trading-light__comfortable__1440x900__full.png](before-fdd9dc0/before-fdd9dc0__workbench__trading-light__comfortable__1440x900__full.png) | [after-8cceb18/after-8cceb18__workbench__trading-light__comfortable__1440x900__full.png](after-8cceb18/after-8cceb18__workbench__trading-light__comfortable__1440x900__full.png) | trading-light comfortable 1440x900 full |
| workbench | [before-fdd9dc0/before-fdd9dc0__workbench__trading-light__compact__1440x900__full.png](before-fdd9dc0/before-fdd9dc0__workbench__trading-light__compact__1440x900__full.png) | [after-8cceb18/after-8cceb18__workbench__trading-light__compact__1440x900__full.png](after-8cceb18/after-8cceb18__workbench__trading-light__compact__1440x900__full.png) | trading-light compact 1440x900 full |
| workbench | [before-fdd9dc0/before-fdd9dc0__workbench__trading-light__default__1280x800__full.png](before-fdd9dc0/before-fdd9dc0__workbench__trading-light__default__1280x800__full.png) | [after-8cceb18/after-8cceb18__workbench__trading-light__default__1280x800__full.png](after-8cceb18/after-8cceb18__workbench__trading-light__default__1280x800__full.png) | trading-light default 1280x800 full |
| workbench | [before-fdd9dc0/before-fdd9dc0__workbench__trading-light__default__1440x900__full.png](before-fdd9dc0/before-fdd9dc0__workbench__trading-light__default__1440x900__full.png) | [after-8cceb18/after-8cceb18__workbench__trading-light__default__1440x900__full.png](after-8cceb18/after-8cceb18__workbench__trading-light__default__1440x900__full.png) | trading-light default 1440x900 full |

Additional `8cceb18`-only scenes (no pre-fix capture exists for these exact scenes):

| Scene | Files | State |
| --- | --- | --- |
| English workbench 1280×800 | `after-8cceb18/…workbench-en__{theme}__default__1280x800__full.png` (2) | both themes |
| English filtered empty | `after-8cceb18/…workbench-filter-empty-en__{theme}__default__1440x900__filtered.png` (2) | `ZZZZ_DOES_NOT_EXIST` |
| English selected | `after-8cceb18/…workbench-selected-en__{theme}__default__1440x900__selected.png` (2) | one row, focus outside |
| Selected + horizontal scroll | `after-8cceb18/…workbench-selected-scroll__{theme}__default__{320,390}x844__{start,end}.png` (8) and `…workbench-selected-grid…__end.png` (4) | two rows, focus outside, `scrollLeft` 0 → 200 |
| Design-system full page | `after-8cceb18/…design-system-fullpage__{theme}__default__1440x900__full.png` (2) | after-only; route absent at `039f577` |

Full-page home pairs (the pre-migration showcase route did not exist, so the same-route
home page is the full-page comparison):

| Theme | Before (`039f577`, re-captured) | After (`8cceb18`) |
| --- | --- | --- |
| trading-dark | [`before-039f577-fullpage__home-fullpage__trading-dark__default__1440x900__full.png`](baseline-039f577-fullpage/before-039f577-fullpage__home-fullpage__trading-dark__default__1440x900__full.png) | [`after-8cceb18__home-fullpage__trading-dark__default__1440x900__full.png`](after-8cceb18/after-8cceb18__home-fullpage__trading-dark__default__1440x900__full.png) |
| trading-light | [`before-039f577-fullpage__home-fullpage__trading-light__default__1440x900__full.png`](baseline-039f577-fullpage/before-039f577-fullpage__home-fullpage__trading-light__default__1440x900__full.png) | [`after-8cceb18__home-fullpage__trading-light__default__1440x900__full.png`](after-8cceb18/after-8cceb18__home-fullpage__trading-light__default__1440x900__full.png) |

The re-captured baseline is byte-identical to the migration image
([`post-73-039f577__zh-home__trading-dark…`](../xui-2.0-p0-migration/post-73-039f577__zh-home__trading-dark__default__1440x900__full.png),
[`…trading-light…`](../xui-2.0-p0-migration/post-73-039f577__zh-home__trading-light__default__1440x900__full.png)).

## Issue-by-issue results

### #85 — light AlertDialog confirm contrast

- `packages/xui/src/styles.css`: `.x-alert-dialog-action:hover` / `:active` darken with
  `--x-ink-800` instead of mixing with the page background.
- Rendered contrast (white text / painted fill), both themes:

| State | Dark | Light |
| --- | --- | --- |
| default | 4.70:1 | 4.70:1 |
| hover | 5.31:1 | 5.31:1 |
| pressed | 5.87:1 | 5.87:1 |

- Test: `tests/browser/docs-showcase.spec.ts` — AlertDialog confirm action
  default/hover/pressed, both themes.
- Evidence: `alert-dialog__*__open.png` in the baseline/after directories.

### #86 — old company theme divider fallback

- `packages/xui/src/theme/tokens.css`: non-official `[data-x-theme]` scopes get
  `--x-divider: var(--x-border)` at zero specificity. An explicit custom `--x-divider`
  wins at normal specificity; nested custom themes no longer inherit official dividers.
- Computed company colors: Dialog footer, menu separator, Table cell, DataGrid header,
  and portal Dialog footer all `rgb(15, 118, 110)`. Explicit divider override is
  `rgb(255, 0, 255)`. Official themes keep `#292a2e` / `#dfe1e5`.
- Tests: `tests/browser/design-system-regressions.spec.ts` (`/?divider=1`),
  `docs-showcase.spec.ts` (official dividers).
- The company fixture now renders `DividerProbe` only at `/?divider=1`, so the probe's
  extra page height no longer shifts the 33 company visual baselines. The probe DOM and
  assertions are unchanged.
- Snapshot effect: `visual-theme` company menu/table dividers changed from the official
  `rgb(41, 42, 46)` to the company `rgb(15, 118, 110)` — 4 files, listed in the
  this-round pixel report.

### #87 — old/new token table

- `docs/design/TOKENS.md` now lists every public semantic token with dark/light old → new
  values, unchanged/new markers, reasons, contrast, public/optional/internal
  classification, and the custom-theme fallback.
- The seven shared public tokens the re-review listed are now in the migration table with
  old and current values and `unchanged` markers: `--x-font-sans`, `--x-font-mono`,
  `--x-font-variant-numeric`, and `--x-control-height-{xs,sm,md,lg}` (density-scoped:
  compact/default/comfortable).
- Both shadows list the complete old and new declaration, with the unchanged
  offset/blur/spread called out explicitly:
  `0 8px 24px rgb(0 0 0 / 0.45)` → `0 8px 24px rgb(0 0 0 / 0.5)` (dark floating),
  `0 8px 24px rgb(15 23 32 / 0.12)` → `0 8px 24px rgb(10 12 16 / 0.1)` (light floating),
  `0 24px 64px rgb(0 0 0 / 0.6)` → `0 24px 64px rgb(0 0 0 / 0.65)` (dark modal),
  `0 24px 64px rgb(15 23 32 / 0.2)` → `0 24px 64px rgb(10 12 16 / 0.18)` (light modal).
- Machine check: `tests/contracts/frozen-tokens.json`, `pnpm contracts:check`.
- Docs test: `tests/architecture/design-system-docs.test.ts`.

### #88 — full component migration matrix

- `docs/design/MIGRATION.md`: all 49 manifest entries with phase, P0 sample
  revalidation, source entry, spec/states, and test entry; plus the sample size × density
  matrix, combination states, non-visual exceptions, and P1–P6 boundaries/dependencies.
- P6 is one integrated build covering all families; the PR body now carries the same
  matrix link and sequence so the hand-off is not split between code and PR prose.
- Docs test: `tests/architecture/design-system-docs.test.ts` verifies 49 rows and P1–P6.

### #89 — comparable visual matrix and baseline review

- 40 same-configuration pairs (14 core + 26 workbench) plus 20 additional current scenes,
  2 full-page home pairs, 78 state crops, and 4 consumer fixture images. The number is
  **40 pairs**, not the 34 the earlier note claimed; the earlier note counted only the
  workbench half. Both READMEs now use the same counts.
- `#workbench` `full` images are element crops (960×565). The full-page home pairs above
  cover the whole document; the showcase full-page image is after-only because
  `/design-system/` did not exist at `039f577`.
- Hover/focus-visible/disabled/invalid/loading evidence is captured per theme × density,
  and every dynamic state is **really triggered and asserted before the screenshot**.
  `manifest.json` stores the passed checks in each image's `checks` array.

| Evidence group | Real trigger / pre-capture assertion | Matching Playwright assertion |
| --- | --- | --- |
| `state__controls-overview__{theme}__{density}__1440x900__default-disabled-loading-invalid-readonly-long.png` | Static frame only: default, disabled, loading, invalid, readonly and long-text controls are present. The label deliberately does **not** claim hover, focus-visible or pressed. | `covers both themes and all three densities with applicable control states` |
| `state__button-primary__{theme}__{density}…__default.png` | Static default; records the painted background. | same test — default contrast |
| `state__button-primary__{theme}__{density}…__hover.png` | `hover()` then `matches(:hover) === true` **and** computed background changed from default. | same test — hover contrast |
| `state__button-primary__{theme}__{density}…__pressed.png` | Mouse down then `matches(:active) === true`. | same test — pressed contrast |
| `state__button-primary__{theme}__{density}…__focus-visible.png` | Keyboard `Tab` until `document.activeElement` is the button, then `matches(':focus-visible') === true` and a non-none outline; crop includes the 2px outline. | same test — `focus-visible` outline |
| `state__button-primary__{theme}__{density}…__disabled.png` | `disabled === true`, `opacity === 0.7`, `cursor === not-allowed`. | same test — disabled state |
| `state__button-primary__{theme}__{density}…__loading.png` | `aria-busy="true"` and `data-loading` present. | same test — loading state |
| `state__input-long__{theme}__{density}…__focus-visible.png` | Keyboard `Tab`, activeElement match, `:focus-visible`, outline present; crop includes the ring. | same test — input focus |
| `state__input-invalid__{theme}__{density}…__invalid.png` | `aria-invalid="true"` and border color differs from the valid long input. | same test — invalid state |
| `state__input-disabled__{theme}__{density}…__disabled.png` | `disabled === true`, `cursor === not-allowed`. | same test — disabled input |
| `state__input-readonly__{theme}__{density}…__readonly.png` | `readOnly === true`. | same test — readonly input |
| `state__checkbox__{theme}__{density}…__disabled.png` | `disabled === true`. | same test — disabled checkbox |
| `state__select-long-option__{theme}__{density}…__open.png` | Click the trigger, listbox visible with options. | `opens Dialog and Select at 320/390px…` and `English narrow route handles long labels and closed/open Select states` |

  The earlier `controls-states__…__all` naming and the default-only `state__*…__focus`
  crops are gone; the overview filename now states exactly what is visible, and every
  density has the twelve triggered state crops.

  Playwright assertions live in
  [`tests/browser/docs-showcase.spec.ts`](https://github.com/xunserver/xui/blob/8cceb182b5fedd5005b337a0df4b02601325efb6/tests/browser/docs-showcase.spec.ts#L366):
  `covers both themes and all three densities with applicable control states` for the
  Button/Input/Checkbox states, `opens Dialog and Select at 320/390px…` (L253) and
  `English narrow route handles long labels and closed/open Select states` (L318) for
  the Select open state.
- **Three snapshot counts, three explicit ranges** (do not conflate):

| Range | Files | Projects | Report |
| --- | --- | --- | --- |
| `039f577..9eb454b` (fixed head before this round) | **277** | company 34, next-rsc 29, no-tailwind 28, visual-theme 153, vite-react 33 | `baseline-review-039f577-9eb454b.md` |
| `fdd9dc0..9eb454b` (fixed head, this-round diff) | **38** | company 34, visual-theme 4 | `baseline-review-fdd9dc0-9eb454b.md` |
| `d2f9f4c^..d2f9f4c` (historical intermediate refresh) | **33** | company 33 | `baseline-review-d2f9f4c.md` |
| `039f577..8cceb18` (final full diff) | **248** | company 5, next-rsc 29, no-tailwind 28, visual-theme 153, vite-react 33 | `baseline-review-039f577-8cceb18.md` |
| `fdd9dc0..8cceb18` (final this-round diff) | **6** | company 2, visual-theme 4 | `baseline-review-fdd9dc0-8cceb18.md` |

  Why the counts differ: the 277/38 are the reviewer's measurements at `9eb454b`,
  where the unconditional company `DividerProbe` had churned 33 company baselines
  (including three 1px element-height changes: Badge 24→23, EmptyState 145→144,
  Kbd 21→20). Gating the probe at `8cceb18` restores 28 of those 33 **byte-identical to
  `039f577`**, leaving 5 company files that differ for P0-recipe/antialias reasons, so
  the final full diff drops to 248 and the final this-round diff to 6. The 33-file
  `d2f9f4c` refresh is kept as a separate historical report and is not added to either
  final number.
- **This-round 6 files, all reviewed** (0 size changes, 0 anomalies):
  - `visual-theme/table--company--{compact,default,comfortable}--default.png`: 3840 px
    each, full-width bbox, only `rgba(15, 118, 110)` diff color — the company divider
    fallback.
  - `visual-theme/dropdown-menu--company--comfortable--open.png`: 160 px, 1px line,
    same `rgba(15, 118, 110)`.
  - `company-theme/calendar--company--compact--default.png`: 170 px in the bottom row,
    white/teal antialias edge only; visually identical.
  - `company-theme/collapsible--company--compact--closed.png`: 6 px on the top-left
    8×1 edge; visually identical.
- **Anomalies reviewed:** the full 248-file report marks 2 size changes and 27 localized
  visual-theme changes. The size changes are `vite-react/dialog--open.png`
  (512×176→194, +18px P0 dialog body/spacing) and `vite-react/select--open.png`
  (128×93→94, 1px P0 border/rounding); both were opened and checked for clipping. The
  localized visual-theme changes are the light-theme palette/recipe migration
  (accordion/card/panel borders, calendar/date-picker/table/locale background,
  toolbar/tabs fills, toast success 700→800); the reports list each bbox and diff color.
- The historical `d2f9f4c` report marks 9 localized anomalies, including Badge 6338 px,
  Spinner 166 px confined to the top-left 20×20 ring, and Skeleton/Progress/Resizable
  changes. These are the transient layout/subpixel shifts from the unconditional probe,
  not semantic component changes; 28 of the 33 files are byte-identical to `039f577`
  again at `8cceb18`, and the remaining 5 are the P0-recipe/antialias set above.
- **Actual recapture (this round):** the previous 92-image set was re-shot to **140**
  images with the updated script. The 6 overview crops now use the label
  `default-disabled-loading-invalid-readonly-long`; the 30 default-only dynamic crops
  were replaced by **72 per-density crops** captured only after the real trigger
  assertions passed. The `039f577` homepage baseline was re-captured from a temporary
  worktree with `--mode fullpage --fullpage home` and is byte-identical
  (`d9dfecc4…` dark, `372a5260…` light) to the migration homepage images. Non-state
  images were re-shot with the same config; the 40 pair filenames are unchanged and
  `manifest.json` / `SHA256SUMS` were regenerated.
- **Validation versions:** screenshots and test runs are from `8cceb18` (rendering,
  tests, baselines). The evidence commit only adds images/reports/README; it does not
  change rendering. The `a29ab0b` images remain as the first-round historical set and are
  not presented as the current rendering.

### #90 — executable hot states, exact density, narrow open states

- Workbench controls: compact `28px`, default `32px`, comfortable `36px` (measured Input
  and Select boxes; `--x-control-height-md` `1.75rem` / `2rem` / `2.25rem`).
- Header density cycles `default → comfortable → compact → default`; the workbench follows
  every step.
- Hot-state contrast is measured from painted colors (canvas normalization for
  `oklab()`/`color(srgb …)`), including hover and pressed.
- The state matrix now asserts Button disabled (`opacity 0.7`, `cursor: not-allowed`) and
  loading (`aria-busy`, `data-loading`, same height), Input disabled/readonly/invalid
  (distinct background/border, `cursor: not-allowed`), long Chinese/English values, and
  disabled Checkbox/Switch, in both themes × all three densities.
- 320/390 Dialog and Select open states: in-bounds, no page-level horizontal overflow,
  long Chinese (`非常长的交易场所名称…`) and English (`A very long venue name…`) options
  fully visible, Escape closes, focus returns. The narrow Select assertions run in both
  languages and both themes.
- `packages/xui/src/styles.css` clips the Select popup to
  `min(24rem, var(--x-floating-available-width, …))`, hides horizontal overflow, and
  wraps long option labels.
- Axe scans closed, Dialog-open, and Select-open states in both themes (`aria-hidden`
  isolation is covered by an explicit focus-containment assertion).
- Tests: `tests/browser/docs-showcase.spec.ts` (12 tests),
  `tests/browser/design-system-regressions.spec.ts`.
- Evidence: `after-8cceb18/…state__controls-overview…` (6 static overview crops) and
  the 72 per-density `…state__*…` crops. Each dynamic crop was captured only after the
  trigger assertion above passed; the passed checks are stored in the manifest.

### #91 — workbench follows all three global densities

- Removed the local `data-x-density` override and the two-state button. The workbench
  inherits the document/header density; the density samples section still demonstrates
  all three.
- Evidence: `after-8cceb18/…workbench__*__{compact,default,comfortable}__1440x900__full.png`
  and `…workbench-en__*…` for both themes.

### #92 — workbench filters drive the real DataGrid

- Text filter + venue Select + Long/Short/Today filters update `rows`; reset clears all.
- Measured: 24 rows → 0 for `ZZZZ_DOES_NOT_EXIST` (visible empty state + `No rows`),
  `AAPL` 3 rows, `NASDAQ` 8 rows, reset 24; English route shows `0 of 24 positions`.
- Tests: `docs-showcase.spec.ts` filtering test; evidence
  `after-8cceb18/…workbench-filter-empty…`.

### #93 — selected row marker survives horizontal scroll

- The selected row has a **sticky 3px `--x-foreground` leading marker** rendered in a
  separate `data-selected-row-id` track over the virtualized body, plus the
  `--x-border-strong` inset outline. The marker no longer scrolls out with the row
  content: at `scrollLeft = 200` it stays at the scrollport's left edge in both themes
  and at 320/390px.
- Marker contrast against the selected cell fill: 16.13:1 dark / 12.08:1 light
  (≥3:1 required); the status bar reports `已选 N 行 / N selected`.
- Tests assert `position: sticky`, the 3px width, the painted contrast, the bounding box
  inside the scrollport after scroll, and a hit-test that the marker is the topmost
  element at its own center after scroll (not just `aria-selected`).
- Evidence: `after-8cceb18/…workbench-selected-scroll__{theme}__default__{320,390}x844__{start,end}.png`
  and `…workbench-selected-grid…__end.png`; the start/end pair shows the 3px bar at
  the left edge before and after the 200px scroll.
- Engine/API unchanged; multi-select and focus-outside behavior preserved.

## Snapshot review policy

- A changed image is approved only when its pixel report matches the stated cause:
  P0 palette/recipe for official themes, company divider fallback for company surfaces,
  or a documented antialias edge. Reports are generated, not hand-waved.
- `wholesale` means ≥90% of pixels changed (expected for a palette migration).
  `anomaly` means a size change or a ≥5000px localized change inside an otherwise
  unchanged surface; every anomaly is listed above and in the per-file reports.
- The final this-round report has 0 size changes and 0 anomalies.

## Commands and results

| Command | Result |
| --- | --- |
| `pnpm verify` | PASS (build, typecheck, 870 tests, consumer, pack, contracts, timezone) |
| `pnpm test:browser` | PASS (526 passed, 843 skipped) |
| `pnpm test:visual` | PASS (18 passed, 12 skipped after 33 reviewed baseline updates) |
| `pnpm docs:check` | PASS |
| `pnpm test:docs` | PASS (137 tests) |
| `pnpm docs:visual:evidence` | PASS (19 tests) |
| `pnpm site:check` | PASS (13 tests, `X_SITE_PORT=43192`) |
| `pnpm terminal:build && pnpm terminal:test` | PASS (16 tests) |
| `pnpm bench:data-grid:check` | PASS |
| `pnpm contracts:check` | PASS |

Local browser runs use `X_PW_PORT_OFFSET=6000`; site checks use `X_SITE_PORT=43192`.
The docs preview used a free port (`43197`) because another worktree holds `4190`.

## Reproduce notes

- The visual baseline set was refreshed after the company fixture gate; the relevant
  changes are the 6-file this-round diff above, not a mechanical `--update-snapshots`.
- The 33-image `d2f9f4c` refresh is historical; it is reported separately and reverted
  (28/33 byte-identical to `039f577`) so it does not inflate the final counts.
- No API changes, no npm publish, and no downstream phase work are part of these fixes.
