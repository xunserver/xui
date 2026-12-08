# NAMING-001: Code prefix and npm scope migration (`xui` → `x`)

- **Status:** Accepted (ratified 2026-12-08)
- **Date:** 2026-12-08
- **Phase:** pre-1.0 hardening (after DatePicker #46, before 1.0 final and the remaining W1 components)
- **Spec:** `docs/architecture.md` §§4–8, 45–51, 54–55, 59, 63–64; ARCH-015; inventory `docs/reviews/2026-12-08-x-prefix-inventory.md`; migration plan `docs/superpowers/plans/2026-12-08-x-prefix-migration.md`.
- **Supersedes:** none for component names or the XUI brand. Supersedes the `xui` code-prefix and `@xui/*` package-name portions of DS-001, PRIM-003, LAYOUT-001, DATA-001, DOCS-001, ENG-001, and the architecture package lists as historical text (see §7).

## Context

The owner has decided two naming changes, to be delivered in one migration:

1. **Code-internal identifiers use `x-`**, not `xui-`: CSS classes, `data-*`
   attributes, CSS variables, Tailwind utilities, layer names.
2. **The npm scope is `@xunserver/x*`**, not `@xui/*`:

```text
@xui/react       -> @xunserver/x
@xui/theme       -> @xunserver/x-theme
@xui/tailwind    -> @xunserver/x-tailwind
@xui/data-grid   -> @xunserver/x-data-grid
```

The site URL `https://xunserver.cn/xui/`, the repository name `xunserver/xui`,
component names (`Button`, `Calendar`, `DataGrid`, …), and the **XUI** brand do
not change.

These are architecture-level changes:

- `docs/architecture.md` treats documented `.xui-*` classes, `data-*` states, CSS
  variables, and Tailwind utilities as SemVer-governed public contracts
  (ARCH-015, §55); Phase 1 fixed the token names and `@layer xui.*` order.
- §45–51 fix the package names, exports, and the "publish only `@xui/react`,
  `@xui/theme`, `@xui/tailwind`, `@xui/data-grid`" invariant.
- PRIM-003, LAYOUT-001, DATA-001, DOCS-001, DS-001, and ENG-001 reference the old
  names in accepted text.

Inventory on `main@ac052f1` (full report in
`docs/reviews/2026-12-08-x-prefix-inventory.md`):

| Area | Count |
| --- | ---: |
| Files with code-prefix `xui` identifiers | 370 (508 including `@xui/*` package refs) |
| `@xui/*` package specifiers | 2687 in 347 files |
| Unique `.xui-*` classes | 189 |
| `data-xui-*` attributes | 5 |
| Unique `--xui-*` CSS variables | 88 |
| `@layer xui.*` layer names | 3 |
| Unique Tailwind utilities | 8 |
| Current `.x-*` / `--x-*` / `data-x-*` collisions in repo | 0 |
| Visual baseline files named with `xui` | 0 of 368 |

The four new package names are currently unclaimed on npm (404 on 2026-12-08).

## Decision

### 1. npm scope mapping

| Old | New | Kind |
| --- | --- | --- |
| `@xui/react` | `@xunserver/x` | published Core |
| `@xui/theme` | `@xunserver/x-theme` | published Core |
| `@xui/tailwind` | `@xunserver/x-tailwind` | published Core |
| `@xui/data-grid` | `@xunserver/x-data-grid` | published 0.x beta |
| `@xui/docs` | `@xunserver/x-docs` | private docs app |
| `@xui/docs-examples` | `@xunserver/x-docs-examples` | private docs alias |
| `@xui/fixture-*` | `@xunserver/x-fixture-*` | private fixtures |
| `@xui/example-trading-terminal` | `@xunserver/x-example-trading-terminal` | private example |
| `@xui/workspace` | `@xunserver/x-workspace` | future package, docs only |
| `@xui/primitives` / `internal` / `utils` / `overlay` / `collection` | `@xunserver/x-*` | v1-unpublished placeholders |

Rules:

- Only the package `name` and package **specifiers** change. Directory names
  (`packages/react`, `packages/data-grid`, `fixtures/vite-react`, …) and every
  subpath (`/button`, `/styles.css`, `/trading-dark.css`) stay the same.
- `@xunserver/x` is the Core main package. Its subpaths are unchanged, so
  `@xui/react/button` becomes `@xunserver/x/button`.
- Private packages follow the new scope so no `@xui/` specifier remains in the
  workspace. They are never published.
- Future/unpublished names follow the new scope; no package is created by this
  migration.
- The old `@xui/*` names were never published to npm. Do not publish them, and
  there is no deprecate step.

### 2. Code-internal prefix mapping

| Kind | Before | After |
| --- | --- | --- |
| CSS class | `.xui-button` | `.x-button` |
| Data attribute | `data-xui-theme` | `data-x-theme` |
| CSS variable | `--xui-background` | `--x-background` |
| Tailwind utility | `bg-xui-background` | `bg-x-background` |
| Tailwind theme mapping | `--color-xui-background` | `--color-x-background` |
| CSS layer | `@layer xui.tokens` | `@layer x.tokens` |
| Internal class string / test id | `xui-combobox-content` | `x-combobox-content` |
| Test global | `__xuiLayoutChangeCount`, `__xuiCommitCount` | `__xLayoutChangeCount`, `__xCommitCount` |
| Environment variable | `XUI_SITE_BASE`, `XUI_VISUAL_BASELINES` | `X_SITE_BASE`, `X_VISUAL_BASELINES` |
| Keyframes / animation | `@keyframes xui-spin`, `animation: xui-spin` | `@keyframes x-spin`, `animation: x-spin` |
| Internal hook alias | `useXuiVirtualizer` | `useXVirtualizer` |
| Internal camelCase | `xuiLayers`, `xuiTheme` | `xLayers`, `xTheme` |

Everything that carries the prefix in code or current public docs is in scope:
classes, `data-xui-*`, `--xui-*` (reference and semantic), the Tailwind bridge,
`@layer xui.*`, `__xui*` test globals, `XUI_*` environment variables, keyframes,
internal camelCase hooks, generated manifest/docs output, tests/fixtures that
select or assert them, the trading terminal, the release consumer, and contract
snapshots.

Public type names `XuiDate`, `XuiTime`, and `XuiOption` are API type names, not
the `xui-` code prefix; they are unchanged in this migration. Renaming them would
be a separate public-contract decision.

### 3. Ordering: package scope first, then tokens, classes, Tailwind bridge

The migration is a sequence of independently green batches. Each batch is its
own PR, or a sequence of commits that can be reverted independently, and must
pass the full gate before the next:

1. **Package scope** (`@xui/*` → `@xunserver/x*`). Mechanical exact-string
   replacement plus `package.json`/lockfile/changeset/release workflow updates.
   It does not change CSS or component behavior, so a failure isolates to
   resolution/typecheck/release wiring.
2. **Tokens, variables, layers** (`--xui-*` → `--x-*`, `@layer xui.*` →
   `@layer x.*`). The Tailwind bridge's **values** (`var(--x-*)`) move here, but
   its theme keys and utility names stay until batch 4 so the utilities keep
   working.
3. **Classes and data attributes** (`.xui-*` → `.x-*`, `data-xui-*` →
   `data-x-*`).
4. **Tailwind bridge** (`--color-xui-*` / `--radius-xui-*` / `--shadow-xui-*` /
   `--font-xui-*` and `bg-xui-*` / `text-xui-*` / `border-xui-*` →
   `x-`). The keys, utilities, consumers, docs, and tests move together.
5. **Docs, examples, contract snapshots.** Regenerate the manifest, `llms.txt`,
   frozen snapshots, and visual evidence; no hand-edited generated files.

Each batch must pass the full gate on its own: `pnpm verify`,
`pnpm test:browser`, `pnpm test:visual`, `pnpm verify:release`,
`pnpm contracts:check`, `pnpm docs:check`, and `pnpm site:check`. Do not combine
batches into one unreviewable commit.

### 4. Codemod rules

`scripts/codemod/x-prefix.mjs` runs `packages`, `tokens`, `classes`, and
`tailwind` scopes; `all` runs them in that order.

Package scope (note the special `@xui/react` → `@xunserver/x` mapping):

```text
@xui/react    -> @xunserver/x
@xui/         -> @xunserver/x-        (after the react rule)
@xui(?![A-Za-z0-9_/.-]) -> @xunserver (bare scope reference)
```

The bare rule deliberately excludes a following letter, digit, dot, slash,
underscore, or hyphen, so email domains such as `@xui.com` are not changed.
Package specifiers are handled by the `/` rule first.

Code prefix, per scope (the scopes are disjoint; `styles.css` is processed by
both `tokens` and `classes` with different rules, so nothing is missed or
double-written):

**tokens** — variables, layers, keyframes:

```text
--xui-                              -> --x-
@layer xui.                         -> @layer x.
\bxui\.(tokens|base|components)\b   -> x.$1
@keyframes xui-([a-z0-9-]+)         -> @keyframes x-$1
animation:\s*xui-([a-z0-9-]+)       -> animation: x-$1
```

**classes** — selectors, data attributes, test globals, environment variables,
camelCase identifiers, class strings:

```text
\.xui-                              -> .x-
data-xui-                           -> data-x-
__xui                               -> __x
\bXUI_([A-Z0-9_]+)                  -> X_$1
\buseXui([A-Z])                     -> useX$1
\bxuiLayers\b                       -> xLayers
\bxuiTheme\b                        -> xTheme
(?<!-)xui-                          -> x-            (only in string literals / TS/TSX/HTML; not CSS animation names)
```

There is **no universal `\bxui-` rule**. The class-string rule above is limited to
string literals and markup; CSS animation names are handled by `tokens`, and
Tailwind utilities by `tailwind`. This prevents `bg-xui-*`, `--xui-*`, and
`xui-spin` from being caught by the wrong scope.

**tailwind** — bridge keys and utilities:

```text
(--color|--radius|--shadow|--font)-xui-  -> $1-x-
(bg|text|border|ring|fill|stroke|from|to|via|outline|divide|accent|caret|decoration|shadow|placeholder|space|gap)-xui-  -> $1-x-
```

Protected spans (masked with placeholders before replacement, restored after;
alternatively a line allowlist with the same set):

```text
XUI                                  brand (but not XUI_* env vars)
xunserver/xui                        repo
github.com/xunserver/xui             repo URL
https://xunserver.cn/xui/            site URL
/xui/                                site base
xui/                                 repo-root tree in paths
xui-*.tgz                            old tarball names (recomputed separately)
```

Do **not** exclude `docs/release/**`: `RELEASE.md` is a current document and its
`@xui/` package references must move. Historical `docs/superpowers/plans/**`,
`docs/adr/**`, and `docs/reviews/**` keep the old names and are excluded from the
codemod; generated artifacts (`apps/docs/public`, `apps/docs/src/generated`,
`tests/contracts`, `tests/visual`) are regenerated, not codemodded.

### 5. Impact surface

Package scope touches:

- every import/export specifier in source, tests, fixtures,
  `examples/trading-terminal`, `fixtures/release-consumer`, docs examples and
  fragments, `docs/release/RELEASE.md`, `components.json` (`package`,
  `imports`), `llms.txt`, and the Next RSC fixture;
- `package.json` `name` and `workspace:*` dependencies for all workspace
  packages; `exports` keys are unchanged;
- `pnpm-lock.yaml` (regenerated by `pnpm install`); `pnpm-workspace.yaml` globs
  are unchanged;
- `.changeset/config.json` `ignore` entries and every existing changeset's
  package keys;
- `.github/workflows/release.yml` explicit package lists, directory mapping,
  version preflight, tarball names; `docs/release/RELEASE.md`;
- `scripts/release/verify-packed.mjs` package names, tarball names,
  `node_modules/@xui` paths; `fixtures/release-consumer/package.json`;
- `scripts/docs/build.mjs` package constants; generated `components.json` and
  `llms.txt`;
- `tests/contracts/frozen-exports.json` package keys/subpaths;
  `tests/architecture/*` package-name assertions; `tests/package-artifact`;
- root `package.json` scripts that filter by package name (`typecheck`,
  `docs:build`, `terminal:*`, `bench:*`, `site:build`), root Playwright configs,
  and the docs Vite alias/`noExternal` lists.

Code prefix touches the classes/data/variables/layers/utilities listed in §2,
`__xui*` test globals, `XUI_*` environment variables, keyframes/animation names,
internal hook aliases, plus the generated snapshots/docs and visual probes.

### 6. SemVer and release path

`@xui/*` has never been published to npm, so this migration has **no old npm
consumers and no version bump for the rename itself**:

- Core (`@xunserver/x`, `@xunserver/x-theme`, `@xunserver/x-tailwind`) stays on
  the `1.0.0-rc` line. The package rename does not add a changeset and does not
  force `1.0.0-rc.1`; the next normal Version Packages run advances the
  pre-release line from the existing changesets.
- `@xunserver/x-data-grid` stays on `0.1.0`; the rename does not add a changeset.
  The next Version Packages run advances it naturally.
- Rename the package keys in the existing changesets so they still apply to the
  new names. Do not hand-edit versions.
- There is no "old name deprecate" step: the old names were never published.
  Never publish them.
- No aliases or dual names. Consumers of local RC artifacts must update imports
  and run the codemod for classes/variables/utilities.

### 7. Architecture document update

`docs/architecture.md` is the current contract, not a changelog. After this ADR
is accepted, the migration implementation applies the **single complete table**
in the migration plan's "Architecture Edits" section. It covers:

```text
§3, §4.1–4.4, §5, §7, §8.1, §8.2, §8.5, §24, §29, §35, §45, §47, §49–51, §55, §59
```

§53, §60, §61, and §65 contain no `xui` prefix or package reference in the actual
document and are unchanged. Replace the clauses directly; do not append an
old/new duplicate. Add one sentence: "Code-internal identifiers use the `x-`
prefix and npm packages use the `@xunserver/x*` scope; component names and the
XUI brand are unchanged (NAMING-001)."

This docs-only ADR/migration PR does **not** edit `docs/architecture.md`; the
migration implementation applies the table in a dedicated commit after
acceptance.

Historical ADRs and plans keep their original text as history:

- `COMP-001` has no `xui` code-prefix or `@xui/*` package references; no change.
- `PRIM-001`/`PRIM-002` have no prefix references; no change.
- `PRIM-003` mentions `.xui-combobox-content`; add a one-line erratum or leave
  the historical text and let the current README/generated docs carry the new
  class.
- `DS-001`, `LAYOUT-001`, `DATA-001`, `DOCS-001`, `ENG-001` mention the old
  names; they are historical records. Current code/docs follow NAMING-001.

### 8. Collision risk of the short `x-` prefix

The repository has zero existing `.x-*`, `--x-*`, or `data-x-*` identifiers.
External risks:

| Surface | Risk | Assessment |
| --- | --- | --- |
| `--x-*` CSS variables | High genericness; variables inherit, so a consumer's `--x-primary` and XUI's are the same name | Highest risk. Document a reserved namespace; no runtime isolation. |
| `.x-*` classes | Generic class names can collide with consumer/third-party CSS | Moderate. Component-prefixed names help, but `.x-*` is broad. |
| `data-x-*` | A consumer may use `data-x-*` | Low. Alpine uses bare `x-*` attributes, not `data-x-*`. |
| `bg-x-*` / `text-x-*` | A consumer's `x` color/theme namespace (`--color-x-*`) collides in Tailwind's global theme | Moderate. Document `x-*` as reserved in `@theme`. |
| `@layer x.*` | Generic layer names; layer order is global and first-declaration wins | High. Document reserved layer names. |

No dependency in this repository currently uses these names. **Ratified
2026-12-08:** `x-` applies to every code surface, including `--x-*` variables and
`@layer x.*`. The risks above are recorded as accepted external risks, not
reasons to keep a mixed prefix. Mitigations: document the reserved namespaces in
README and the docs install guide, never emit bare `x-*` attributes (always
`data-x-*`), and advise consumers to namespace their own custom properties and
layers.

Tailwind v4 specific: `--color-x-*` is a **global theme namespace**. The install
guide must tell consumers to check for an existing `--color-x-*` / `bg-x-*`
palette before importing the bridge; if one exists, rename the consumer's
palette or use a different alias. The bridge cannot isolate Tailwind's global
theme namespace.

### 9. First-publish checklist (owner side)

Before the first publish under the new names:

1. Confirm the four names are still unclaimed:
   `@xunserver/x`, `@xunserver/x-theme`, `@xunserver/x-tailwind`,
   `@xunserver/x-data-grid` (404 on 2026-12-08).
2. Confirm the `@xunserver` npm scope and owner access.
3. **Trusted Publishing** for each of the four new package names (GitHub
   Actions, repo `xunserver/xui`, workflow `release.yml`, environment
   `npm-publish`). The four names and configuration links have been given to the
   owner; confirm they are configured before the first publish. The old `@xui/*`
   configurations are not reused.
4. Keep OIDC + provenance; no long-lived `NPM_TOKEN`.
5. Verify the release workflow's explicit package list and directory mapping
   (`@xunserver/x` → `packages/react`, `@xunserver/x-theme` →
   `packages/theme`, `@xunserver/x-tailwind` → `packages/tailwind`,
   `@xunserver/x-data-grid` → `packages/data-grid`).
6. Verify tarball names: `xunserver-x-<v>.tgz`, `xunserver-x-theme-<v>.tgz`,
   `xunserver-x-tailwind-<v>.tgz`, `xunserver-x-data-grid-<v>.tgz`.
7. The first publish uses whatever the next normal Version Packages produces on
   the `1.0.0-rc` / `0.1.x` lines; the rename does not force a version. The old
   `@xui/*` names were never published; never publish them.
8. Run `pnpm verify:release` and the registry smoke on the new names.

## Alternatives considered

### Keep `@xui/*`, rename only code prefixes

Rejected by the owner's scope decision. It would leave `@xui/` imports and the
new `x-` classes inconsistent, and the package scope is the first thing an AI
agent or consumer sees.

### Two separate migrations (scope now, prefix later)

Rejected. Both are pre-1.0 breaking changes; doing them together avoids two
consumer migrations, two changeset rounds, and two release gates. The internal
order still separates them into independently green steps.

### Aliases / dual package names

Rejected. Publishing both `@xui/react` and `@xunserver/x` doubles the contract,
the docs, and the release surface; the pre-1.0 window supports a clean break.

### Rename package directories too

Rejected. Directory names are not public; changing them adds churn to imports,
CI paths, and the architecture tree for no consumer benefit. Only `name` and
specifiers change.

### Longer code prefix (`xu-`, `xui-`)

Lower collision risk, but rejected because the owner explicitly chose `x-`.
This ADR records the risk instead of silently overriding it.

## Consequences

- 370 files with code-prefix identifiers and 2687 package specifiers change;
  most edits are mechanical.
- The package graph, lockfile, changesets, release workflow, docs generator,
  contract snapshots, and release consumer all change together.
- The contract snapshots are regenerated in one reviewed commit; the diff should
  be mechanical (`@xui/` → `@xunserver/x`, `xui-` → `x-`).
- Docs fragments, `components.json`, `llms.txt`, and the docs site are
  regenerated; the Chinese-first docs rewrite may land in parallel and rebase.
- Consumers must update imports and overrides; the changeset and README link the
  codemod and the migration plan.
- The reserved `x-*`, `--x-*`, `data-x-*`, `bg-x-*`, `@layer x.*`, and
  `@xunserver/x*` namespaces are documented.

## Enforcement

- `scripts/codemod/x-prefix.mjs` with `packages` / `tokens` / `classes` /
  `tailwind` scopes, dry-run, and a per-file report.
- `tests/architecture/no-xui-prefix.test.ts` fails on any `@xui/` specifier,
  `--xui-`, `data-xui-`, `.xui-`, `-xui-` utility, `@layer xui.`, or `xui-`
  class string in current code/public docs; it allows `XUI`, repo URLs, site
  URL/base, old tarball names, and historical plan/ADR/review documents.
- `pnpm contracts:check` after regeneration; the diff is reviewed as the
  contract change.
- `pnpm test:visual` against the unchanged baselines; no pixel diff without a
  selector-bug explanation.
- `pnpm verify`, `pnpm test:browser`, `pnpm docs:check`, `pnpm site:check`, and
  `pnpm verify:release` on the migration branch.

## Ratified decisions (2026-12-08)

1. `x-` applies to every code surface, including `--x-*` variables and
   `@layer x.*`. The collision risks in §8 are recorded and mitigated, not
   reasons for a mixed prefix.
2. Private packages also move to `@xunserver/x-*` (`@xunserver/x-docs`,
   `@xunserver/x-fixture-*`, `@xunserver/x-example-*`, etc.); no `@xui/`
   remains in the workspace.
3. The two historical plan filenames stay unchanged.
4. `@xui/*` was never published, so the rename has no old consumers and no
   version bump. Core stays on the `1.0.0-rc` line, DataGrid on `0.1.0`; the next
   normal Version Packages run advances them. No old-name deprecate step.
5. The owner has the four new package names and the Trusted Publishing
   configuration links; confirm configuration before the first publish.
6. Every batch is its own PR or an independently revertible commit sequence, in
   the order packages → tokens/variables/layers → classes/data → Tailwind
   bridge → docs/examples/contract snapshots, and each batch passes the full
   gate.
7. Contract snapshots are regenerated in the final batch. Visual baselines are
   expected to remain pixel-identical; any baseline that changes must be
   explained separately and approved by the test side, never mixed into a bulk
   update.
