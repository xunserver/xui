# NAMING-001: Code-internal `xui` → `x`, single package `@xunserver/xui`

- **Status:** Accepted (ratified 2026-12-08)
- **Date:** 2026-12-08
- **Phase:** pre-1.0 hardening (after DatePicker #46, before 1.0 final and the remaining W1 components)
- **Spec:** `docs/architecture.md` §§3–8, 24, 29, 35, 45–51, 54–55, 59, 61, 63–64; ARCH-015; inventory `docs/reviews/2026-12-08-x-prefix-inventory.md`; migration plan `docs/superpowers/plans/2026-12-08-x-prefix-migration.md`.
- **Supersedes:** the four-package scope mapping and the independent DataGrid version in §59/§61 as historical decisions; the `xui` code-prefix portions of DS-001, PRIM-003, LAYOUT-001, DATA-001, DOCS-001, ENG-001 as historical text (see §7).

## Scope statement (owner's words)

> 「包和项目都是 xui，只是里面的代码那些换一下前缀，换成 x 开头的」。

- **Project name, repository `xunserver/xui`, site path `/xui/`, brand `XUI`
  (including “XUI 组件库”), npm package `@xunserver/xui`, its subpath prefix
  `@xunserver/xui/`, and component names (Button, Dialog, DataGrid, …) do not
  change.** The old `@xui/*` package names are migrated to this single target
  once; after that the package is `@xunserver/xui`.
- **Only code-internal identifiers change to the `x` prefix.** This includes
  CSS classes, `data-*` attributes, CSS variables, layer names, Tailwind
  utilities, test globals, environment variables, animation names, internal
  camelCase identifiers, and the public type names `XuiDate` / `XuiTime` /
  `XuiOption` → `XDate` / `XTime` / `XOption`.

## Context

The owner has decided:

1. The npm package is **one** package, `@xunserver/xui`. The earlier four-package
   mapping (`@xunserver/x`, `x-theme`, `x-tailwind`, `x-data-grid`) is void.
2. Code-internal identifiers use `x`/`x-` instead of `xui`/`xui-`.
3. Public value types keep the same concept but drop the `Xui` prefix:
   `XDate`, `XTime`, `XOption`.

`docs/architecture.md` fixes a four-package model (§45–51) and independent
SemVer with DataGrid as a separate `0.x` package (§59, §61). A single package is
an architecture change: one `package.json`, one version, one `exports` map, one
tarball; DataGrid becomes a subpath of the same package and is marked beta in
docs, not by a separate version. This ADR records that amendment.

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
| `__xui*` test globals | 60 in 7 files |
| `XUI_*` environment variables | 20 in 9 current files |
| `@keyframes xui-*` / `animation: xui-*` | 3 in 2 files |
| `Xui*` type/internal identifiers | 191 |
| Current `.x-*` / `--x-*` / `data-x-*` collisions in repo | 0 |
| Visual baseline files named with `xui` | 0 of 368 |

`@xunserver/xui` is unclaimed on npm (404 on 2026-12-08).

## Decision

### 1. One published package

Publish exactly one package: **`@xunserver/xui`**.

- Root entry `@xunserver/xui` exports all Core components and types.
- Component subpaths: the **47 existing** component subpaths from
  `packages/react/package.json`, including `./calendar`, `./locale`, and
  `./visually-hidden`; after DatePicker #46 merges, `./date-picker` makes **48**.
  The migration does not remove any public subpath.
- DataGrid: `@xunserver/xui/data-grid` (subpath only, marked beta in docs; not a
  root export).
- Styles and theme:
  - `@xunserver/xui/styles.css` (Core component CSS)
  - `@xunserver/xui/theme.css` (aggregate: tokens + trading-dark + trading-light)
  - `@xunserver/xui/theme/tokens.css`
  - `@xunserver/xui/theme/trading-dark.css`
  - `@xunserver/xui/theme/trading-light.css`
  - `@xunserver/xui/tailwind` (Tailwind v4 bridge CSS)
  - `@xunserver/xui/tailwind.css` (explicit CSS subpath)
  - `@xunserver/xui/data-grid/styles.css`
- Private workspace packages: `@xunserver/xui-docs`,
  `@xunserver/xui-docs-examples`, `@xunserver/xui-fixture-*`,
  `@xunserver/xui-example-trading-terminal`. Not published.
- Future workspace: documentation only. The package does **not** export
  `@xunserver/xui/workspace` in this phase; no frozen-exports or verify-packed
  check references it. A future ADR may add it.

#### 1.1 Package manifest and exports

`files` keeps the existing sourcemap contract: `dist` plus the TS/TSX/CSS source
that declaration/source maps point at. The packed gate's `assertSourcesResolve`
must still resolve every `.map` source inside the tarball.

```json
"files": [
  "dist",
  "src/**/*.ts",
  "src/**/*.tsx",
  "src/**/*.css",
  "!src/**/*.test.ts",
  "!src/**/*.test.tsx",
  "README.md",
  "LICENSE"
]
```

`exports` (every JS entry has `types` + `import`; CSS entries are strings):

<!-- exports:start -->
```json
{
  ".": { "types": "./dist/index.d.ts", "import": "./dist/index.js" },
  "./accordion": { "types": "./dist/accordion/index.d.ts", "import": "./dist/accordion/index.js" },
  "./alert": { "types": "./dist/alert/index.d.ts", "import": "./dist/alert/index.js" },
  "./alert-dialog": { "types": "./dist/alert-dialog/index.d.ts", "import": "./dist/alert-dialog/index.js" },
  "./avatar": { "types": "./dist/avatar/index.d.ts", "import": "./dist/avatar/index.js" },
  "./badge": { "types": "./dist/badge/index.d.ts", "import": "./dist/badge/index.js" },
  "./breadcrumb": { "types": "./dist/breadcrumb/index.d.ts", "import": "./dist/breadcrumb/index.js" },
  "./button": { "types": "./dist/button/index.d.ts", "import": "./dist/button/index.js" },
  "./button-group": { "types": "./dist/button-group/index.d.ts", "import": "./dist/button-group/index.js" },
  "./calendar": { "types": "./dist/calendar/index.d.ts", "import": "./dist/calendar/index.js" },
  "./card": { "types": "./dist/card/index.d.ts", "import": "./dist/card/index.js" },
  "./checkbox": { "types": "./dist/checkbox/index.d.ts", "import": "./dist/checkbox/index.js" },
  "./collapsible": { "types": "./dist/collapsible/index.d.ts", "import": "./dist/collapsible/index.js" },
  "./combobox": { "types": "./dist/combobox/index.d.ts", "import": "./dist/combobox/index.js" },
  "./context-menu": { "types": "./dist/context-menu/index.d.ts", "import": "./dist/context-menu/index.js" },
  "./description-list": { "types": "./dist/description-list/index.d.ts", "import": "./dist/description-list/index.js" },
  "./dialog": { "types": "./dist/dialog/index.d.ts", "import": "./dist/dialog/index.js" },
  "./drawer": { "types": "./dist/drawer/index.d.ts", "import": "./dist/drawer/index.js" },
  "./dropdown-menu": { "types": "./dist/dropdown-menu/index.d.ts", "import": "./dist/dropdown-menu/index.js" },
  "./empty-state": { "types": "./dist/empty-state/index.d.ts", "import": "./dist/empty-state/index.js" },
  "./field": { "types": "./dist/field/index.d.ts", "import": "./dist/field/index.js" },
  "./icon-button": { "types": "./dist/icon-button/index.d.ts", "import": "./dist/icon-button/index.js" },
  "./input": { "types": "./dist/input/index.d.ts", "import": "./dist/input/index.js" },
  "./input-group": { "types": "./dist/input-group/index.d.ts", "import": "./dist/input-group/index.js" },
  "./kbd": { "types": "./dist/kbd/index.d.ts", "import": "./dist/kbd/index.js" },
  "./locale": { "types": "./dist/locale/index.d.ts", "import": "./dist/locale/index.js" },
  "./native-select": { "types": "./dist/native-select/index.d.ts", "import": "./dist/native-select/index.js" },
  "./number-field": { "types": "./dist/number-field/index.d.ts", "import": "./dist/number-field/index.js" },
  "./pagination": { "types": "./dist/pagination/index.d.ts", "import": "./dist/pagination/index.js" },
  "./panel": { "types": "./dist/panel/index.d.ts", "import": "./dist/panel/index.js" },
  "./popover": { "types": "./dist/popover/index.d.ts", "import": "./dist/popover/index.js" },
  "./progress": { "types": "./dist/progress/index.d.ts", "import": "./dist/progress/index.js" },
  "./radio-group": { "types": "./dist/radio-group/index.d.ts", "import": "./dist/radio-group/index.js" },
  "./resizable": { "types": "./dist/resizable/index.d.ts", "import": "./dist/resizable/index.js" },
  "./select": { "types": "./dist/select/index.d.ts", "import": "./dist/select/index.js" },
  "./separator": { "types": "./dist/separator/index.d.ts", "import": "./dist/separator/index.js" },
  "./skeleton": { "types": "./dist/skeleton/index.d.ts", "import": "./dist/skeleton/index.js" },
  "./spinner": { "types": "./dist/spinner/index.d.ts", "import": "./dist/spinner/index.js" },
  "./switch": { "types": "./dist/switch/index.d.ts", "import": "./dist/switch/index.js" },
  "./table": { "types": "./dist/table/index.d.ts", "import": "./dist/table/index.js" },
  "./tabs": { "types": "./dist/tabs/index.d.ts", "import": "./dist/tabs/index.js" },
  "./textarea": { "types": "./dist/textarea/index.d.ts", "import": "./dist/textarea/index.js" },
  "./toast": { "types": "./dist/toast/index.d.ts", "import": "./dist/toast/index.js" },
  "./toggle": { "types": "./dist/toggle/index.d.ts", "import": "./dist/toggle/index.js" },
  "./toggle-group": { "types": "./dist/toggle-group/index.d.ts", "import": "./dist/toggle-group/index.js" },
  "./toolbar": { "types": "./dist/toolbar/index.d.ts", "import": "./dist/toolbar/index.js" },
  "./tooltip": { "types": "./dist/tooltip/index.d.ts", "import": "./dist/tooltip/index.js" },
  "./visually-hidden": { "types": "./dist/visually-hidden/index.d.ts", "import": "./dist/visually-hidden/index.js" },
  "./data-grid": { "types": "./dist/data-grid/index.d.ts", "import": "./dist/data-grid/index.js" },
  "./styles.css": "./dist/styles.css",
  "./data-grid/styles.css": "./dist/data-grid/styles.css",
  "./theme.css": "./dist/theme.css",
  "./theme/tokens.css": "./dist/theme/tokens.css",
  "./theme/trading-dark.css": "./dist/theme/trading-dark.css",
  "./theme/trading-light.css": "./dist/theme/trading-light.css",
  "./tailwind": "./dist/tailwind/index.css",
  "./tailwind.css": "./dist/tailwind.css",
  "./package.json": "./package.json"
}
```
<!-- exports:end -->

After #46, add `"./date-picker": { "types": "./dist/date-picker/index.d.ts", "import": "./dist/date-picker/index.js" }` (48 component subpaths). No `./workspace` entry. The table is generated from the actual package manifests at execution time, not copied by hand; see the migration plan's Step 0.

`/tailwind` is the canonical package-style CSS entry (the old
`@xui/tailwind` usage); `/tailwind.css` is the same content with an explicit
extension for tools that require a `.css` path. Docs use `/tailwind`; the
explicit path is the fallback.

### 2. Workspace: merge the four source packages into `packages/xui`

Recommended and chosen:

```text
packages/xui/
├─ package.json          # name @xunserver/xui, one version, one exports
├─ tsconfig.json
├─ src/
│  ├─ index.ts           # Core root
│  ├─ button/ …          # existing react components
│  ├─ internal/ …
│  ├─ theme/             # tokens.css, trading-dark.css, trading-light.css
│  ├─ theme.css          # aggregate: ./theme/tokens + dark + light
│  ├─ tailwind/          # index.css
│  └─ data-grid/         # existing data-grid source
└─ dist/                 # one build output
```

Reasons:

- One `package.json`, one version, one `exports` map, one tarball — uniqueness is
  structural, not dependent on a bundling/rewrite step.
- DataGrid imports Core source relatively; no workspace package dependency or
  self-reference cycle.
- One TypeScript build graph simplifies declarations, CSS copying, contract
  snapshots, and the docs manifest.
- Cost: a one-time directory move and import updates in tests/fixtures/docs.

Rejected alternative: keep the four internal packages and aggregate at publish.
It needs an extra bundling/copy step, cross-package import rewriting, declaration
and CSS merging, and duplicate dependency control; it risks a tarball with more
than one `package.json` or broken source maps.

Documentation merge: the four READMEs become one `packages/xui/README.md`
(Core/Theme/Tailwind/DataGrid sections); the four CHANGELOGs are preserved under
a "Pre-1.0 history" section in `packages/xui/CHANGELOG.md`, including the
DataGrid 0.1.0 history. Future changesets write only the single package
changelog.

### 3. One version; DataGrid beta is a status, not a version

- One package version on the `1.0.0-rc` line. DataGrid is included in the same
  package and marked `beta` in its docs fragment/manifest; it no longer has an
  independent `0.x` version.
- §59 is amended: remove independent SemVer / `@xui/data-grid 0.x`. §61's “Core
  1.0 can release independently of DataGrid beta” becomes “DataGrid ships in the
  same package and is documented as beta”; the package can release with DataGrid
  beta inside it.
- The rename itself does not add a changeset or force a version bump. `@xui/*`
  was never published, so there are no old consumers and no old-name deprecate
  step. Existing changeset keys become `@xunserver/xui`; the next normal Version
  Packages run advances the line.
- No aliases and no dual package names. The old `@xui/*` names are never
  published.

### 4. Dependencies

- `peerDependencies`: `react` `^19.0.0`, `react-dom` `^19.0.0`.
- Optional peer: `tailwindcss` `^4.0.0` with
  `peerDependenciesMeta.tailwindcss.optional = true`. The Tailwind bridge is an
  optional CSS subpath; consumers without Tailwind do not install or use it.
- Engine packages are direct dependencies of the single package, pinned exactly:

<!-- dependencies:start -->
```text
@ariakit/react                    0.4.44
@internationalized/date           3.12.4
@radix-ui/react-accordion         1.3.2
@radix-ui/react-alert-dialog      1.2.2
@radix-ui/react-checkbox          1.4.2
@radix-ui/react-collapsible       1.2.2
@radix-ui/react-context-menu      2.4.2
@radix-ui/react-dialog            1.3.2
@radix-ui/react-direction         1.2.1
@radix-ui/react-dropdown-menu     2.2.2
@radix-ui/react-popover           1.3.2
@radix-ui/react-radio-group       1.5.2
@radix-ui/react-select            2.4.2
@radix-ui/react-switch            1.4.2
@radix-ui/react-tabs              1.2.2
@radix-ui/react-toggle            1.2.2
@radix-ui/react-toggle-group      1.2.2
@radix-ui/react-toolbar           1.2.2
@radix-ui/react-tooltip           1.4.2
@react-aria/calendar              3.10.1
@react-stately/calendar           3.10.1
@react-aria/datepicker            3.17.1   (after DatePicker #46)
@react-stately/datepicker         3.17.1   (after DatePicker #46)
react-resizable-panels            4.27.1
@tanstack/react-virtual           3.14.32
```
<!-- dependencies:end -->

After #46 merges, regenerate the dependency list from the actual package
manifests; the two datepicker packages join the table and `./date-picker` joins
the 48 component subpaths. Do not hand-copy the document numbers at execution
time.

They remain implementation details and never appear in public types. A consumer
that installs the package receives all dependencies, but a Button-only root
bundle must not contain DataGrid/TanStack identifiers; the root-import isolation
gate checks both the output bytes and the absence of DataGrid markers.
- No workspace dependencies between the former four packages. DataGrid imports
  Core via relative source paths; Core never imports DataGrid; the Tailwind
  bridge is a CSS subpath, not a JS dependency.

### 5. Code-internal prefix mapping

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
| Internal camelCase | `useXuiVirtualizer`, `isXuiDate`, `formatXuiDate`, `parseXuiDate`, `todayXuiDate` | `useXVirtualizer`, `isXDate`, `formatXDate`, `parseXDate`, `todayXDate` |
| Internal camelCase | `xuiLayers`, `xuiTheme` | `xLayers`, `xTheme` |
| **Public type** | `XuiDate`, `XuiTime`, `XuiOption` | `XDate`, `XTime`, `XOption` |
| Internal type | `XuiVirtualizerEngine` | `XVirtualizerEngine` |

`XDate` / `XTime` / `XOption` are **public type renames**; docs, manifest,
consumer typecheck, and packed artifact must update together. Component names,
public hook names (`useLocale`, `useToast`), and the brand `XUI` are unchanged.

### 6. Ordering: package merge/scope first, then tokens, classes, Tailwind

Each batch is its own PR, or an independently revertible commit sequence, and
must pass the full gate before the next:

1. **Package merge and scope** (`@xui/*` → `@xunserver/xui` + subpaths; merge
   source into `packages/xui`). Mechanical relative to CSS behavior; failures
   isolate to resolution/typecheck/build/release wiring.
2. **Tokens, variables, layers, keyframes** (`--xui-*`, `@layer xui.*`,
   `xui-spin`). The Tailwind bridge's values move here; its keys/utilities stay
   until batch 4.
3. **Classes and data attributes plus code identifiers** (`.xui-*`,
   `data-xui-*`, `__xui*`, `XUI_*`, `useXui*`, `Xui*` types).
4. **Tailwind bridge** (`--color-xui-*` etc. keys and `bg-xui-*` utilities).
5. **Docs, examples, contract snapshots.** Regenerate manifest, `llms.txt`,
   frozen snapshots, visual evidence.

Full gate after every batch: `pnpm verify`, `pnpm test:browser`,
`pnpm test:visual`, `pnpm verify:release`, `pnpm contracts:check`,
`pnpm docs:check`, `pnpm site:check`.

### 7. Codemod rules

`scripts/codemod/x-prefix.mjs` runs `packages`, `tokens`, `classes`, and
`tailwind` scopes; `all` runs them in that order.

Package scope (specific before generic):

```text
@xui/react/styles.css        -> @xunserver/xui/styles.css
@xui/react/                  -> @xunserver/xui/
@xui/react                   -> @xunserver/xui
@xui/theme/                  -> @xunserver/xui/theme/
@xui/theme                   -> @xunserver/xui/theme.css
@xui/tailwind/index.css      -> @xunserver/xui/tailwind.css
@xui/tailwind                -> @xunserver/xui/tailwind
@xui/data-grid/styles.css    -> @xunserver/xui/data-grid/styles.css
@xui/data-grid               -> @xunserver/xui/data-grid
@xui/workspace               -> @xunserver/xui/workspace
@xui/docs-examples           -> @xunserver/xui-docs-examples
@xui/docs                    -> @xunserver/xui-docs
@xui/fixture-                -> @xunserver/xui-fixture-
@xui/example-                -> @xunserver/xui-example-
@xui(?![A-Za-z0-9_/.-])      -> @xunserver/xui   (bare scope reference)
```

The bare rule excludes a following letter, digit, dot, slash, underscore, or
hyphen, so email domains such as `@xui.com` are not changed. No
`@xunserver/x-theme` / `x-tailwind` / `x-data-grid` target exists.
`@xui/workspace` → `@xunserver/xui/workspace` is for prose/historical docs only;
it creates no export.

In fixture/example/app `package.json` dependency blocks, delete the standalone
`@xui/theme`, `@xui/tailwind`, and `@xui/data-grid` entries; do not rewrite them
as subpath names. The docs app `noExternal` list keeps only `@xunserver/xui`.
For prose, bare `@xui/theme` maps to `@xunserver/xui/theme.css`.

Code prefix, per scope (disjoint; `styles.css` is processed by both `tokens` and
`classes` with different rules):

**tokens** — variables, layers, keyframes:

```text
--xui-                              -> --x-
@layer xui.                         -> @layer x.
\bxui\.(tokens|base|components)\b   -> x.$1
@keyframes xui-([a-z0-9-]+)         -> @keyframes x-$1
animation:\s*xui-([a-z0-9-]+)       -> animation: x-$1
```

**classes** — selectors, data attrs, test globals, env vars, camelCase, types,
class strings:

```text
\.xui-                              -> .x-
data-xui-                           -> data-x-
__xui                               -> __x
\bXUI_([A-Z0-9_]+)                  -> X_$1
\bXui([A-Z][A-Za-z0-9]*)            -> X$1
([a-z])Xui([A-Z])                   -> $1X$2
\bxuiLayers\b                       -> xLayers
\bxuiTheme\b                        -> xTheme
(?<!-)xui-                          -> x-            (string literals / TS/TSX/HTML only; not CSS animation names)
```

There is **no universal `\bxui-` rule**. The class-string rule is limited to
string literals and markup; CSS animation names are handled by `tokens`, and
Tailwind utilities by `tailwind`. This keeps `bg-xui-*`, `--xui-*`, and
`xui-spin` in exactly one scope.

**tailwind** — bridge keys and utilities:

```text
(--color|--radius|--shadow|--font)-xui-  -> $1-x-
(bg|text|border|ring|fill|stroke|from|to|via|outline|divide|accent|caret|decoration|shadow|placeholder|space|gap)-xui-  -> $1-x-
```

Protected spans (masked with placeholders before replacement, restored after;
or a line allowlist with the same set):

```text
XUI                                  brand (but not XUI_* env vars)
xui                                  project/repository name
xunserver/xui                        repo
github.com/xunserver/xui             repo URL
https://xunserver.cn/xui/            site URL
/xui/                                site base
@xunserver/xui                       package and subpath prefix
Button, Dialog, DataGrid, …          component names
useLocale, useToast, …               public hook names
```

Do **not** exclude `docs/release/**`: `RELEASE.md` is a current document.
Historical `docs/superpowers/plans/**`, `docs/adr/**`, and `docs/reviews/**`
keep the old names and are excluded from the codemod; the **active** Phase 13 W1
implementation spec (`docs/superpowers/plans/2026-12-08-phase-13-w1-implementation.md`)
is current and is updated manually to the new package/types before the remaining
W1 work. Generated artifacts (`apps/docs/public`,
`apps/docs/src/generated`, `tests/contracts`, `tests/visual`) are regenerated,
not codemodded.

### 8. Impact surface

Package scope touches:

- every import/export specifier in source, tests, fixtures,
  `examples/trading-terminal`, `fixtures/release-consumer`, docs examples and
  fragments, `docs/release/RELEASE.md`, `components.json` (`package`,
  `imports`), `llms.txt`, and the Next RSC fixture;
- the single `packages/xui/package.json` `name`, `version`, `exports`,
  `dependencies`, `peerDependencies`; the four old package manifests are removed;
- `pnpm-lock.yaml` (regenerated); `pnpm-workspace.yaml` globs unchanged;
- `.changeset/config.json` `ignore` entries and every changeset key
  (`@xunserver/xui`);
- `.github/workflows/release.yml`: single package, version assertion, tarball
  name, tag; `docs/release/RELEASE.md`;
- `scripts/release/verify-packed.mjs`: one tarball, one
  `node_modules/@xunserver/xui` path; `fixtures/release-consumer`;
- `scripts/docs/build.mjs` package constants; `components.json`/`llms.txt`;
- `tests/contracts/frozen-exports.json` (one package, all subpaths);
  `tests/architecture/*` package-graph/publish-package assertions;
  `tests/package-artifact`;
- root `package.json` scripts that filter by package name.

Code prefix touches classes/data/variables/layers/utilities, `__xui*` globals,
`XUI_*` env vars, keyframes, internal camelCase, and the public `Xui*` types,
plus generated snapshots/docs and visual probes.

### 9. SemVer and release path

- One package version on the `1.0.0-rc` line. No separate DataGrid version.
- No changeset for the rename (never published); no old-name deprecate.
- The next normal Version Packages run advances the single version.
- No aliases or dual names; consumers update imports/types once.

### 10. Architecture document update

`docs/architecture.md` is the current contract, not a changelog. The migration
implementation applies the **single complete table** in the migration plan's
"Architecture Edits" section. It covers:

```text
§3, §4.1–4.4, §5, §7, §8.1, §8.2, §8.5, §24, §29, §35,
§45–51, §55, §59, §61
```

§53, §60, and §65 contain no `xui` prefix or package reference in the actual
document and are unchanged. §8.3 is generic data attributes only; unchanged.
Replace clauses directly; do not append an old/new duplicate. Add one sentence:
"Code-internal identifiers use the `x` prefix and the single npm package is
`@xunserver/xui`; the project, repository, site path, component names, and XUI
brand are unchanged (NAMING-001)."

This docs-only ADR/migration PR does **not** edit `docs/architecture.md`; the
migration implementation applies the table after acceptance.

Historical ADRs/plans keep their original text as history:

- `COMP-001` has no prefix/package references; no change.
- `PRIM-001`/`PRIM-002` have no prefix references; no change.
- `PRIM-003` mentions `.xui-combobox-content`; add an erratum or leave historical.
- `DS-001`, `LAYOUT-001`, `DATA-001`, `DOCS-001`, `ENG-001` mention old names;
  historical records; current code/docs follow NAMING-001.
- `COMP-002` uses `XuiDate`/`XuiTime`/`XuiOption`; the current implementation and
  docs use `XDate`/`XTime`/`XOption`. Add an erratum or leave historical.

### 11. Collision risk of the short `x` prefix

The repository has zero existing `.x-*`, `--x-*`, or `data-x-*` identifiers.
External risks:

| Surface | Risk | Assessment |
| --- | --- | --- |
| `--x-*` CSS variables | High genericness; variables inherit | Highest risk. Document a reserved namespace. |
| `.x-*` classes | Generic class names can collide | Moderate. Component-prefixed names help. |
| `data-x-*` | A consumer may use `data-x-*` | Low. Alpine uses bare `x-*` attributes. |
| `bg-x-*` / `text-x-*` | Consumer `x` color/theme namespace (`--color-x-*`) collides in Tailwind's global theme | Moderate. Document `x-*` as reserved. |
| `@layer x.*` | Generic layer names; global layer order | High. Document reserved layer names. |

Ratified: `x` applies to every code surface, including `--x-*` and
`@layer x.*`. Mitigations: document the reserved namespaces in README and the
docs install guide; never emit bare `x-*` attributes (always `data-x-*`);
advise consumers to namespace their own custom properties/layers. For Tailwind
v4, explicitly warn that `--color-x-*` is a global `@theme` namespace; check for
an existing `x` palette before importing the bridge.

### 12. First-publish checklist (single package)

1. `@xunserver/xui` is still unclaimed (404 on 2026-12-08).
2. `@xunserver` scope access confirmed.
3. **One** Trusted Publishing configuration for `@xunserver/xui` (repo
   `xunserver/xui`, workflow `release.yml`, environment `npm-publish`).
4. OIDC + provenance; no `NPM_TOKEN`.
5. Release workflow publishes one package; one version assertion; one tag.
6. Tarball name `xunserver-xui-<v>.tgz`; the tarball contains exactly one
   `package.json` and no other package manifests.
7. `pnpm verify:release` and registry smoke on the single package.
8. The old `@xui/*` names were never published; no deprecate step.

## Alternatives considered

- **Keep four published packages.** Rejected by the owner: one package.
- **Keep four internal packages and aggregate at publish.** Rejected: bundling/
  rewrite complexity, multiple package manifests in the tarball risk, broken
  declarations/source maps.
- **Keep independent DataGrid 0.x inside one package.** Not possible with one
  version; DataGrid beta becomes documented status. §59/§61 amended.
- **Keep `XuiDate` etc.** Rejected by the owner's scope: type names are code
  identifiers; they become `XDate` etc.
- **Keep `xui` prefix.** Rejected by the owner; risks recorded, not a reason for
  a mixed prefix.

## Consequences

- One package, one version, one tarball; the release and changeset surface
  shrinks.
- 370 files with code-prefix identifiers and 2687 package specifiers change.
- Public type rename `XuiDate` → `XDate` etc. is a breaking type change; no npm
  consumers exist yet.
- DataGrid loses independent versioning; its beta status is documentation only.
- Visual baselines should stay pixel-identical; any diff needs separate approval.
- The reserved `x`/`x-` namespaces and the Tailwind `@theme` warning are
  documented.

## Enforcement

- `scripts/codemod/x-prefix.mjs` with scopes, dry-run, protected spans, report.
- `tests/architecture/no-xui-prefix.test.ts`: no `@xui/`, `--xui-`, `data-xui-`,
  `.xui-`, `@layer xui.`, `__xui`, `XUI_`, keyframes `xui-`, `useXui`, `Xui*`
  types, `-xui-` utilities, or class strings in current code/public docs; allows
  the brand, repo/site URLs, project name, component/public hook names, old
  tarball names, and historical docs.
- `tests/architecture/` publish-package test: exactly one non-private package
  (`@xunserver/xui`), and no `@xunserver/x` / `x-theme` / `x-tailwind` /
  `x-data-grid` package names.
- `scripts/release/derive-single-package.mjs --check` is a required CI gate in
  the merge-batch PR. It derives the single-package exports/dependencies from
  the four package manifests, `frozen-exports.json`, and `components.json`, and
  compares them with both ADR marker ranges. It exits 1 on:
  1. an existing component subpath missing from the derived table, or a derived
     component subpath that does not exist (the CSS/aggregate allowlist —
     `styles.css`, `data-grid/styles.css`, `theme.css`, `theme/tokens.css`,
     `theme/trading-dark.css`, `theme/trading-light.css`, `tailwind`,
     `tailwind.css`, `package.json` — is expected and not a failure);
  2. a `types` or `import` value differing from the existing package;
  3. a dependency set or exact version differing from the union;
  4. `frozen-exports.json` or `components.json` disagreeing with the derived
     table;
  5. either ADR marker range (`exports:start/end` or
     `dependencies:start/end`) differing from the derived table.
- The **packed gate** (`verify-packed` / `packed-install`), not the architecture
  test, counts `package.json` entries in the tar listing and requires exactly
  one; it also asserts every `.map` source resolves inside the tarball, imports
  the theme/tailwind/data-grid subpaths, checks their CSS exists, and checks
  `DataGridHandle`/`DataGridColumn` in the `/data-grid` declaration closure.
- The root-import isolation test bundles a Button-only root consumer and asserts
  no `x-data-grid` / `DataGrid` / `@tanstack` markers; bundling
  `dist/data-grid/index.js` is the positive control.
- `pnpm contracts:check` after regeneration; `pnpm test:visual` against unchanged
  baselines; `pnpm verify`, `pnpm test:browser`, `pnpm docs:check`,
  `pnpm site:check`, `pnpm verify:release`.

## Ratified decisions (2026-12-08)

1. Single package `@xunserver/xui`; merge the four source packages into
   `packages/xui`; one version/exports/tarball.
2. Code-internal `x` prefix for all surfaces, including `--x-*`, `@layer x.*`,
   `__x*`, `X_*`, `x-spin`, and `Xui*` public types → `X*`.
3. Private packages `@xunserver/xui-docs`, `xui-fixture-*`, `xui-example-*`;
   not published.
4. Historical plan filenames and the project/repository/site/brand/package names
   are protected.
5. No rename version bump; no old-name deprecate; one package on the `rc` line.
6. Each batch is its own PR or independently revertible commit sequence, in the
   order packages → tokens → classes/identifiers → Tailwind → docs/contracts;
   every batch passes the full gate.
7. Contract snapshots regenerate in the final batch; visual baselines stay
   pixel-identical; any change is explained and approved separately.
