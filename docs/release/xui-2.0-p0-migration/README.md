# Post-PR #73 migration baseline

This directory isolates the **migration state** from the old XUI v1 baseline and the XUI 2.0 implementation.

| Item | Value |
| --- | --- |
| SHA | `039f5771936a0970c2a13f1fa6df9bf8d1ccc2b1` (merge of PR #73) |
| Package | single `@xunserver/xui` |
| Prefix | `--x-*`, `.x-*`, `data-x-*` |
| Browser | Playwright Chromium 1.55.0 |
| Captured | 2026-12-12 |
| Evidence | 11 PNGs, `manifest.json`, `SHA256SUMS` |

## What this proves

PR #73 moved React/theme/Tailwind/DataGrid into `packages/xui` and renamed the code-internal `xui` prefix to `x`. The migration is expected to be a rename, not a visual change.

The captured scenes are: zh home dark/light, en home, components index, Button compact, Input, Dialog (closed/open), DataGrid compact, and zh home at 390/320. They use the migrated docs build at `039f577`, before any XUI 2.0 token or component change.

## Verification

- `pnpm install --frozen-lockfile` in a clean detached worktree at `039f577`.
- `pnpm docs:build` produced 112 prerendered routes.
- The 11 captures use the migrated public package and `--x-*` names.
- The full `pnpm verify` and the repository browser/visual suites were run on the post-migration state; the only subsequent failures were the intentional XUI 2.0 token expectations, which were updated in the implementation branch.

## Relation to the other evidence sets

- `../xui-2.0-p0-baseline/` is the old live-site baseline at `7cd0362` (28 images, old `--xui-*` names, 48 Core + DataGrid).
- `../xui-2.0-p0/after/` is the XUI 2.0 implementation on the current branch.
- This directory is the bridge: it confirms the rename landed before the visual work.

No product code or npm publication is part of this directory.
