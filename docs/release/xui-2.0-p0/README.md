# XUI 2.0 P0 — design system evidence

This directory separates three states:

| State | SHA | Directory | What it shows |
| --- | --- | --- | --- |
| Old baseline | `7cd0362` | `docs/release/xui-2.0-p0-baseline/` | 28 live-site screenshots before PR #73 and before XUI 2.0 |
| Post-migration baseline | `039f577` | `docs/release/xui-2.0-p0-migration/` | The single-package / `x-` prefix migration, before visual changes |
| P0 implementation | this branch | `docs/release/xui-2.0-p0/after/` | XUI 2.0 graphite + indigo theme, component recipes, and the bilingual showcase |

The old baseline is **not** the implementation "before" for layout changes; it is the published state at `7cd0362`. The post-migration baseline proves the PR #73 rename did not change the visual contract. The implementation screenshots are the actual browser result of this branch.

## What changed

- Official themes move from blue-gray to neutral graphite with the XUI indigo signal (`#5E6AD2`), theme-specific focus rings, and a new additive `--x-divider`.
- Button/IconButton, Input/Field, Select, Checkbox/Switch, Tabs, Dialog, and the DataGrid compatibility surface use the P0 recipes.
- The docs app gains `/design-system/` and `/en/design-system/`, with foundations, controls, overlay/feedback, and an XUI data workbench (toolbar + filter rail + real DataGrid + inspector).
- No public props, exports, density heights, sizes, or behavior defaults changed.

## Evidence map

### Before / after pairs

| Scene | Before (`7cd0362`) | After |
| --- | --- | --- |
| zh home, dark, 1440×900 | `xui-2.0-p0-baseline/...zh-home__trading-dark...` | `after/...zh-home__trading-dark...` |
| zh home, light, 1440×900 | `xui-2.0-p0-baseline/...zh-home__trading-light...` | `after/...zh-home__trading-light...` |
| zh components index, dark | `xui-2.0-p0-baseline/...zh-components__trading-dark...` | `after/...zh-components__trading-dark...` |
| Button, compact, dark | `xui-2.0-p0-baseline/...zh-button__trading-dark__compact...` | `after/...zh-button__trading-dark__compact...` |
| Input, dark | `xui-2.0-p0-baseline/...zh-input__trading-dark...` | `after/...zh-input__trading-dark...` |
| Dialog, closed/open, dark | `xui-2.0-p0-baseline/...zh-dialog...` | `after/...zh-dialog...` and `after/...dialog-open` |
| DataGrid, compact, dark | `xui-2.0-p0-baseline/...zh-data-grid__trading-dark__compact...` | `after/...zh-data-grid__trading-dark__compact...` |
| zh home, 390/320 | `xui-2.0-p0-baseline/...390x844mobile/320x844mobile...` | `after/...390x844mobile/320x844mobile...` |
| Design System showcase | no previous route | `after/...zh-design-system...` (dark/light, three densities, en, 390/320) |

### New showcase captures

- zh dark/default, light/default, dark/compact, dark/comfortable, 1440×900.
- en dark/default, 1440×900.
- zh light 390×844, zh dark 320×844.
- Dialog open, 1440×900 dark/default; Select open and Dropdown Menu open on the component pages.

`after/manifest.json` and `after/SHA256SUMS` record all 19 implementation images.

## Measured tokens

The final semantic values and full contrast matrix are in
`docs/design/TOKENS.md` and `docs/adr/DS-005-xui-2-visual-language.md`.

Key values:

| Token | Dark | Light |
| --- | --- | --- |
| background | `#08090A` | `#F7F8FA` |
| surface | `#141516` | `#FFFFFF` |
| surface-raised | `#1C1D1F` | `#FFFFFF` |
| surface-sunken | `#101112` | `#EDEEF1` |
| border | `#6A6E76` | `#858992` |
| divider (new) | `#292A2E` | `#DFE1E5` |
| primary | `#5E6AD2` | `#5E6AD2` |
| focus-ring | `#8994F5` | `#505CC4` |
| success | `#4ADE80` | `#166534` |
| warning | `#FBBF24` | `#854D0E` |

Minimum measured ratios: dark border 3.07:1, light border 3.02:1, dark focus 5.70:1, light focus 4.93:1, white on primary 4.70:1. All text roles are ≥4.5:1 on all five surfaces.

## Commands and results

Fill these from the final run:

```text
pnpm verify                  -> PASS (build, typecheck, 869 tests, consumer, pack, contracts, timezone)
pnpm test:browser            -> PASS (520 passed, 840 skipped)
pnpm docs:check              -> PASS
pnpm test:docs               -> PASS (137 tests)
pnpm test:visual             -> PASS (18 passed, 12 skipped after reviewed baseline update)
pnpm docs:visual:evidence    -> PASS (19 tests)
pnpm site:check              -> PASS (13 tests, X_SITE_PORT=43192)
pnpm terminal:test           -> PASS (16 tests)
pnpm bench:data-grid:check   -> PASS
```

The local acceptance run used `X_PW_PORT_OFFSET=3000` to avoid sharing a slot with another worktree. The docs server used its own port; a first local attempt accidentally reached another worktree on port 4190 and was discarded.

## Known gaps / notes

- `docs/architecture.md` is still absent. It is referenced by README/AGENTS/the phase index; this branch does not recreate it. The implementation used the phase index, ADRs, and architecture tests. Recorded in #77.
- The old baseline was captured from the live site at `7cd0362`; the implementation screenshots come from the local built docs. Font rasterization can differ slightly between the live and local runs; compare layout/state, not pixel identity.
- The full visual baseline set is updated only after reviewing the intentional palette/state diffs.
- DataGrid remains a compatibility preview; its engine/API are unchanged.
- No npm publish or release was performed.


## Review fixes (#85–#93)

The P0 review follow-up is recorded separately in
[`../xui-2.0-p0-fixes/README.md`](../xui-2.0-p0-fixes/README.md). Fix commit
`8cceb182b5fedd5005b337a0df4b02601325efb6` keeps AlertDialog confirm states above
4.5:1, restores the old company-theme divider fallback, keeps the selected-row
marker visible after horizontal scroll, adds the disabled/loading/invalid/
readonly/long-text states at 320/390px, makes the workbench filters real, and
makes the workbench follow all three global densities. It also completes the
old/new token table and links the full 49-entry P1–P6 migration matrix
([`../design/MIGRATION.md`](../../design/MIGRATION.md)).

The final full-suite result for the fixes is `pnpm verify` PASS (870 tests) and
`pnpm test:browser` PASS (526 passed, 843 skipped). Snapshot counts use three
explicit ranges, not one number: `039f577..9eb454b` = 277, `fdd9dc0..9eb454b` =
38, and the historical `d2f9f4c^..d2f9f4c` = 33. At the fix commit the company
probe gate reduces the current full diff to 248 and the current this-round diff
to 6 (4 company divider surfaces + 2 antialias edges); the per-file pixel audit
is in [`../xui-2.0-p0-fixes/README.md#89--comparable-visual-matrix-and-baseline-review`](../xui-2.0-p0-fixes/README.md#89--comparable-visual-matrix-and-baseline-review).

