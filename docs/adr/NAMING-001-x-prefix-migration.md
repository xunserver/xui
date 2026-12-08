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
| Files with non-brand `xui` identifiers | 352 |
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
| Internal camelCase | `xuiLayers`, `xuiTheme` | `xLayers`, `xTheme` |

Everything that carries the prefix in code or current public docs is in scope:
classes, `data-xui-*`, `--xui-*` (reference and semantic), the Tailwind bridge,
`@layer xui.*`, generated manifest/docs output, tests/fixtures that select or
assert them, the trading terminal, the release consumer, and contract snapshots.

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

Package scope:

```text
@xui/react    -> @xunserver/x
@xui/         -> @xunserver/x-        (after the react rule)
@xui          -> @xunserver           (bare scope reference, not followed by / or a word char)
```

This maps `@xui/theme` → `@xunserver/x-theme`, `@xui/data-grid` →
`@xunserver/x-data-grid`, `@xui/fixture-*` → `@xunserver/x-fixture-*`, etc.
It must not touch `@xunserver` (already new), and it must not touch bare `@xui`
inside a package specifier (the `/` rule runs first).

Code prefix:

```text
--xui-                              -> --x-
data-xui-                           -> data-x-
@layer xui.                         -> @layer x.
\bxui\.(tokens|base|components)\b   -> x.$1
\b(bg|text|border|ring|fill|stroke|from|to|via|outline|divide|accent|caret|decoration|shadow|placeholder|space|gap)-xui-  -> $1-x-
\.xui-                              -> .x-
\bxuiLayers\b                       -> xLayers
\bxuiTheme\b                        -> xTheme
\bxui-                              -> x-
```

Protected spans (never replaced):

```text
XUI                                  brand
xunserver/xui                        repo
github.com/xunserver/xui             repo URL
https://xunserver.cn/xui/            site URL
/xui/                                site base
xui/                                 repo-root tree in paths
xui-*.tgz                            old tarball names (recomputed separately)
```

Historical ADRs/plans/reviews keep the old names; they are excluded from the
codemod. Current code, README, docs fragments, and generated docs use the new
names.

### 5. Impact surface

Package scope touches:

- every import/export specifier in source, tests, fixtures,
  `examples/trading-terminal`, `fixtures/release-consumer`, docs examples and
  fragments, `components.json` (`package`, `imports`), `llms.txt`, and the Next
  RSC fixture;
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
plus the generated snapshots/docs and visual probes.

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
is accepted:

- update §4–8 for the code prefix (token names, theme attributes, classes,
  Tailwind bridge);
- update §45–51 for the package scope: published package list, dependency
  direction, exports, CSS distribution, Tailwind package, package invariants
  ("publish only `@xunserver/x`, `@xunserver/x-theme`, `@xunserver/x-tailwind`,
  `@xunserver/x-data-grid`");
- update §53/§59 references to `@xui/*` (including `@xui/workspace` →
  `@xunserver/x-workspace`) and version examples;
- add one sentence: "Code-internal identifiers use the `x-` prefix and npm
  packages use the `@xunserver/x*` scope; component names and the XUI brand are
  unchanged (NAMING-001)."

Replace the clauses directly; do not append an old/new duplicate. The exact
table is in the migration plan. This docs-only ADR/migration PR does **not** edit
`docs/architecture.md`; the migration implementation applies the table in a
dedicated commit after acceptance.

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

- 352 files and 2687 package specifiers change; most edits are mechanical.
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
