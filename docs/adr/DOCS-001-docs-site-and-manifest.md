# DOCS-001: Documentation site and machine-readable manifest

- **Status:** Accepted (Phase 12); amended for the bilingual docs (2026-12-08)
- **Date:** 2026-12-07
- **Amended:** 2026-12-08 (zh-CN default, `/en/` mirror, bilingual manifest)
- **Phase:** 12 (AI-Friendly Layer and Docs Site)
- **Spec:** `docs/architecture.md` §§8, 13, 22, 45–55; execution program §5.
- **Supersedes:** none

## Context

Phase 12 must publish:

- one documentation fragment per component (frontmatter, props, examples,
  accessibility notes, theming hooks, state matrix);
- a generated `components.json` manifest;
- `llms.txt` and an agent guide;
- a documentation site with real, tested examples.

The repository already uses Vite 7 + React 19 + Tailwind 4 for every fixture. The
Core is ESM-only and ships precompiled CSS. The docs site must not become a
second source of truth for props: `dist/*.d.ts` and `styles.css` are
authoritative, and the manifest must be reproducible in CI.

"Minimal dependencies" means: no docs framework, no MDX compiler, no server, and
no extra runtime for readers.

## Decision

### Site

Use a **private Vite + React site** at `apps/docs`, with **path-based static
HTML for every page** (no hash routing):

- the default locale is **zh-CN**; every Chinese route is mirrored under
  `/en/`, so both languages are real, prerendered documents:
  `/components/<slug>/` and `/en/components/<slug>/`,
  `/guides/installation/` and `/en/guides/installation/`, and so on;
- routes are real paths: `/`, `/components/`, `/components/<slug>/`,
  `/guides/installation/`, `/guides/theming/`, `/guides/ai/`,
  `/guides/data-grid/`, plus the same paths under `/en/`;
- the header language toggle links to the same route in the other language and
  remembers the choice in `localStorage` (`xui-docs-lang`). On the home page the
  choice is applied by a pre-paint inline script using
  `data-xui-lang` / `data-xui-home`, so visitors do not see a Chinese flash
  before an English redirect;
- every prerendered document sets `<html lang="zh-CN">` or `<html lang="en">`
  and `data-xui-lang="zh|en"`; the hydrated app keeps both in sync;
- the client build produces the hydrated app; a lightweight prerender step
  renders every route to `dist/<route>/index.html` with `react-dom/server`
  (already a React dependency), so crawlers and AI agents that do not execute
  JavaScript still receive the full page content;
- Markdown is rendered by `marked` (zero dependencies) and frontmatter parsed
  by `yaml` (zero runtime dependencies);
- the same XUI theme CSS as consumers, so the docs chrome dogfoods
  `data-xui-theme` / `data-xui-density`;
- the docs chrome ships a subset of **Noto Sans SC** as
  `apps/docs/src/assets/fonts/NotoSansSC-{Regular,Bold}-subset.woff2` (OFL 1.1
  at `apps/docs/public/fonts/OFL.txt`). The subset covers every character used
  by the fragments, chrome, home copy, and generated AI artifacts plus the
  GB2312 level-1 common set (3755 ideographs). Each woff2 is under 2 MB,
  loaded with `font-display: swap` and a CJK `unicode-range`.
- the stack is `"XUI Noto Sans SC"`, then `PingFang SC`,
  `Hiragino Sans GB`, `Microsoft YaHei`, then the existing `--xui-font-sans`
  token; the XUI theme tokens are not modified. English keeps the existing
  stack. Code and inline code use a site mono stack (`ui-monospace`,
  `SFMono-Regular`, `SF Mono`, `Menlo`, `Consolas`) with the bundled CJK face
  and system Chinese faces as fallbacks before `monospace`; the theme
  `--xui-font-mono` token is unchanged. Body font size and line height come
  from `--xui-font-size-lg` and `--xui-line-height-normal`;
- live examples are imported from real `.tsx` files (no inline code fences as
  the only source); they hydrate on the client after the static HTML.

Build:

```bash
vite build                              # client assets + index.html template
vite build --ssr src/entry-server.tsx   # server render entry
node scripts/docs/prerender.mjs         # one index.html per route
```

Build output: `apps/docs/dist`, assets with a relative base (`base: './'`).
Deployment is a static upload; no server, no runtime SSR.

### Published AI artifacts

The Markdown fragments, `components.json`, `llms.txt`, and `llms-en.txt` are
the AI-facing source of truth and are published **with the site at the
artifact root**:

```text
apps/docs/dist/
├─ index.html                        # zh-CN default
├─ en/index.html                     # English mirror
├─ components/…                      # prerendered zh-CN pages
├─ en/components/…                   # prerendered English pages
├─ components.json                   # bilingual, language-neutral manifest
├─ llms.txt                          # Chinese agent guide
├─ llms-en.txt                       # English agent guide
└─ docs/
   ├─ components/<slug>.md           # expanded Chinese fragments
   ├─ components/en/<slug>.md        # expanded English fragments
   └─ examples/<slug>/<name>.tsx     # the exact example sources
```

`llms.txt` links to `/components.json` and `/docs/components/<slug>.md`;
`llms-en.txt` links to `/components.json` and
`/docs/components/en/<slug>.md`. The source fragments in
`docs/components/*.md` are Chinese; `docs/components/en/*.md` are the English
mirror. Both contain prose plus generated markers; `scripts/docs/build.mjs`
expands those markers into rendered props tables, native props, type shapes,
accessibility/theming lists, related links, and fenced example sources. The
expanded files are committed under `apps/docs/public/docs/components/`,
byte-compared by `pnpm docs:check`, and published at the artifact root. This
keeps each human-authored fragment small while giving an AI agent a single file
it can use without the site or a build.

### Content layout

```text
docs/components/<slug>.md                  # Chinese fragment (default)
docs/components/en/<slug>.md               # English fragment mirror
docs/components/props-i18n.yml             # shared zh/en prop descriptions
docs/components/examples/<slug>/<name>.tsx # language-neutral example sources
apps/docs/                                 # renderer only
apps/docs/public/components.json           # generated, committed
apps/docs/public/llms.txt                  # generated Chinese guide
apps/docs/public/llms-en.txt               # generated English guide
apps/docs/public/docs/components/<slug>.md # generated Chinese fragments
apps/docs/public/docs/components/en/…      # generated English fragments
```

The docs app does not own prose or examples; it imports them.

### Manifest

`scripts/docs/build.mjs` generates `components.json` from:

- `packages/react/dist/index.d.ts` and every `dist/<component>/index.d.ts`
  (TypeScript compiler API, already a dev dependency);
- `packages/react/src/styles.css` and the DataGrid stylesheet
  (classes, `data-*`, component-local variables);
- `packages/theme/src/*.css` (semantic token names and values);
- Chinese frontmatter (`docs/components/*.md`), English frontmatter
  (`docs/components/en/*.md`), and the shared
  `docs/components/props-i18n.yml` descriptions;
- the DataGrid public types for its beta entry.

The manifest carries a `sourceHash` of all inputs, not a timestamp. CI
regenerates it and fails on any byte difference. No hand-edited manifest.

The manifest is **bilingual but language-neutral**: field names do not encode
an active UI language. Consumers choose a field by their own locale.

- top level: `defaultLocale: "zh-CN"`, `locales: ["zh-CN", "en"]`;
- component: `name` / `nameZh`, `summary` / `summaryZh`,
  `whenToUse` / `whenToUseZh`, `notes` / `notesZh`,
  `contentLocale: "zh-CN" | null`, `docs` (zh) / `docsEn`;
- prop: `description` (English) / `descriptionZh`;
- example: `title` / `titleZh`, `description` / `descriptionZh`;
- accessibility: `a11y.keyboard[]` entries carry `description` and
  `descriptionZh`; `a11y.notes[]` carry `text` and `textZh`.

Fragment frontmatter fields added by the bilingual mechanism:

- `nameZh`, `summaryZh`, `whenToUse`, `notes`, `keywords`,
  `contentLocale: "zh-CN"`;
- `propsZh` (Chinese prop descriptions authored in the fragment) and
  `propsEn` (optional English overrides; otherwise the shared dictionary or
  declaration TSDoc is used);
- `examples[].title` / `description` (per-language; the Chinese fragment
  supplies the Chinese strings, the English fragment the English strings);
- `a11y.keyboard[]` accepts either a string or
  `{ keys, description, descriptionZh }`; the current fragments use
  language-neutral key names (`Arrow keys`, `Enter`, `Not focusable`) and
  per-language descriptions.

#### schemaVersion policy

`schemaVersion` describes the **`components.json` contract**, not the
Markdown frontmatter layout. The current value is **1**.

- The bilingual fields above are **additive and optional for v1 consumers**.
  Existing v1 fields keep their meaning (`name`, `summary`, `docs`, prop
  `description`, `examples[].title`/`description`). The English values remain
  in the original fields, and the Chinese values are prefixed with `Zh`.
  Therefore the schema stays at **1**; no consumer migration is required.
- Adding new optional fields, new fragments, new locales, or extra generated
  artifacts does not bump `schemaVersion`.
- Bump to **2** only when a v1 field is removed or renamed, its type or meaning
  changes, or consumers must switch to a locale map. The migration is a
  deprecation cycle: keep emitting v1 for at least one minor release, ship the
  v2 document alongside it (for example `components.v2.json`), validate both
  in `docs:check`, and document the removal date in this ADR and the changelog.
  `tests/docs/manifest.test.ts` asserts the current version explicitly, so a
  bump without the migration is a test failure.
- The Markdown fragment layout is validated separately by
  `scripts/docs/frontmatter.mjs`. Required section names and order stay stable;
  bilingual additions are optional frontmatter fields and do not constitute a
  `components.json` schema change.

### llms.txt and llms-en.txt

`llms.txt` is the Chinese agent guide and `llms-en.txt` is the English mirror.
Both are generated from the same bilingual data plus a fixed guide template:
install, CSS import order, theme/density attributes, composition (`render`
only), state vocabulary, server-safe compound namespaces, DataGrid separation,
common pitfalls, and a component index with import paths and docs links.
`llms.txt` links to Chinese fragments; `llms-en.txt` links to
`docs/components/en/<slug>.md`. Both include the same `sourceHash`.

### Examples

Every example is a real module with a default export and a
`data-testid="example-<slug>-<name>"` root. The docs app renders it; a jsdom test
mounts every example; a browser test opens one interactive example per category.

## Alternatives considered

### Hash routing

Rejected. A hash URL (`#/components/button`) is not a distinct document: a
crawler or AI agent that does not execute JavaScript sees one empty shell, and
the published fragments/manifest are invisible to it. The site must serve real
`/components/button/` pages with prerendered HTML, plus the AI artifacts at the
artifact root. A client-side router may still hydrate those pages, but it is not
the source of the content.

### A pure server-rendered framework

Rejected. Astro, Next, and similar frameworks would add a second build system
and runtime model for a site whose content is Markdown plus React examples. The
lightweight `react-dom/server` prerender produces the same crawler-visible HTML
without a new framework.

### Astro / Starlight

Excellent docs output, but adds Astro, its integrations, and an MDX pipeline for
a site whose content is already structured data. Rejected for dependency and
build-surface size.

### VitePress

Vue-based and framework-coupled; examples are React, so every demo would be an
island. Rejected.

### Docusaurus

Heavy, plugin-driven, and opinionated about versioned docs the project does not
need before 1.0. Rejected.

### Custom static HTML generator with no client runtime

Smallest output, but live component examples would be impossible and the docs
would drift from the real components. Rejected because verifiable examples are
a §5 requirement.

### Hand-written manifest

Rejected: it would drift from `.d.ts` and CSS, the exact failure mode the
manifest exists to prevent.

## Consequences

- `apps/docs` is private and never published; it depends on the four public
  packages plus `react`, `react-dom`, `marked`, and `yaml`.
- Docs content is reviewable as Markdown; props tables are generated at build
  time and are never hand-edited. Chinese and English fragments are reviewed
  independently; example sources stay language-neutral.
- The manifest is a product artifact: adding a component without a Chinese and
  an English fragment, or without an example, fails CI.
- The site is static and host-agnostic; 运维 can deploy `apps/docs/dist` without
  a Node server. Both `/` and `/en/` trees are static.
- Every route has a static HTML document in both languages; content is visible
  without JavaScript. Examples hydrate on the client, but the surrounding page,
  props table, and guidance do not depend on JS.
- `dist/components.json`, `dist/llms.txt`, `dist/llms-en.txt`, and
  `dist/docs/components/**/*.md` are published artifacts. The manifest, the
  fragments, and the site cannot drift because the build copies the same
  inputs.
- Docs visual evidence is captured with Playwright using the bundled subset,
  without a system CJK font. The visual fixture pins `XUI Noto Sans SC`,
  asserts the face loads and is the actual platform font for Chinese body and
  heading text, asserts token font size/line height, and proves Chinese and
  English screenshots differ.
- The generator is the single place that knows how to read `.d.ts`, CSS, and
  frontmatter; the site and tests consume its output.

## Enforcement

- `tests/docs/frontmatter.test.ts`: every Chinese and English fragment parses;
  `contentLocale: "zh-CN"` fragments have `nameZh`, Chinese summary,
  `whenToUse`, `notes`, Chinese example titles/descriptions, and Chinese
  keyboard descriptions; Chinese and English example ids stay aligned;
  required section order and generated markers hold in both languages.
- `tests/docs/manifest.test.ts`: regeneration is byte-identical for
  `components.json`, `llms.txt`, `llms-en.txt`, and both fragment trees; every
  exported component has a bilingual entry and at least one example; every prop
  has English and Chinese descriptions validated against the public declaration
  closure; `defaultLocale`/`locales`/`contentLocale` and `docs`/`docsEn` are
  asserted; no engine prop names leak; `schemaVersion` is asserted explicitly
  (currently `1`).
- `tests/docs/artifact.test.ts`: after `pnpm docs:build`, every zh and en route
  has an `index.html` with props/theming/examples/TOC; `components.json`,
  `llms.txt`, `llms-en.txt`, and every expanded
  `dist/docs/components/<slug>.md` and `dist/docs/components/en/<slug>.md` match
  the committed generated files; llms links resolve in both languages.
- `tests/docs/links.test.ts`: every internal docs link resolves in both
  languages; every component exposes `docs` and `docsEn`; generated routes
  include `/en/…`.
- `tests/docs/examples.test.tsx`: every example mounts and contains at least one
  documented class.
- `tests/browser/docs.spec.ts`: both language trees load; language toggle
  persists; remembered language is applied on home before hydration; search
  matches Chinese and English names; `html[lang]` and `data-xui-lang` match the
  route; component/guide links stay inside the current language; a
  `javaScriptEnabled: false` context sees the component name, props table, and
  heading for both `/components/button/` and `/en/components/button/`.
- `tests/browser/docs-a11y.spec.ts`: zh and en pages have zero axe violations
  and 4.5:1 chrome contrast in both themes.
- `tests/browser/docs-visual.spec.ts`: Chinese typography uses the bundled
  `XUI Noto Sans SC` face and token font size/line height; Chromium's platform
  font query confirms the bundled face actually renders body, heading, and
  `pre code` text in the home quick start and a component example; the Chinese
  and English button screenshots hash differently.
- `tests/docs/font-coverage.test.ts`: both bundled woff2 files are under 2 MB;
  the OFL 1.1 file ships; every CJK character in both fragment trees, site
  chrome, home copy, example `.tsx` sources, quick-start/guide code, and
  generated AI artifacts exists in the font cmap.
- `tests/site/site.spec.ts`: under `/xui/`, every prerendered anchor stays
  under `/xui/`; Chinese pages link to Chinese component/guide routes and
  English pages to `/xui/en/…`; both llms artifacts are served.
- CI runs `pnpm docs:check`, `pnpm docs:build`, and the docs browser project;
  no system CJK font installation is required.
