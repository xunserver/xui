# Phase 1 Design Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the XUI public theme contract real — reference tokens, semantic tokens, trading-dark / trading-light themes, three densities, typography, motion, CSS layers, and the optional namespaced Tailwind v4 bridge — with no React components and no component-local variables.

**Architecture:** CSS-only foundation. `@xui/theme/tokens.css` owns reference and shared tokens (palette inputs, spacing, radii, type scale, motion, control heights per density). `trading-dark.css` and `trading-light.css` map those references into the semantic token contract and are scoped by `data-xui-theme`; `data-xui-density` scopes control heights. Both use `@layer xui.tokens`, and the layer order pre-registers Tailwind's `theme` and `base` layers before the XUI layers so preflight sorts before XUI component rules while Tailwind utilities still override them. `@xui/tailwind` is a pure `@theme inline` bridge with `xui-` namespaced utilities. `@xui/react/styles.css` declares the layer order and one probe rule used only to prove layer precedence.

**Tech Stack:** CSS custom properties, CSS cascade layers, `data-*` scoping, pnpm `11.25.0`, Node `>=22.13.0`, Vitest `3.2.4`, Playwright `1.55.0`, Tailwind CSS `4.3.3` (vite-react fixture only), Vite `7.1.12`, Next.js `15.5.25`.

**Spec:** `docs/architecture.md` §§4–8, 50–51, 55, 57, 62–64; scope `docs/superpowers/plans/2026-09-16-phase-1-design-foundation.md`; phase index `docs/superpowers/plans/2026-09-16-xui-v1-phase-index.md`.

## Global Constraints

Copied from `docs/architecture.md` and the Phase 1 scope. Every task implicitly includes this section.

- ARCH-001: Core Components must not depend on trading business semantics.
- ARCH-002: Trading is the default Theme, not the Component API.
- ARCH-003: Tailwind is an Integration Layer, not a Core runtime/build dependency.
- ARCH-004: Component correctness must not depend on the host Tailwind compiler scanning XUI source or `node_modules`.
- ARCH-005: Semantic Tokens are the stable public Theme Contract.
- ARCH-006: Visual values use CSS Variables + CSS Cascade.
- ARCH-007: React Context must not carry visual token values.
- ARCH-008: Native elements should preserve native semantics and native React APIs whenever practical.
- ARCH-009: Complex interaction algorithms should use a mature Behavior Engine rather than custom reimplementation.
- ARCH-010: Third-party engine APIs/types must not leak into XUI Public API.
- ARCH-011: State vocabulary is semantic and consistent: `open`, `value`, `checked`, `pressed`, `invalid`, etc.
- ARCH-012: Generic CSS layout belongs to Tailwind; XUI should not create a parallel Box/Stack/Flex DSL.
- ARCH-013: Correct state boundaries are more important than blanket memoization.
- ARCH-014: Data fetching, persistence, routing, form state and domain state are application responsibilities.
- ARCH-015: Documented CSS classes, data attributes, CSS variables and behavioral defaults are SemVer-governed public contracts.
- ARCH-016: XUI v1 does not implement a Docking / IDE Workspace engine.
- ARCH-017: DataGrid is a separate high-performance subsystem, not an advanced `Table`.
- ARCH-018: XUI does not own the application's realtime / market-data store.
- ARCH-019: Accessibility is default behavior, not an optional feature flag.
- ARCH-020: After Architecture Freeze, implementation evidence takes priority over further speculative architecture expansion.
- Reference tokens are internal inputs. Semantic tokens are the application-facing theme API.
- Default theme = `trading-dark`; default density = `compact`.
- Theme and density scoping use `data-xui-theme` / `data-xui-density` and CSS cascade, never React Context.
- Nested theme and density scopes must work.
- No `!important` by default. No global reset. No global `body` / `button` / `input` / `table` styling.
- No Core component, no component-local variable (for example `--button-bg`), no behavior code, no layout DSL.
- Domain tokens (`market-up`, `market-down`, `profit`, `loss`, `buy`, `sell`, `bid`, `ask`) may appear only in official trading theme files. `@xui/react` CSS/JS must never mention them.
- `@xui/react` must not depend on `@xui/tailwind` or `@xui/data-grid`. `@xui/tailwind` stays optional.
- Packed `@xui/theme` CSS must contain the same files fixtures resolve from the package export map.
- Applications import XUI CSS before Tailwind so the first `@layer` statement establishes XUI layers before Tailwind's `utilities` layer. This is documented in the package READMEs.
- Do not touch mutable git config. Commit with `git -c user.name='xunserver' -c user.email='16137311+xunserver@users.noreply.github.com' commit ...`.

---

## File Structure

Create or modify these files. Do not create `apps/`, `examples/`, React components, or component-local CSS variables.

```text
xui/
├─ packages/theme/
│  ├─ src/tokens.css                  # MODIFY: reference + shared tokens
│  ├─ src/trading-dark.css            # MODIFY: default semantic theme
│  ├─ src/trading-light.css           # MODIFY: light semantic theme
│  └─ README.md                       # MODIFY: public contract + import order
├─ packages/tailwind/
│  ├─ src/index.css                   # MODIFY: namespaced @theme inline bridge
│  └─ README.md                       # MODIFY: bridge usage + optionality
├─ packages/react/
│  ├─ src/styles.css                  # MODIFY: layer order + layer probe only
│  └─ README.md                       # MODIFY: CSS import contract
├─ fixtures/vite-react/
│  ├─ package.json                    # MODIFY: add @xui/tailwind
│  ├─ src/index.css                   # MODIFY: XUI before Tailwind + bridge
│  └─ src/App.tsx                     # MODIFY: nested scopes + probes
├─ fixtures/no-tailwind/src/App.tsx   # MODIFY: scope id + no-Tailwind probe
├─ fixtures/company-theme/
│  ├─ package.json                    # MODIFY: add @xui/theme
│  ├─ src/index.css                   # MODIFY: tokens + react CSS + company CSS
│  ├─ src/company-theme.css           # MODIFY: complete company semantic set
│  └─ src/App.tsx                     # MODIFY: scope id
├─ fixtures/next-rsc/app/layout.tsx   # MODIFY: scope id
├─ docs/adr/DS-001-trading-palette.md # CREATE: normative palette ADR
├─ docs/superpowers/plans/2026-09-16-xui-v1-phase-index.md # MODIFY: plan link
├─ .changeset/phase-1-design-foundation.md # CREATE: public contract changeset
├─ tests/architecture/css-tokens.ts   # CREATE: CSS parsing helpers
├─ tests/architecture/reference-tokens.test.ts
├─ tests/architecture/theme-semantics.test.ts
├─ tests/architecture/palette-contrast.test.ts
├─ tests/architecture/css-layers.test.ts
├─ tests/architecture/tailwind-bridge.test.ts
├─ tests/architecture/domain-token-isolation.test.ts
├─ tests/architecture/fixtures-vite.test.ts          # MODIFY
├─ tests/architecture/fixtures-company-theme.test.ts # MODIFY
├─ tests/architecture/fixtures-next-rsc.test.ts      # MODIFY
├─ tests/package-artifact/packed-install.test.ts     # MODIFY
├─ tests/browser/theme.spec.ts                       # CREATE
└─ README.md                                          # MODIFY: Phase 1 note
```

---

### Task 1: Reference and shared tokens

**Files:**
- Create: `tests/architecture/css-tokens.ts`
- Create: `tests/architecture/reference-tokens.test.ts`
- Create/Modify: `packages/theme/src/tokens.css`
- Test: `tests/architecture/reference-tokens.test.ts`

**Interfaces:**
- Consumes: nothing.
- Produces: `readCss(relativePath)`, `ruleBodies(css, selectorFragment)`, `parseCustomProperties(css)`, `themeTokens(relativePath, selector)`, `resolveToken(name, ...maps)`, `contrastRatio(fgHex, bgHex)`, `stripCssComments(css)` in `tests/architecture/css-tokens.ts`. CSS variables: `--xui-gray-*`, `--xui-blue-*`, `--xui-red-*`, `--xui-green-*`, `--xui-amber-*`, `--xui-space-*`, `--xui-radius-*`, `--xui-font-size-*`, `--xui-font-sans`, `--xui-font-mono`, `--xui-font-variant-numeric`, `--xui-duration-*`, `--xui-ease-*`, and `--xui-control-height-{xs,sm,md,lg}` per density.

- [ ] **Step 1: Write the failing test and CSS helpers**

Create `tests/architecture/css-tokens.ts`:

```ts
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { repoRoot } from './helpers.ts'

export type TokenMap = Map<string, string>

export function readCss(relativePath: string): string {
  return readFileSync(path.join(repoRoot(), relativePath), 'utf8')
}

export function stripCssComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, '')
}

export function ruleBodies(css: string, selectorFragment: string): string[] {
  const bodies: string[] = []
  let from = 0
  while (true) {
    const index = css.indexOf(selectorFragment, from)
    if (index === -1) break
    const open = css.indexOf('{', index)
    if (open === -1) break
    const close = css.indexOf('}', open)
    if (close === -1) break
    bodies.push(css.slice(open + 1, close))
    from = close + 1
  }
  return bodies
}

export function parseCustomProperties(css: string): TokenMap {
  const tokens: TokenMap = new Map()
  for (const match of css.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
    tokens.set(match[1]!, match[2]!.trim())
  }
  return tokens
}

export function themeTokens(relativePath: string, selector: string): TokenMap {
  const bodies = ruleBodies(readCss(relativePath), selector)
  if (bodies.length === 0) {
    throw new Error(`no rule for ${selector} in ${relativePath}`)
  }
  const tokens: TokenMap = new Map()
  for (const body of bodies) {
    for (const [name, value] of parseCustomProperties(body)) {
      tokens.set(name, value)
    }
  }
  return tokens
}

export function resolveToken(name: string, ...maps: TokenMap[]): string {
  for (const map of maps) {
    const value = map.get(name)
    if (value === undefined) continue
    const reference = value.match(/^var\((--[\w-]+)\)$/)
    return reference ? resolveToken(reference[1]!, ...maps) : value
  }
  throw new Error(`token not found: ${name}`)
}

export function contrastRatio(foregroundHex: string, backgroundHex: string): number {
  const foreground = relativeLuminance(foregroundHex)
  const background = relativeLuminance(backgroundHex)
  const [light, dark] = foreground > background ? [foreground, background] : [background, foreground]
  return (light + 0.05) / (dark + 0.05)
}

function relativeLuminance(hex: string): number {
  const value = hex.trim().replace(/^#/, '')
  if (!/^[0-9a-fA-F]{6}$/.test(value)) {
    throw new Error(`expected a 6-digit hex color, got ${hex}`)
  }
  const channels = [0, 2, 4].map((offset) => Number.parseInt(value.slice(offset, offset + 2), 16) / 255)
  const linear = channels.map((channel) =>
    channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
  )
  return 0.2126 * linear[0]! + 0.7152 * linear[1]! + 0.0722 * linear[2]!
}
```

Create `tests/architecture/reference-tokens.test.ts`:

```ts
import { describe, expect, it } from 'vitest'
import { parseCustomProperties, readCss, themeTokens } from './css-tokens.ts'

const tokens = parseCustomProperties(readCss('packages/theme/src/tokens.css'))

describe('reference and shared tokens', () => {
  it('ships the reference palette, spacing, radius, and type scales', () => {
    for (const name of [
      '--xui-gray-0',
      '--xui-gray-50',
      '--xui-gray-400',
      '--xui-gray-500',
      '--xui-gray-700',
      '--xui-gray-900',
      '--xui-blue-400',
      '--xui-blue-600',
      '--xui-blue-700',
      '--xui-red-400',
      '--xui-red-700',
      '--xui-green-400',
      '--xui-green-700',
      '--xui-amber-400',
      '--xui-amber-700',
      '--xui-space-1',
      '--xui-space-4',
      '--xui-radius-sm',
      '--xui-radius-lg',
      '--xui-font-size-sm',
      '--xui-font-size-lg',
    ]) {
      expect(tokens.has(name), name).toBe(true)
    }
  })

  it('ships sans and mono typography and a tabular-nums opt-in', () => {
    expect(tokens.get('--xui-font-sans')).toContain('sans-serif')
    expect(tokens.get('--xui-font-mono')).toContain('monospace')
    expect(tokens.get('--xui-font-variant-numeric')).toBe('tabular-nums')
  })

  it('ships motion durations and easings without an animation library', () => {
    for (const name of [
      '--xui-duration-fast',
      '--xui-duration-normal',
      '--xui-duration-slow',
      '--xui-ease-standard',
      '--xui-ease-decelerate',
      '--xui-ease-accelerate',
    ]) {
      expect(tokens.has(name), name).toBe(true)
    }
  })

  it('ships four control heights for compact, default, and comfortable densities', () => {
    const compact = themeTokens('packages/theme/src/tokens.css', "[data-xui-density='compact']")
    const standard = themeTokens('packages/theme/src/tokens.css', "[data-xui-density='default']")
    const comfortable = themeTokens('packages/theme/src/tokens.css', "[data-xui-density='comfortable']")

    for (const map of [compact, standard, comfortable]) {
      for (const size of ['xs', 'sm', 'md', 'lg']) {
        expect(map.has(`--xui-control-height-${size}`), size).toBe(true)
      }
    }

    const md = (map: Map<string, string>) => Number.parseFloat(map.get('--xui-control-height-md')!)
    expect(md(standard)).toBeGreaterThan(md(compact))
    expect(md(comfortable)).toBeGreaterThan(md(standard))
  })

  it('uses compact as the no-attribute density default', () => {
    const css = readCss('packages/theme/src/tokens.css')
    expect(css).toContain(':where(:root:not([data-xui-density]))')
  })
})
```

- [ ] **Step 2: Run the test to verify it fails**

```bash
pnpm test tests/architecture/reference-tokens.test.ts
```

Expected: FAIL because `packages/theme/src/tokens.css` contains no reference tokens, typography, motion, or density declarations.

- [ ] **Step 3: Write the minimal implementation**

Replace `packages/theme/src/tokens.css` with:

```css
/*
 * XUI reference and shared tokens.
 *
 * Reference tokens (--xui-gray-*, --xui-blue-*, --xui-space-*, ...) are
 * internal implementation inputs. Applications consume the semantic tokens
 * defined by trading-dark.css, trading-light.css, or their own theme.
 *
 * Tailwind's `theme` and `base` layers are pre-registered ahead of the XUI
 * layers so preflight sorts before XUI component rules, while Tailwind's
 * `utilities` layer still sorts after them and overrides XUI defaults.
 */
@layer theme, base, xui.tokens, xui.base, xui.components;

@layer xui.tokens {
  :root {
    /* Reference palette */
    --xui-gray-0: #ffffff;
    --xui-gray-50: #f7f9fb;
    --xui-gray-100: #eef2f6;
    --xui-gray-200: #d5dde5;
    --xui-gray-300: #b9c4cf;
    --xui-gray-400: #9aa7b4;
    --xui-gray-500: #7b8a99;
    --xui-gray-600: #657482;
    --xui-gray-650: #5b6775;
    --xui-gray-700: #556a7f;
    --xui-gray-750: #3d4f61;
    --xui-gray-800: #263341;
    --xui-gray-850: #18212b;
    --xui-gray-875: #111820;
    --xui-gray-900: #0b0f14;
    --xui-gray-950: #070a0e;

    --xui-blue-400: #60a5fa;
    --xui-blue-600: #2563eb;
    --xui-blue-700: #1d4ed8;

    --xui-red-400: #f87171;
    --xui-red-700: #b91c1c;

    --xui-green-400: #4ade80;
    --xui-green-700: #15803d;

    --xui-amber-400: #fbbf24;
    --xui-amber-700: #a16207;

    /* Reference spacing */
    --xui-space-0: 0;
    --xui-space-1: 0.25rem;
    --xui-space-2: 0.5rem;
    --xui-space-3: 0.75rem;
    --xui-space-4: 1rem;
    --xui-space-6: 1.5rem;
    --xui-space-8: 2rem;

    /* Reference radii */
    --xui-radius-xs: 0.25rem;
    --xui-radius-sm: 0.375rem;
    --xui-radius-md: 0.5rem;
    --xui-radius-lg: 0.75rem;

    /* Reference type scale */
    --xui-font-size-xs: 0.6875rem;
    --xui-font-size-sm: 0.75rem;
    --xui-font-size-md: 0.8125rem;
    --xui-font-size-lg: 0.9375rem;
    --xui-font-size-xl: 1.125rem;
    --xui-line-height-tight: 1.2;
    --xui-line-height-normal: 1.45;

    /* Typography contract */
    --xui-font-sans: ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
    --xui-font-mono: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace;
    --xui-font-variant-numeric: tabular-nums;

    /* Motion contract */
    --xui-duration-fast: 120ms;
    --xui-duration-normal: 180ms;
    --xui-duration-slow: 240ms;
    --xui-ease-standard: cubic-bezier(0.2, 0, 0, 1);
    --xui-ease-decelerate: cubic-bezier(0, 0, 0.2, 1);
    --xui-ease-accelerate: cubic-bezier(0.4, 0, 1, 1);
  }

  /*
   * Density controls physical control height. Size (xs / sm / md / lg) is a
   * component concept; density decides how large that size is on screen.
   */
  :where(:root:not([data-xui-density])),
  [data-xui-density='compact'] {
    --xui-control-height-xs: 1.25rem;
    --xui-control-height-sm: 1.5rem;
    --xui-control-height-md: 1.75rem;
    --xui-control-height-lg: 2rem;
  }

  [data-xui-density='default'] {
    --xui-control-height-xs: 1.5rem;
    --xui-control-height-sm: 1.75rem;
    --xui-control-height-md: 2rem;
    --xui-control-height-lg: 2.25rem;
  }

  [data-xui-density='comfortable'] {
    --xui-control-height-xs: 1.75rem;
    --xui-control-height-sm: 2rem;
    --xui-control-height-md: 2.25rem;
    --xui-control-height-lg: 2.5rem;
  }
}
```

- [ ] **Step 4: Run the test to verify it passes**

```bash
pnpm test tests/architecture/reference-tokens.test.ts
```

Expected: PASS (5 tests).

- [ ] **Step 5: Commit**

```bash
git add packages/theme/src/tokens.css tests/architecture/css-tokens.ts tests/architecture/reference-tokens.test.ts
git -c user.name='xunserver' -c user.email='16137311+xunserver@users.noreply.github.com' commit -m "feat(theme): add reference and shared design tokens" -m "Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 2: Trading-dark / trading-light semantic themes and palette ADR

**Files:**
- Create: `tests/architecture/theme-semantics.test.ts`
- Create: `tests/architecture/palette-contrast.test.ts`
- Modify: `packages/theme/src/trading-dark.css`
- Modify: `packages/theme/src/trading-light.css`
- Create: `docs/adr/DS-001-trading-palette.md`
- Test: `tests/architecture/theme-semantics.test.ts`, `tests/architecture/palette-contrast.test.ts`

**Interfaces:**
- Consumes: `tokens.css` reference and shared tokens from Task 1; `css-tokens.ts` helpers.
- Produces: semantic contract in both themes — `--xui-background`, `--xui-foreground`, `--xui-surface`, `--xui-surface-raised`, `--xui-surface-sunken`, `--xui-muted`, `--xui-muted-foreground`, `--xui-border`, `--xui-border-strong`, `--xui-primary`, `--xui-primary-foreground`, `--xui-danger`, `--xui-success`, `--xui-warning`, `--xui-info`, `--xui-focus-ring`, `--xui-shadow-floating`, `--xui-shadow-modal`, `--xui-radius-control`, `--xui-radius-surface`, `--xui-radius-overlay`. `trading-dark.css` is also the no-attribute default via `:where(:root:not([data-xui-theme]))`.

- [ ] **Step 1: Write the failing tests**

Create `tests/architecture/theme-semantics.test.ts`:

```ts
import { describe, expect, it } from 'vitest'
import { readCss, stripCssComments, themeTokens } from './css-tokens.ts'

const required = [
  '--xui-background',
  '--xui-foreground',
  '--xui-surface',
  '--xui-surface-raised',
  '--xui-surface-sunken',
  '--xui-muted',
  '--xui-muted-foreground',
  '--xui-border',
  '--xui-border-strong',
  '--xui-primary',
  '--xui-primary-foreground',
  '--xui-danger',
  '--xui-success',
  '--xui-warning',
  '--xui-info',
  '--xui-focus-ring',
  '--xui-shadow-floating',
  '--xui-shadow-modal',
  '--xui-radius-control',
  '--xui-radius-surface',
  '--xui-radius-overlay',
]

describe.each([
  ['trading-dark', 'dark'],
  ['trading-light', 'light'],
])('%s theme', (theme, colorScheme) => {
  const css = readCss(`packages/theme/src/${theme}.css`)
  const tokens = themeTokens(`packages/theme/src/${theme}.css`, `[data-xui-theme='${theme}']`)

  it('defines the complete semantic token contract', () => {
    for (const name of required) {
      expect(tokens.has(name), name).toBe(true)
    }
  })

  it('maps semantic values through reference tokens', () => {
    expect(tokens.get('--xui-background')).toMatch(/^var\(--xui-/)
    expect(tokens.get('--xui-foreground')).toMatch(/^var\(--xui-/)
  })

  it('sets color-scheme and imports shared tokens', () => {
    expect(css).toContain('@import "./tokens.css";')
    expect(stripCssComments(css)).toContain(`color-scheme: ${colorScheme};`)
  })

  it('does not use !important or global element styling', () => {
    const clean = stripCssComments(css)
    expect(clean).not.toContain('!important')
    expect(clean).not.toMatch(/(^|\})\s*(body|button|input|table|\*)\s*\{/m)
  })
})

describe('theme scoping', () => {
  it('applies trading-dark when no theme attribute is present', () => {
    expect(readCss('packages/theme/src/trading-dark.css')).toContain(
      ':where(:root:not([data-xui-theme]))',
    )
  })
})
```

Create `tests/architecture/palette-contrast.test.ts`:

```ts
import { describe, expect, it } from 'vitest'
import { contrastRatio, parseCustomProperties, readCss, resolveToken, themeTokens } from './css-tokens.ts'

const reference = parseCustomProperties(readCss('packages/theme/src/tokens.css'))

const textPairs: Array<[string, string]> = [
  ['--xui-foreground', '--xui-background'],
  ['--xui-foreground', '--xui-surface'],
  ['--xui-foreground', '--xui-surface-raised'],
  ['--xui-muted-foreground', '--xui-background'],
  ['--xui-muted-foreground', '--xui-muted'],
  ['--xui-muted-foreground', '--xui-surface'],
  ['--xui-primary-foreground', '--xui-primary'],
  ['--xui-danger', '--xui-background'],
  ['--xui-danger', '--xui-surface'],
  ['--xui-success', '--xui-background'],
  ['--xui-success', '--xui-surface'],
  ['--xui-warning', '--xui-background'],
  ['--xui-warning', '--xui-surface'],
  ['--xui-info', '--xui-background'],
  ['--xui-info', '--xui-surface'],
]

const uiPairs: Array<[string, string]> = [
  ['--xui-border', '--xui-background'],
  ['--xui-border', '--xui-surface'],
  ['--xui-border-strong', '--xui-background'],
  ['--xui-focus-ring', '--xui-background'],
]

describe.each(['trading-dark', 'trading-light'])('%s palette contrast', (theme) => {
  const tokens = themeTokens(`packages/theme/src/${theme}.css`, `[data-xui-theme='${theme}']`)
  const value = (name: string) => resolveToken(name, tokens, reference)

  it.each(textPairs)('%s on %s meets WCAG AA text contrast', (foreground, background) => {
    expect(contrastRatio(value(foreground), value(background))).toBeGreaterThanOrEqual(4.5)
  })

  it.each(uiPairs)('%s on %s meets WCAG non-text contrast', (foreground, background) => {
    expect(contrastRatio(value(foreground), value(background))).toBeGreaterThanOrEqual(3)
  })
})

describe('palette ADR', () => {
  it('records the normative trading-dark / trading-light decision', () => {
    const adr = readCss('docs/adr/DS-001-trading-palette.md')
    expect(adr).toContain('DS-001')
    expect(adr).toContain('trading-dark')
    expect(adr).toContain('trading-light')
    expect(adr).toMatch(/4\.5:1/)
  })
})
```

- [ ] **Step 2: Run the tests to verify they fail**

```bash
pnpm test tests/architecture/theme-semantics.test.ts tests/architecture/palette-contrast.test.ts
```

Expected: FAIL because the theme files still contain only comments and the ADR does not exist.

- [ ] **Step 3: Write the minimal implementation**

Replace `packages/theme/src/trading-dark.css` with:

```css
@import "./tokens.css";

/*
 * Default XUI theme: trading-dark.
 * Default density: compact (declared by tokens.css).
 *
 * Applications opt in with data-xui-theme="trading-dark"; when no theme
 * attribute is present this file also supplies the default dark values.
 */
@layer xui.tokens {
  :where(:root:not([data-xui-theme])),
  [data-xui-theme='trading-dark'] {
    color-scheme: dark;

    --xui-background: var(--xui-gray-900);
    --xui-foreground: var(--xui-gray-100);
    --xui-surface: var(--xui-gray-875);
    --xui-surface-raised: var(--xui-gray-850);
    --xui-surface-sunken: var(--xui-gray-950);
    --xui-muted: var(--xui-gray-800);
    --xui-muted-foreground: var(--xui-gray-400);
    --xui-border: var(--xui-gray-700);
    --xui-border-strong: var(--xui-gray-500);
    --xui-primary: var(--xui-blue-600);
    --xui-primary-foreground: var(--xui-gray-0);
    --xui-danger: var(--xui-red-400);
    --xui-success: var(--xui-green-400);
    --xui-warning: var(--xui-amber-400);
    --xui-info: var(--xui-blue-400);
    --xui-focus-ring: var(--xui-blue-400);
    --xui-shadow-floating: 0 8px 24px rgb(0 0 0 / 0.45);
    --xui-shadow-modal: 0 24px 64px rgb(0 0 0 / 0.6);
    --xui-radius-control: var(--xui-radius-sm);
    --xui-radius-surface: var(--xui-radius-md);
    --xui-radius-overlay: var(--xui-radius-lg);
  }
}
```

Replace `packages/theme/src/trading-light.css` with:

```css
@import "./tokens.css";

/*
 * Official light companion to trading-dark. Applications opt in with
 * data-xui-theme="trading-light"; importing this file does not change the
 * default dark theme.
 */
@layer xui.tokens {
  [data-xui-theme='trading-light'] {
    color-scheme: light;

    --xui-background: var(--xui-gray-50);
    --xui-foreground: var(--xui-gray-900);
    --xui-surface: var(--xui-gray-0);
    --xui-surface-raised: var(--xui-gray-0);
    --xui-surface-sunken: var(--xui-gray-100);
    --xui-muted: var(--xui-gray-100);
    --xui-muted-foreground: var(--xui-gray-650);
    --xui-border: var(--xui-gray-500);
    --xui-border-strong: var(--xui-gray-600);
    --xui-primary: var(--xui-blue-700);
    --xui-primary-foreground: var(--xui-gray-0);
    --xui-danger: var(--xui-red-700);
    --xui-success: var(--xui-green-700);
    --xui-warning: var(--xui-amber-700);
    --xui-info: var(--xui-blue-700);
    --xui-focus-ring: var(--xui-blue-600);
    --xui-shadow-floating: 0 8px 24px rgb(15 23 32 / 0.12);
    --xui-shadow-modal: 0 24px 64px rgb(15 23 32 / 0.2);
    --xui-radius-control: var(--xui-radius-sm);
    --xui-radius-surface: var(--xui-radius-md);
    --xui-radius-overlay: var(--xui-radius-lg);
  }
}
```

Create the ADR directory first, then create `docs/adr/DS-001-trading-palette.md` with the exact decision and measured ratios:

```bash
mkdir -p docs/adr
```

```md
# DS-001 — Trading dark and light palette

- **Status:** Accepted (Phase 1)
- **Date:** 2026-12-06
- **Spec:** `docs/architecture.md` §§4, 5, 7, 8, 55; Phase 1 scope.
- **Supersedes:** none

## Context

The architecture freeze names semantic token roles but deliberately does not
fix RGB values. Phase 1 must ship a concrete trading-dark (default) and
trading-light palette so later components can consume a real public theme
contract. This ADR makes those values normative until a later DS-* ADR
supersedes them.

## Decision

XUI ships a reference palette in `@xui/theme/tokens.css` and maps it into the
semantic contract in `@xui/theme/trading-dark.css` and
`@xui/theme/trading-light.css`. Applications consume semantic names, never
reference names. Theme selection is CSS-only through `data-xui-theme`.

### Defaults

- Default theme: `trading-dark`
- Default density: `compact`
- `trading-dark` is also the no-attribute default through
  `:where(:root:not([data-xui-theme]))`.
- `trading-light` is opt-in through `data-xui-theme="trading-light"`.

### Semantic values

| Semantic token | trading-dark | trading-light |
| --- | --- | --- |
| `background` | `#0b0f14` | `#f7f9fb` |
| `foreground` | `#eef2f6` | `#0b0f14` |
| `surface` | `#111820` | `#ffffff` |
| `surface-raised` | `#18212b` | `#ffffff` |
| `surface-sunken` | `#070a0e` | `#eef2f6` |
| `muted` | `#263341` | `#eef2f6` |
| `muted-foreground` | `#9aa7b4` | `#5b6775` |
| `border` | `#556a7f` | `#7b8a99` |
| `border-strong` | `#7b8a99` | `#657482` |
| `primary` | `#2563eb` | `#1d4ed8` |
| `primary-foreground` | `#ffffff` | `#ffffff` |
| `danger` | `#f87171` | `#b91c1c` |
| `success` | `#4ade80` | `#15803d` |
| `warning` | `#fbbf24` | `#a16207` |
| `info` | `#60a5fa` | `#1d4ed8` |
| `focus-ring` | `#60a5fa` | `#2563eb` |

Status colors (`danger`, `success`, `warning`, `info`, and the optional domain
colors) are specified as accent / foreground colors on theme surfaces.
Components that use them as solid fills must pair them with a foreground that
meets contrast; Phase 3 owns that component decision.

### Measured contrast

All text pairs meet WCAG AA (4.5:1). Border and focus-ring pairs meet WCAG
non-text contrast (3:1). Measured with the WCAG relative-luminance formula:

| Pair | trading-dark | trading-light |
| --- | --- | --- |
| foreground / background | 17.08:1 | 18.21:1 |
| foreground / surface | 15.88:1 | 19.22:1 |
| muted-foreground / background | 7.83:1 | 5.46:1 |
| muted-foreground / muted | 5.24:1 | 5.13:1 |
| primary-foreground / primary | 5.17:1 | 6.70:1 |
| danger / background | 6.95:1 | 6.13:1 |
| success / background | 11.03:1 | 4.75:1 |
| warning / background | 11.51:1 | 4.66:1 |
| info / background | 7.56:1 | 6.35:1 |
| border / background | 3.44:1 | 3.35:1 |
| border / surface | 3.19:1 | 3.54:1 |
| focus-ring / background | 7.56:1 | 4.90:1 |

## Consequences

- Later components must consume semantic tokens only. README and tests enforce
  that reference tokens are internal inputs.
- A company theme must supply the complete semantic set; it is not required to
  import trading-dark or trading-light.
- Changing a value in this table is a public theme-contract change and needs a
  changeset plus a superseding DS-* ADR.
```

- [ ] **Step 4: Run the tests to verify they pass**

```bash
pnpm test tests/architecture/theme-semantics.test.ts tests/architecture/palette-contrast.test.ts
```

Expected: PASS. The contrast test proves every shipped value meets the stated threshold.

- [ ] **Step 5: Commit**

```bash
git add packages/theme/src/trading-dark.css packages/theme/src/trading-light.css docs/adr/DS-001-trading-palette.md tests/architecture/theme-semantics.test.ts tests/architecture/palette-contrast.test.ts
git -c user.name='xunserver' -c user.email='16137311+xunserver@users.noreply.github.com' commit -m "feat(theme): add trading-dark and trading-light semantic themes" -m "Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 3: CSS layer order and layer-precedence probe

**Files:**
- Create: `tests/architecture/css-layers.test.ts`
- Modify: `packages/react/src/styles.css`
- Test: `tests/architecture/css-layers.test.ts`

**Interfaces:**
- Consumes: theme CSS from Task 2; fixture CSS import order.
- Produces: `@layer theme, base, xui.tokens, xui.base, xui.components;` in both `packages/react/src/styles.css` and `packages/theme/src/tokens.css`; `.xui-layer-probe` inside `@layer xui.components`; fixtures import XUI CSS before Tailwind.

- [ ] **Step 1: Write the failing test**

Create `tests/architecture/css-layers.test.ts`:

```ts
import { describe, expect, it } from 'vitest'
import { readCss, stripCssComments } from './css-tokens.ts'

const layerOrder = '@layer theme, base, xui.tokens, xui.base, xui.components;'

describe('CSS layers', () => {
  it('declares Tailwind theme/base before the XUI layers and leaves utilities last', () => {
    for (const file of ['packages/react/src/styles.css', 'packages/theme/src/tokens.css']) {
      const css = readCss(file)
      expect(css).toContain(layerOrder)
      expect(css.indexOf('theme, base')).toBeLessThan(css.indexOf('xui.components'))
      // Tailwind's utilities layer must stay unregistered here so it is
      // appended after the XUI layers and can override XUI defaults. Check
      // only the layer statement so prose in comments cannot match.
      const declaration = stripCssComments(css).match(/@layer[^;{}]+;/)?.[0] ?? ''
      expect(declaration).not.toContain('utilities')
    }
  })

  it('puts the layer probe in the component layer', () => {
    const css = readCss('packages/react/src/styles.css')
    expect(css).toContain('@layer xui.components')
    expect(css).toContain('.xui-layer-probe')
  })

  it('does not use !important or global element styling in XUI CSS', () => {
    const css = [
      readCss('packages/theme/src/tokens.css'),
      readCss('packages/theme/src/trading-dark.css'),
      readCss('packages/theme/src/trading-light.css'),
      readCss('packages/react/src/styles.css'),
      readCss('packages/tailwind/src/index.css'),
    ]
      .map(stripCssComments)
      .join('\n')

    expect(css).not.toContain('!important')
    for (const selector of ['body', 'button', 'input', 'table', '\\*']) {
      expect(css).not.toMatch(new RegExp(`(^|\\})\\s*${selector}\\s*\\{`, 'm'))
    }
  })

  it('imports XUI CSS before Tailwind in the Tailwind fixture', () => {
    const css = readCss('fixtures/vite-react/src/index.css')
    const tailwind = css.indexOf('@import "tailwindcss"')
    expect(tailwind).toBeGreaterThan(-1)
    expect(css.indexOf('@xui/theme/trading-dark.css')).toBeLessThan(tailwind)
    expect(css.indexOf('@xui/react/styles.css')).toBeLessThan(tailwind)
  })
})
```

- [ ] **Step 2: Run the test to verify it fails**

```bash
pnpm test tests/architecture/css-layers.test.ts
```

Expected: FAIL because `packages/react/src/styles.css` contains only a comment and the Tailwind fixture imports `tailwindcss` first.

- [ ] **Step 3: Write the minimal implementation**

Replace `packages/react/src/styles.css` with:

```css
/*
 * XUI core CSS.
 *
 * The first @layer statement in the application's CSS entry establishes the
 * global layer order. Tailwind's `theme` and `base` layers are pre-registered
 * ahead of the XUI layers so preflight sorts before XUI component rules,
 * while Tailwind's `utilities` layer still sorts after them and overrides XUI
 * defaults. Component structural rules land with the components that own them.
 */
@layer theme, base, xui.tokens, xui.base, xui.components;

@layer xui.components {
  /*
   * Layer-precedence probe. It is intentionally the only rule until Phase 3:
   * the browser test proves Tailwind preflight no longer resets its padding
   * and that a utility in the utilities layer wins over this color default.
   */
  .xui-layer-probe {
    color: rgb(255 0 0);
    padding: 13px;
  }
}
```

Update `fixtures/vite-react/src/index.css` (the architecture test reads it; the full fixture work continues in Task 6):

```css
@import "@xui/theme/trading-dark.css";
@import "@xui/theme/trading-light.css";
@import "@xui/react/styles.css";
@import "tailwindcss";
```

- [ ] **Step 4: Run the test to verify it passes**

```bash
pnpm test tests/architecture/css-layers.test.ts
```

Expected: PASS (4 tests).

- [ ] **Step 5: Commit**

```bash
git add packages/react/src/styles.css fixtures/vite-react/src/index.css tests/architecture/css-layers.test.ts
git -c user.name='xunserver' -c user.email='16137311+xunserver@users.noreply.github.com' commit -m "feat(css): declare XUI cascade layers before Tailwind" -m "Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 4: Namespaced Tailwind v4 bridge

**Files:**
- Create: `tests/architecture/tailwind-bridge.test.ts`
- Modify: `packages/tailwind/src/index.css`
- Test: `tests/architecture/tailwind-bridge.test.ts`

**Interfaces:**
- Consumes: semantic tokens from Task 2.
- Produces: `@theme inline` mappings `--color-xui-*`, `--radius-xui-*`, `--shadow-xui-*`, `--font-xui-*`. No generic `--color-primary` / `--color-muted` / `--color-background` / `--color-foreground` / `--color-border`. No domain tokens. `@xui/react` remains independent.

- [ ] **Step 1: Write the failing test**

Create `tests/architecture/tailwind-bridge.test.ts`:

```ts
import { describe, expect, it } from 'vitest'
import { readRepoJson } from './helpers.ts'
import { readCss } from './css-tokens.ts'

type Pkg = {
  dependencies?: Record<string, string>
  peerDependencies?: Record<string, string>
  peerDependenciesMeta?: Record<string, { optional?: boolean }>
}

const semanticColors = [
  'background',
  'foreground',
  'surface',
  'surface-raised',
  'surface-sunken',
  'muted',
  'muted-foreground',
  'border',
  'border-strong',
  'primary',
  'primary-foreground',
  'danger',
  'success',
  'warning',
  'info',
  'focus-ring',
]

describe('@xui/tailwind bridge', () => {
  const css = readCss('packages/tailwind/src/index.css')

  it('uses a Tailwind v4 @theme inline block', () => {
    expect(css).toContain('@theme inline')
  })

  it('maps the semantic color contract under the xui namespace', () => {
    for (const name of semanticColors) {
      expect(css).toContain(`--color-xui-${name}: var(--xui-${name});`)
    }
  })

  it('maps the semantic radius, shadow, and typography contracts', () => {
    for (const name of ['control', 'surface', 'overlay']) {
      expect(css).toContain(`--radius-xui-${name}: var(--xui-radius-${name});`)
    }
    for (const name of ['floating', 'modal']) {
      expect(css).toContain(`--shadow-xui-${name}: var(--xui-shadow-${name});`)
    }
    expect(css).toContain('--font-xui-sans: var(--xui-font-sans);')
    expect(css).toContain('--font-xui-mono: var(--xui-font-mono);')
  })

  it('does not claim generic Tailwind names or domain tokens', () => {
    expect(css).not.toMatch(/--color-(primary|muted|background|foreground|border)\s*:/)
    expect(css).not.toMatch(
      /--(?:color|radius|shadow|font)-xui-(?:market-up|market-down|profit|loss|buy|sell|bid|ask)\s*:/,
    )
  })

  it('keeps @xui/tailwind optional for @xui/react', () => {
    const react = readRepoJson<Pkg>('packages/react/package.json')
    expect(react.dependencies?.['@xui/tailwind']).toBeUndefined()
    expect(react.peerDependencies?.['@xui/tailwind']).toBeUndefined()

    const tailwind = readRepoJson<Pkg>('packages/tailwind/package.json')
    expect(tailwind.peerDependencies?.tailwindcss).toBe('^4.0.0')
    expect(tailwind.peerDependenciesMeta?.tailwindcss?.optional).toBe(true)
  })
})
```

- [ ] **Step 2: Run the test to verify it fails**

```bash
pnpm test tests/architecture/tailwind-bridge.test.ts
```

Expected: FAIL because `packages/tailwind/src/index.css` contains only a comment inside an empty `@theme inline` block.

- [ ] **Step 3: Write the minimal implementation**

Replace `packages/tailwind/src/index.css` with:

```css
/*
 * Optional Tailwind CSS v4 bridge for the XUI semantic token contract.
 *
 * Every utility is namespaced with xui-. XUI never claims generic names such
 * as bg-primary or text-muted; applications may add their own alias mappings.
 *
 * Import order: import XUI theme and component CSS before tailwindcss so the
 * XUI @layer statement is registered before Tailwind's utilities layer.
 */
@theme inline {
  --color-xui-background: var(--xui-background);
  --color-xui-foreground: var(--xui-foreground);

  --color-xui-surface: var(--xui-surface);
  --color-xui-surface-raised: var(--xui-surface-raised);
  --color-xui-surface-sunken: var(--xui-surface-sunken);

  --color-xui-muted: var(--xui-muted);
  --color-xui-muted-foreground: var(--xui-muted-foreground);

  --color-xui-border: var(--xui-border);
  --color-xui-border-strong: var(--xui-border-strong);

  --color-xui-primary: var(--xui-primary);
  --color-xui-primary-foreground: var(--xui-primary-foreground);

  --color-xui-danger: var(--xui-danger);
  --color-xui-success: var(--xui-success);
  --color-xui-warning: var(--xui-warning);
  --color-xui-info: var(--xui-info);

  --color-xui-focus-ring: var(--xui-focus-ring);

  --radius-xui-control: var(--xui-radius-control);
  --radius-xui-surface: var(--xui-radius-surface);
  --radius-xui-overlay: var(--xui-radius-overlay);

  --shadow-xui-floating: var(--xui-shadow-floating);
  --shadow-xui-modal: var(--xui-shadow-modal);

  --font-xui-sans: var(--xui-font-sans);
  --font-xui-mono: var(--xui-font-mono);
}
```

- [ ] **Step 4: Run the test to verify it passes**

```bash
pnpm test tests/architecture/tailwind-bridge.test.ts
```

Expected: PASS (5 tests).

- [ ] **Step 5: Commit**

```bash
git add packages/tailwind/src/index.css tests/architecture/tailwind-bridge.test.ts
git -c user.name='xunserver' -c user.email='16137311+xunserver@users.noreply.github.com' commit -m "feat(tailwind): add namespaced semantic token bridge" -m "Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 5: Domain tokens stay in official trading themes

**Files:**
- Create: `tests/architecture/domain-token-isolation.test.ts`
- Modify: `packages/theme/src/trading-dark.css`
- Modify: `packages/theme/src/trading-light.css`
- Test: `tests/architecture/domain-token-isolation.test.ts`

**Interfaces:**
- Consumes: Task 2 themes and Task 3 styles.
- Produces: `--xui-market-up`, `--xui-market-down`, `--xui-profit`, `--xui-loss`, `--xui-buy`, `--xui-sell`, `--xui-bid`, `--xui-ask` in both trading themes only. Core CSS/JS never mentions them.

- [ ] **Step 1: Write the failing test**

Create `tests/architecture/domain-token-isolation.test.ts`:

```ts
import { readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { repoRoot } from './helpers.ts'
import { themeTokens } from './css-tokens.ts'

const domainTokens = [
  'market-up',
  'market-down',
  'profit',
  'loss',
  'buy',
  'sell',
  'bid',
  'ask',
]

function walk(directory: string): string[] {
  const files: string[] = []
  for (const name of readdirSync(directory)) {
    const full = path.join(directory, name)
    if (statSync(full).isDirectory()) {
      files.push(...walk(full))
    } else if (/\.(?:css|ts|tsx|js)$/.test(name)) {
      files.push(full)
    }
  }
  return files
}

describe('domain token isolation', () => {
  it('defines every optional domain token in both official trading themes', () => {
    for (const theme of ['trading-dark', 'trading-light']) {
      const tokens = themeTokens(`packages/theme/src/${theme}.css`, `[data-xui-theme='${theme}']`)
      for (const name of domainTokens) {
        expect(tokens.has(`--xui-${name}`), `${theme} ${name}`).toBe(true)
      }
    }
  })

  it('never mentions domain tokens in Core CSS or JS', () => {
    const roots = [
      path.join(repoRoot(), 'packages/react/src'),
      path.join(repoRoot(), 'packages/tailwind/src'),
      path.join(repoRoot(), 'packages/theme/src/tokens.css'),
    ]
    const hits: string[] = []
    for (const root of roots) {
      const files = statSync(root).isDirectory() ? walk(root) : [root]
      for (const file of files) {
        const source = readFileSync(file, 'utf8')
        for (const name of domainTokens) {
          if (source.includes(`--xui-${name}`)) {
            hits.push(`${path.relative(repoRoot(), file)} mentions --xui-${name}`)
          }
        }
      }
    }
    expect(hits).toEqual([])
  })
})
```

- [ ] **Step 2: Run the test to verify it fails**

```bash
pnpm test tests/architecture/domain-token-isolation.test.ts
```

Expected: FAIL with missing `--xui-market-up` (and the other domain tokens) in both theme files.

- [ ] **Step 3: Write the minimal implementation**

Append the domain token block inside the existing `@layer xui.tokens` block, immediately after `--xui-radius-overlay`, in `packages/theme/src/trading-dark.css`:

```css
    /*
     * Optional trading domain tokens. Core components must not read these.
     * BUY/SELL/BID/ASK are market vocabulary, not Core component variants.
     */
    --xui-market-up: var(--xui-green-400);
    --xui-market-down: var(--xui-red-400);
    --xui-profit: var(--xui-green-400);
    --xui-loss: var(--xui-red-400);
    --xui-buy: var(--xui-blue-400);
    --xui-sell: var(--xui-red-400);
    --xui-bid: var(--xui-blue-400);
    --xui-ask: var(--xui-red-400);
```

Append the same block (with light reference values) inside the existing `@layer xui.tokens` block, immediately after `--xui-radius-overlay`, in `packages/theme/src/trading-light.css`:

```css
    /*
     * Optional trading domain tokens. Core components must not read these.
     * BUY/SELL/BID/ASK are market vocabulary, not Core component variants.
     */
    --xui-market-up: var(--xui-green-700);
    --xui-market-down: var(--xui-red-700);
    --xui-profit: var(--xui-green-700);
    --xui-loss: var(--xui-red-700);
    --xui-buy: var(--xui-blue-700);
    --xui-sell: var(--xui-red-700);
    --xui-bid: var(--xui-blue-700);
    --xui-ask: var(--xui-red-700);
```

- [ ] **Step 4: Run the test to verify it passes**

```bash
pnpm test tests/architecture/domain-token-isolation.test.ts
```

Expected: PASS (2 tests).

- [ ] **Step 5: Commit**

```bash
git add packages/theme/src/trading-dark.css packages/theme/src/trading-light.css tests/architecture/domain-token-isolation.test.ts
git -c user.name='xunserver' -c user.email='16137311+xunserver@users.noreply.github.com' commit -m "feat(theme): add isolated optional trading domain tokens" -m "Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 6: Fixtures and browser proof of scoping, themes, and layers

**Files:**
- Modify: `tests/architecture/fixtures-vite.test.ts`
- Modify: `tests/architecture/fixtures-company-theme.test.ts`
- Modify: `tests/architecture/fixtures-next-rsc.test.ts`
- Create: `tests/browser/theme.spec.ts`
- Modify: `fixtures/vite-react/package.json`
- Modify: `fixtures/vite-react/src/index.css`
- Modify: `fixtures/vite-react/src/App.tsx`
- Modify: `fixtures/no-tailwind/src/App.tsx`
- Modify: `fixtures/company-theme/package.json`
- Modify: `fixtures/company-theme/src/index.css`
- Modify: `fixtures/company-theme/src/company-theme.css`
- Modify: `fixtures/company-theme/src/App.tsx`
- Modify: `fixtures/next-rsc/app/layout.tsx`
- Test: architecture fixture tests + `tests/browser/theme.spec.ts`

**Interfaces:**
- Consumes: theme CSS, bridge, layers, and domain isolation from Tasks 1–5.
- Produces: four fixture pages that prove (a) nested `data-xui-theme` / `data-xui-density` change computed variables, (b) Tailwind utilities override the XUI component layer, (c) `no-tailwind` has no Tailwind utility CSS, (d) `company-theme` replaces the official trading themes, (e) `next-rsc` loads theme CSS from a server layout.

- [ ] **Step 1: Update the failing architecture fixture tests and add the browser spec**

Replace `tests/architecture/fixtures-vite.test.ts` with:

```ts
import { describe, expect, it } from 'vitest'
import { readRepoJson, readRepoText } from './helpers.ts'

type Pkg = {
  name: string
  private: boolean
  dependencies?: Record<string, string>
  devDependencies?: Record<string, string>
  scripts: Record<string, string>
}

describe('vite fixtures', () => {
  it('vite-react uses the official theme, XUI CSS, Tailwind v4, and the bridge', () => {
    const pkg = readRepoJson<Pkg>('fixtures/vite-react/package.json')
    expect(pkg.name).toBe('@xui/fixture-vite-react')
    expect(pkg.private).toBe(true)
    expect(pkg.dependencies?.['@xui/react']).toBe('workspace:*')
    expect(pkg.dependencies?.['@xui/theme']).toBe('workspace:*')
    expect(pkg.dependencies?.['@xui/tailwind']).toBe('workspace:*')
    expect(pkg.dependencies?.tailwindcss).toBe('4.3.3')
    expect(pkg.scripts.preview).toContain('--port 4173')

    const css = readRepoText('fixtures/vite-react/src/index.css')
    expect(css).toContain('@import "@xui/theme/trading-dark.css"')
    expect(css).toContain('@import "@xui/theme/trading-light.css"')
    expect(css).toContain('@import "@xui/react/styles.css"')
    expect(css).toContain('@import "tailwindcss"')
    expect(css).toContain('@import "@xui/tailwind"')
    expect(css.indexOf('@xui/theme/trading-dark.css')).toBeLessThan(
      css.indexOf('@import "tailwindcss"'),
    )
    expect(css.indexOf('@xui/react/styles.css')).toBeLessThan(
      css.indexOf('@import "tailwindcss"'),
    )

    const app = readRepoText('fixtures/vite-react/src/App.tsx')
    expect(app).toContain('data-xui-theme="trading-dark"')
    expect(app).toContain('data-xui-density="compact"')
    expect(app).toContain('data-testid="theme-scope"')
    expect(app).toContain('data-xui-theme="trading-light"')
    expect(app).toContain('data-xui-density="comfortable"')
    expect(app).toContain('data-testid="nested-scope"')
    expect(app).toContain('xui-layer-probe')
    expect(app).toContain('bg-xui-surface')
    expect(app).toContain('text-xui-foreground')
    expect(app).toContain('XUI vite-react fixture')
  })

  it('no-tailwind works without Tailwind packages', () => {
    const pkg = readRepoJson<Pkg>('fixtures/no-tailwind/package.json')
    expect(pkg.name).toBe('@xui/fixture-no-tailwind')
    expect(pkg.private).toBe(true)
    expect(pkg.dependencies?.tailwindcss).toBeUndefined()
    expect(pkg.devDependencies?.tailwindcss).toBeUndefined()
    expect(pkg.dependencies?.['@xui/tailwind']).toBeUndefined()
    expect(pkg.devDependencies?.['@xui/tailwind']).toBeUndefined()
    expect(pkg.scripts.preview).toContain('--port 4174')

    const css = readRepoText('fixtures/no-tailwind/src/index.css')
    expect(css).not.toContain('tailwindcss')
    expect(css).toContain('@import "@xui/theme/trading-dark.css"')
    expect(css).toContain('@import "@xui/react/styles.css"')

    const app = readRepoText('fixtures/no-tailwind/src/App.tsx')
    expect(app).toContain('XUI no-tailwind fixture')
    expect(app).toContain('data-testid="theme-scope"')
    expect(app).toContain('data-testid="no-tailwind-probe"')
    expect(app).toContain('bg-xui-surface')
  })
})
```

Replace `tests/architecture/fixtures-company-theme.test.ts` with:

```ts
import { describe, expect, it } from 'vitest'
import { readRepoJson, readRepoText } from './helpers.ts'
import { parseCustomProperties } from './css-tokens.ts'

type Pkg = {
  name: string
  private: boolean
  dependencies?: Record<string, string>
  scripts: Record<string, string>
}

const required = [
  '--xui-background',
  '--xui-foreground',
  '--xui-surface',
  '--xui-surface-raised',
  '--xui-surface-sunken',
  '--xui-muted',
  '--xui-muted-foreground',
  '--xui-border',
  '--xui-border-strong',
  '--xui-primary',
  '--xui-primary-foreground',
  '--xui-danger',
  '--xui-success',
  '--xui-warning',
  '--xui-info',
  '--xui-focus-ring',
  '--xui-shadow-floating',
  '--xui-shadow-modal',
  '--xui-radius-control',
  '--xui-radius-surface',
  '--xui-radius-overlay',
]

describe('company-theme fixture', () => {
  it('replaces the official trading theme with a complete semantic set', () => {
    const pkg = readRepoJson<Pkg>('fixtures/company-theme/package.json')
    expect(pkg.name).toBe('@xui/fixture-company-theme')
    expect(pkg.private).toBe(true)
    expect(pkg.dependencies?.['@xui/react']).toBe('workspace:*')
    expect(pkg.dependencies?.['@xui/theme']).toBe('workspace:*')
    expect(pkg.scripts.preview).toContain('--port 4175')

    const css = readRepoText('fixtures/company-theme/src/index.css')
    expect(css).toContain('@import "@xui/theme/tokens.css"')
    expect(css).toContain('@import "@xui/react/styles.css"')
    expect(css).toContain('@import "./company-theme.css"')
    expect(css).not.toContain('trading-dark')
    expect(css).not.toContain('trading-light')

    const app = readRepoText('fixtures/company-theme/src/App.tsx')
    expect(app).toContain('data-xui-theme="company"')
    expect(app).toContain('data-testid="theme-scope"')
    expect(app).toContain('XUI company-theme fixture')

    const theme = readRepoText('fixtures/company-theme/src/company-theme.css')
    expect(theme).toContain("[data-xui-theme='company']")
    expect(theme).toContain('color-scheme: light')
    const tokens = parseCustomProperties(theme)
    for (const name of required) {
      expect(tokens.has(name), name).toBe(true)
    }
  })
})
```

Replace `tests/architecture/fixtures-next-rsc.test.ts` with:

```ts
import { describe, expect, it } from 'vitest'
import { readRepoJson, readRepoText } from './helpers.ts'

type Pkg = {
  name: string
  private: boolean
  dependencies?: Record<string, string>
  scripts: Record<string, string>
}

describe('next-rsc fixture', () => {
  it('is a server component page that imports XUI CSS and the React package', () => {
    const pkg = readRepoJson<Pkg>('fixtures/next-rsc/package.json')
    expect(pkg.name).toBe('@xui/fixture-next-rsc')
    expect(pkg.private).toBe(true)
    expect(pkg.dependencies?.next).toBe('15.5.25')
    expect(pkg.dependencies?.react).toBe('19.1.0')
    expect(pkg.dependencies?.['@xui/react']).toBe('workspace:*')
    expect(pkg.dependencies?.['@xui/theme']).toBe('workspace:*')
    expect(pkg.scripts.start).toContain('--port 3000')
    const page = readRepoText('fixtures/next-rsc/app/page.tsx')
    expect(page).not.toContain('use client')
    expect(page).toContain("from '@xui/react'")
    expect(page).toContain('XUI next-rsc fixture')
    const layout = readRepoText('fixtures/next-rsc/app/layout.tsx')
    expect(layout).toContain('data-xui-theme="trading-dark"')
    expect(layout).toContain('data-xui-density="compact"')
    expect(layout).toContain('data-testid="theme-scope"')
    const css = readRepoText('fixtures/next-rsc/app/globals.css')
    expect(css).toContain('@import "@xui/theme/trading-dark.css"')
    expect(css).toContain('@import "@xui/react/styles.css"')
  })
})
```

Create `tests/browser/theme.spec.ts`:

```ts
import { expect, test } from '@playwright/test'

const expected = {
  'vite-react': {
    background: '#0b0f14',
    foreground: '#eef2f6',
    controlHeightMd: '1.75rem',
    colorScheme: 'dark',
  },
  'no-tailwind': {
    background: '#0b0f14',
    foreground: '#eef2f6',
    controlHeightMd: '1.75rem',
    colorScheme: 'dark',
  },
  'company-theme': {
    background: '#f0fdfa',
    foreground: '#042f2e',
    controlHeightMd: '1.75rem',
    colorScheme: 'light',
  },
  'next-rsc': {
    background: '#0b0f14',
    foreground: '#eef2f6',
    controlHeightMd: '1.75rem',
    colorScheme: 'dark',
  },
} as const

test('theme scope exposes the semantic token contract', async ({ page }, testInfo) => {
  await page.goto('/')
  const values = await page.getByTestId('theme-scope').evaluate((element) => {
    const style = getComputedStyle(element)
    return {
      background: style.getPropertyValue('--xui-background').trim(),
      foreground: style.getPropertyValue('--xui-foreground').trim(),
      controlHeightMd: style.getPropertyValue('--xui-control-height-md').trim(),
      colorScheme: style.colorScheme,
    }
  })
  expect(values).toEqual(expected[testInfo.project.name as keyof typeof expected])
})

test('nested theme and density scopes change computed variables', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'vite-react', 'nested scopes are exercised by vite-react')
  await page.goto('/')

  const outer = await page.getByTestId('theme-scope').evaluate((element) => {
    const style = getComputedStyle(element)
    return {
      background: style.getPropertyValue('--xui-background').trim(),
      controlHeightMd: style.getPropertyValue('--xui-control-height-md').trim(),
    }
  })
  const inner = await page.getByTestId('nested-scope').evaluate((element) => {
    const style = getComputedStyle(element)
    return {
      background: style.getPropertyValue('--xui-background').trim(),
      controlHeightMd: style.getPropertyValue('--xui-control-height-md').trim(),
    }
  })

  expect(outer).toEqual({ background: '#0b0f14', controlHeightMd: '1.75rem' })
  expect(inner).toEqual({ background: '#f7f9fb', controlHeightMd: '2.25rem' })
})

test('Tailwind bridge utilities override the XUI component layer', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'vite-react', 'the Tailwind bridge is exercised by vite-react')
  await page.goto('/')

  const probe = await page.getByTestId('tailwind-probe').evaluate((element) => {
    const style = getComputedStyle(element)
    return { color: style.color, backgroundColor: style.backgroundColor, padding: style.padding }
  })

  // `.xui-layer-probe` sets red and 13px padding in @layer xui.components.
  // Tailwind preflight lives in `base`, which now sorts before the XUI
  // layers, so its `padding: 0` reset must lose. The utilities layer must
  // still win with the semantic color and surface.
  expect(probe.color).toBe('rgb(238, 242, 246)')
  expect(probe.backgroundColor).toBe('rgb(17, 24, 32)')
  expect(probe.padding).toBe('13px')
})

test('company theme replaces official trading values', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'company-theme', 'company theme is exercised by company-theme')
  await page.goto('/')

  const background = await page
    .getByTestId('theme-scope')
    .evaluate((element) => getComputedStyle(element).getPropertyValue('--xui-background').trim())

  expect(background).toBe('#f0fdfa')
  expect(background).not.toBe('#0b0f14')
  expect(background).not.toBe('#f7f9fb')
})

test('no-tailwind fixture has no Tailwind utility CSS', async ({ page }, testInfo) => {
  test.skip(
    testInfo.project.name !== 'no-tailwind',
    'the absent Tailwind utilities are exercised by no-tailwind',
  )
  await page.goto('/')

  const background = await page
    .getByTestId('no-tailwind-probe')
    .evaluate((element) => getComputedStyle(element).backgroundColor)

  expect(background).toBe('rgba(0, 0, 0, 0)')
})
```

- [ ] **Step 2: Run the tests to verify they fail**

```bash
pnpm test tests/architecture/fixtures-vite.test.ts tests/architecture/fixtures-company-theme.test.ts tests/architecture/fixtures-next-rsc.test.ts
pnpm exec playwright install chromium
pnpm test:browser
```

Expected: architecture tests FAIL on missing `@xui/tailwind`, missing `tokens.css` import, missing `data-testid`, and the company semantic set. Browser tests FAIL on missing scoped elements and utilities. If Chromium is already installed, the `playwright install` command is a no-op.

- [ ] **Step 3: Write the minimal implementation**

Modify `fixtures/vite-react/package.json` to add `@xui/tailwind`:

```json
  "dependencies": {
    "@xui/react": "workspace:*",
    "@xui/tailwind": "workspace:*",
    "@xui/theme": "workspace:*",
    "react": "19.1.0",
    "react-dom": "19.1.0",
    "tailwindcss": "4.3.3"
  },
```

Replace `fixtures/vite-react/src/index.css` with:

```css
@import "@xui/theme/trading-dark.css";
@import "@xui/theme/trading-light.css";
@import "@xui/react/styles.css";
@import "tailwindcss";
@import "@xui/tailwind";
```

Replace `fixtures/vite-react/src/App.tsx` with:

```tsx
export function App() {
  return (
    <div data-xui-theme="trading-dark" data-xui-density="compact" data-testid="theme-scope">
      <h1>XUI vite-react fixture</h1>
      <div
        data-xui-theme="trading-light"
        data-xui-density="comfortable"
        data-testid="nested-scope"
      >
        nested light / comfortable
      </div>
      <div
        className="xui-layer-probe bg-xui-surface text-xui-foreground"
        data-testid="tailwind-probe"
      >
        tailwind bridge and layer precedence
      </div>
    </div>
  )
}
```

Replace `fixtures/no-tailwind/src/App.tsx` with:

```tsx
export function App() {
  return (
    <div data-xui-theme="trading-dark" data-xui-density="compact" data-testid="theme-scope">
      <h1>XUI no-tailwind fixture</h1>
      <div className="bg-xui-surface" data-testid="no-tailwind-probe">
        no Tailwind utilities
      </div>
    </div>
  )
}
```

Modify `fixtures/company-theme/package.json` to add `@xui/theme`:

```json
  "dependencies": {
    "@xui/react": "workspace:*",
    "@xui/theme": "workspace:*",
    "react": "19.1.0",
    "react-dom": "19.1.0"
  },
```

Replace `fixtures/company-theme/src/index.css` with:

```css
@import "@xui/theme/tokens.css";
@import "@xui/react/styles.css";
@import "./company-theme.css";
```

Replace `fixtures/company-theme/src/company-theme.css` with:

```css
/*
 * Company replacement theme. It supplies the complete semantic contract
 * without importing trading-dark.css or trading-light.css. Shared reference
 * tokens and density control heights come from @xui/theme/tokens.css.
 */
@layer xui.tokens {
  [data-xui-theme='company'] {
    color-scheme: light;

    --xui-background: #f0fdfa;
    --xui-foreground: #042f2e;
    --xui-surface: #ffffff;
    --xui-surface-raised: #ffffff;
    --xui-surface-sunken: #ccfbf1;
    --xui-muted: #ccfbf1;
    --xui-muted-foreground: #115e59;
    --xui-border: #0f766e;
    --xui-border-strong: #134e4a;
    --xui-primary: #0f766e;
    --xui-primary-foreground: #ffffff;
    --xui-danger: #b91c1c;
    --xui-success: #15803d;
    --xui-warning: #a16207;
    --xui-info: #1d4ed8;
    --xui-focus-ring: #0d9488;
    --xui-shadow-floating: 0 8px 24px rgb(4 47 46 / 0.12);
    --xui-shadow-modal: 0 24px 64px rgb(4 47 46 / 0.2);
    --xui-radius-control: var(--xui-radius-xs);
    --xui-radius-surface: var(--xui-radius-md);
    --xui-radius-overlay: var(--xui-radius-lg);
  }
}
```

Replace `fixtures/company-theme/src/App.tsx` with:

```tsx
export function App() {
  return (
    <div data-xui-theme="company" data-xui-density="compact" data-testid="theme-scope">
      <h1>XUI company-theme fixture</h1>
    </div>
  )
}
```

Modify `fixtures/next-rsc/app/layout.tsx` to add the scope id:

```tsx
        <div data-xui-theme="trading-dark" data-xui-density="compact" data-testid="theme-scope">
```

Run install so the new workspace dependencies are linked:

```bash
pnpm install
```

- [ ] **Step 4: Run the tests to verify they pass**

```bash
pnpm test tests/architecture/fixtures-vite.test.ts tests/architecture/fixtures-company-theme.test.ts tests/architecture/fixtures-next-rsc.test.ts
pnpm test:browser
```

Expected: architecture fixture tests PASS. Playwright PASS for all five theme tests across the four projects (skips are reported, not failures).

- [ ] **Step 5: Commit**

```bash
git add fixtures/vite-react fixtures/no-tailwind/src/App.tsx fixtures/company-theme fixtures/next-rsc/app/layout.tsx tests/architecture/fixtures-vite.test.ts tests/architecture/fixtures-company-theme.test.ts tests/architecture/fixtures-next-rsc.test.ts tests/browser/theme.spec.ts pnpm-lock.yaml
git -c user.name='xunserver' -c user.email='16137311+xunserver@users.noreply.github.com' commit -m "test: prove theme, density, bridge, and layer behavior in fixtures" -m "Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 7: Packed-artifact proof, documentation, and changeset

**Files:**
- Modify: `tests/package-artifact/packed-install.test.ts`
- Modify: `packages/theme/README.md`
- Modify: `packages/tailwind/README.md`
- Modify: `packages/react/README.md`
- Modify: `docs/superpowers/plans/2026-09-16-xui-v1-phase-index.md`
- Create: `.changeset/phase-1-design-foundation.md`
- Modify: `README.md`
- Test: `tests/package-artifact/packed-install.test.ts`

**Interfaces:**
- Consumes: all Phase 1 CSS and fixtures.
- Produces: release-gate evidence that packed `@xui/theme` and `@xui/tailwind` artifacts contain the shipped contract; public documentation of the import order and token layers; a changeset describing the public theme contract.

- [ ] **Step 1: Extend the packed-artifact test and verify it fails without the packed CSS**

Replace `tests/package-artifact/packed-install.test.ts` with:

```ts
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { repoRoot } from '../architecture/helpers.ts'

describe('packed artifacts', () => {
  it('installs and exposes the theme, react, and tailwind contracts from tarballs', () => {
    const root = repoRoot()
    execFileSync('pnpm', ['build'], { cwd: root, stdio: 'inherit' })

    for (const packageName of ['@xui/theme', '@xui/react', '@xui/tailwind']) {
      execFileSync('pnpm', ['--filter', packageName, 'exec', 'npm', 'pack'], {
        cwd: root,
        stdio: 'inherit',
      })
    }

    const tarball = (packageDirectory: string) => {
      const name = readdirSync(path.join(root, packageDirectory)).find((entry) =>
        entry.endsWith('.tgz'),
      )
      expect(name, `${packageDirectory} tarball`).toBeDefined()
      return path.join(root, packageDirectory, name!)
    }

    const themeTgz = tarball('packages/theme')
    const reactTgz = tarball('packages/react')
    const tailwindTgz = tarball('packages/tailwind')

    const tmp = mkdtempSync(path.join(os.tmpdir(), 'xui-artifact-'))
    writeFileSync(
      path.join(tmp, 'package.json'),
      JSON.stringify({
        name: 'xui-artifact-consumer',
        private: true,
        type: 'module',
      }),
    )

    execFileSync(
      'npm',
      ['install', '--omit=dev', themeTgz, reactTgz, tailwindTgz],
      { cwd: tmp, stdio: 'inherit' },
    )

    const readInstalled = (relativePath: string) =>
      readFileSync(path.join(tmp, 'node_modules', relativePath), 'utf8')

    const theme = readInstalled('@xui/theme/src/trading-dark.css')
    expect(theme).toContain('@import "./tokens.css";')
    expect(theme).toContain('--xui-background')

    const tokens = readInstalled('@xui/theme/src/tokens.css')
    expect(tokens).toContain('--xui-gray-900')
    expect(tokens).toContain('--xui-control-height-md')

    const themeLight = readInstalled('@xui/theme/src/trading-light.css')
    expect(themeLight).toContain("data-xui-theme='trading-light'")

    const reactStyles = readInstalled('@xui/react/dist/styles.css')
    expect(reactStyles).toContain('@layer theme, base, xui.tokens, xui.base, xui.components;')

    const tailwind = readInstalled('@xui/tailwind/src/index.css')
    expect(tailwind).toContain('@theme inline')
    expect(tailwind).toContain('--color-xui-background: var(--xui-background);')

    const result = execFileSync(
      process.execPath,
      [
        '--input-type=module',
        '-e',
        "import {} from '@xui/react'; import { createRequire } from 'node:module'; const require = createRequire(import.meta.url); require.resolve('@xui/theme/trading-dark.css'); require.resolve('@xui/theme/tokens.css'); require.resolve('@xui/tailwind'); console.log('ok')",
      ],
      { cwd: tmp, encoding: 'utf8' },
    )
    expect(result).toContain('ok')
  }, 120_000)
})
```

Verify the red path by temporarily hiding the shared token file, running the test, and restoring it:

```bash
mv packages/theme/src/tokens.css packages/theme/src/tokens.css.bak
pnpm test tests/package-artifact/packed-install.test.ts || true
mv packages/theme/src/tokens.css.bak packages/theme/src/tokens.css
```

Expected: the run fails because the packed theme no longer exposes `tokens.css`; the restore puts the file back. Confirm `git status` shows no `tokens.css.bak` remains.

- [ ] **Step 2: Run the test to verify it passes**

```bash
pnpm test tests/package-artifact/packed-install.test.ts
```

Expected: PASS. The installed tarballs contain the same CSS fixtures consume through the workspace export map.

- [ ] **Step 3: Write the documentation and changeset**

Replace `packages/theme/README.md` with:

````md
# @xui/theme

Official XUI theme CSS. There is no JavaScript entry.

## Imports

Applications import XUI CSS before Tailwind so the first `@layer` statement
registers XUI layers before Tailwind's `utilities` layer:

```css
@import "@xui/theme/trading-dark.css";
@import "@xui/react/styles.css";
@import "tailwindcss";
@import "@xui/tailwind";
```

`trading-light.css` is the opt-in light companion. Import it as well if the
application uses `data-xui-theme="trading-light"`.

## Scoping

Theme and density are CSS-cascade scoped. They are never carried by React
Context and nested scopes work:

```html
<div data-xui-theme="trading-dark" data-xui-density="compact">
  <div data-xui-theme="trading-light" data-xui-density="comfortable">...</div>
</div>
```

Default theme: `trading-dark`. Default density: `compact` (also applied when
the density attribute is absent).

## Token layers

- `tokens.css` — reference palette, spacing, radii, type scale, motion, and
  density control heights. Reference tokens are internal inputs.
- `trading-dark.css` / `trading-light.css` — the public semantic token
  contract, plus optional trading domain tokens (`market-up`, `profit`,
  `buy`, ...). Core packages never read domain tokens.

A company theme imports `@xui/theme/tokens.css` and supplies the complete
semantic set under its own `data-xui-theme` value. It does not need to import
the official trading theme files.
````

Replace `packages/tailwind/README.md` with:

````md
# @xui/tailwind

Optional Tailwind CSS v4 bridge for the XUI semantic token contract.

```css
@import "@xui/theme/trading-dark.css";
@import "@xui/react/styles.css";
@import "tailwindcss";
@import "@xui/tailwind";
```

The bridge only claims namespaced utilities:

```text
bg-xui-background
bg-xui-surface
text-xui-foreground
border-xui-border
rounded-xui-control
shadow-xui-floating
font-xui-mono
```

It never claims generic names such as `bg-primary` or `text-muted`. Core
`@xui/react` works without this package; Tailwind is an integration layer,
not a Core dependency.
````

Replace `packages/react/README.md` with:

````md
# @xui/react

```ts
import { Button } from '@xui/react'
```

```css
@import "@xui/react/styles.css";
```

Applications import theme CSS separately from `@xui/theme`, and import XUI CSS
before Tailwind:

```css
@import "@xui/theme/trading-dark.css";
@import "@xui/react/styles.css";
@import "tailwindcss";
```

`styles.css` declares the cascade layer order
(`theme`, `base`, `xui.tokens`, `xui.base`, `xui.components`) so Tailwind
preflight sorts before XUI component defaults while Tailwind utilities
override them. Phase 1 contains no components and no component-local CSS
variables; structural component rules start in Phase 3.
````

Create `.changeset/phase-1-design-foundation.md`:

```md
---
"@xui/theme": minor
"@xui/tailwind": minor
"@xui/react": patch
---

Publish the XUI design foundation: reference and semantic CSS tokens, scoped
`trading-dark` / `trading-light` themes, `compact` / `default` / `comfortable`
densities, typography and motion tokens, the XUI cascade layer order, and the
namespaced Tailwind v4 bridge. `@xui/react` only declares the layer order and a
layer-precedence probe; no components or component-local variables are
included. Applications must import XUI CSS before Tailwind.
```

Update the Phase 1 row in `docs/superpowers/plans/2026-09-16-xui-v1-phase-index.md`:

```md
| 1 | Design Foundation | `@xui/theme`, `@xui/tailwind`, react `styles.css` layers | [phase-1 implementation](./2026-12-06-phase-1-design-foundation-implementation.md) | [phase-1](./2026-09-16-phase-1-design-foundation.md) |
```

Update the "Next action" section item 3 to:

```md
3. Phase 1 now has its TDD implementation plan:
   [2026-12-06-phase-1-design-foundation-implementation.md](./2026-12-06-phase-1-design-foundation-implementation.md).
   Token values are recorded normatively in `docs/adr/DS-001-trading-palette.md`.
```

Add a Phase 1 note to `README.md` under Development:

```md
Phase 1 ships the CSS design foundation only: `@xui/theme` semantic tokens,
trading-dark / trading-light scoping, three densities, and the optional
`@xui/tailwind` bridge. No React components exist yet.
```

- [ ] **Step 4: Run the tests to verify they pass**

```bash
pnpm test tests/package-artifact/packed-install.test.ts
git status --short
```

Expected: PASS; `git status` shows only the intended files and no `*.tgz` or `.bak` artifacts.

- [ ] **Step 5: Commit**

```bash
git add tests/package-artifact/packed-install.test.ts packages/theme/README.md packages/tailwind/README.md packages/react/README.md .changeset/phase-1-design-foundation.md docs/superpowers/plans/2026-09-16-xui-v1-phase-index.md README.md
git -c user.name='xunserver' -c user.email='16137311+xunserver@users.noreply.github.com' commit -m "docs: document the Phase 1 theme contract and add changeset" -m "Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 8: Full gate

**Files:** none.

- [ ] **Step 1: Run the full verification gate**

```bash
pnpm install
pnpm verify
pnpm test:browser
```

Expected:
- `pnpm verify` PASS: unbundled build, typecheck, all Vitest files, and dry-run packing.
- `pnpm test:browser` PASS: four fixture heading tests plus the theme, density, bridge, company, and no-Tailwind tests. Skips are intentional and reported per project.

- [ ] **Step 2: Confirm the working tree is clean of generated artifacts**

```bash
git status --short
```

Expected: empty. If `*.tgz` files exist, they are covered by `.gitignore`; do not commit them.

- [ ] **Step 3: Commit any check-only changes**

If a check exposed a real defect, fix it with a new failing test first, then repeat Step 1. Do not use `--no-verify`, do not skip a test, and do not add `!important`.

---

### Task 9: Pull request

**Files:** none.

- [ ] **Step 1: Push the branch and open the PR**

```bash
git push -u origin xui/phase-1-design-foundation
gh pr create --base main --head xui/phase-1-design-foundation --title "Phase 1: design foundation" --body "$(cat <<'EOF'
## Summary

- Add XUI reference and semantic design tokens with `trading-dark` (default) and `trading-light` themes, scoped by `data-xui-theme` / `data-xui-density`.
- Add compact / default / comfortable density control heights, typography and motion tokens, CSS cascade layers, and the optional namespaced `@xui/tailwind` v4 bridge.
- Update all four consumer fixtures to prove nested scoping, company-theme replacement, no-Tailwind operation, Tailwind utility override, and packed theme CSS.

## Definition of Done evidence

| Phase 1 DoD | Evidence |
| --- | --- |
| Nested theme and density attributes change computed CSS variables without React Context | `tests/browser/theme.spec.ts` → "nested theme and density scopes change computed variables" (vite-react project) |
| `no-tailwind` renders from `@xui/theme` + `@xui/react/styles.css` with no `tailwindcss` dependency | `tests/architecture/fixtures-vite.test.ts` → "no-tailwind works without Tailwind packages"; `tests/browser/theme.spec.ts` → "no-tailwind fixture has no Tailwind utility CSS" |
| `company-theme` does not import official trading CSS and has a coherent semantic set | `tests/architecture/fixtures-company-theme.test.ts`; `tests/browser/theme.spec.ts` → "company theme replaces official trading values" |
| `@xui/tailwind` is optional; `@xui/react` has no dependency on it | `tests/architecture/tailwind-bridge.test.ts` → "keeps @xui/tailwind optional for @xui/react" |
| Packed `@xui/theme` CSS is what fixtures consume | `tests/package-artifact/packed-install.test.ts` installs tarballs and reads `trading-dark.css`, `tokens.css`, `trading-light.css` |
| Tailwind utilities override XUI defaults | `tests/browser/theme.spec.ts` → "Tailwind bridge utilities override the XUI component layer" |
| Core never reads domain tokens | `tests/architecture/domain-token-isolation.test.ts` |
| Contrast is checked | `tests/architecture/palette-contrast.test.ts` + `docs/adr/DS-001-trading-palette.md` |

## Palette decision

`docs/adr/DS-001-trading-palette.md` records the normative trading-dark / trading-light palette and measured contrast ratios. All text pairs meet WCAG AA (4.5:1); borders and focus rings meet non-text contrast (3:1).

## Commands run

```text
pnpm install          PASS
pnpm verify           PASS
pnpm test:browser     PASS
```

## Deferred

- Component-local variables and all React components (Phase 3+).
- Visual regression suite and docs app (Phase 8).
- No animation library; motion tokens are CSS variables only.
EOF
)"
```

- [ ] **Step 2: Watch checks**

```bash
gh pr checks --watch
```

Fix any failure with a new commit. Do not merge.

---

## Self-Review

**1. Spec coverage:**

| Phase 1 scope item | Task |
| --- | --- |
| Reference tokens internal (`gray-*`, `blue-*`, `spacing-*`, `radius-*`, `font-size-*`) | 1 |
| Semantic tokens as public contract (all listed roles) | 2 |
| Shared control heights xs/sm/md/lg × compact/default/comfortable | 1 |
| `tokens.css` / `trading-dark.css` / `trading-light.css` | 1, 2 |
| `data-xui-theme` / `data-xui-density`, nested scopes, CSS cascade not React Context | 2, 6 |
| Default theme trading-dark, default density compact | 1, 2, 6 |
| Typography sans / mono / tabular-nums opt-in | 1 |
| Motion duration / easing variables | 1 |
| CSS layers, no `!important`, no global reset/global element styling | 3 |
| `@xui/react/styles.css` layer order only plus layer probe | 3 |
| Namespaced `@xui/tailwind` bridge, no generic names | 4 |
| Optional domain tokens only in trading themes; Core isolation test | 5 |
| Fixture updates: vite-react, no-tailwind, company-theme, next-rsc | 6 |
| Packed theme CSS | 7 |
| Changeset describing the public theme contract | 7 |
| Palette ADR with checked contrast | 2 |
| Full local gate | 8 |
| PR with DoD evidence | 9 |

**2. Placeholder scan:** No TBD/TODO steps. Empty-file work from Phase 0 is replaced with concrete CSS in Tasks 1–5.

**3. Type consistency:** Helpers and token names are reused unchanged across tasks. The selector strings `[data-xui-theme='trading-dark']`, `[data-xui-theme='trading-light']`, `[data-xui-density='compact']`, `[data-xui-density='default']`, and `[data-xui-density='comfortable']` are used identically in tests and implementation. The fixture test ids `theme-scope`, `nested-scope`, `tailwind-probe`, and `no-tailwind-probe` match between architecture tests, browser tests, and fixture markup.
