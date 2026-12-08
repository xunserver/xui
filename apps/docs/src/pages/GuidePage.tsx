import { rewriteMarkdownLinks, siteHref } from '../base'
import type { GuideSlug } from '../router'
import { llms, manifest } from '../docs'
import { Markdown } from '../components/Markdown'

const installation = `## Install

\`\`\`bash
pnpm add @xui/react @xui/theme
pnpm add @xui/data-grid   # optional, separate 0.x package
\`\`\`

## Import order

\`\`\`css
@import "@xui/theme/trading-dark.css";
@import "@xui/react/styles.css";
@import "@xui/data-grid/styles.css";
@import "@xui/tailwind"; /* optional */
\`\`\`

Apply \`data-xui-theme\` and \`data-xui-density\` on \`<html>\` or on a scoped container.

## First component

\`\`\`tsx
import { Button } from '@xui/react'

export function SaveButton() {
  return <Button variant="primary">Save changes</Button>
}
\`\`\`

## Packages

- \`@xui/react\` — Core components, ESM-only, precompiled CSS.
- \`@xui/theme\` — semantic tokens, trading-dark, trading-light.
- \`@xui/tailwind\` — optional Tailwind v4 bridge.
- \`@xui/data-grid\` — beta virtualized grid, separate from Core.`

const theming = `## Themes

The docs site ships the two official themes:

- \`trading-dark\` (default when no attribute is present)
- \`trading-light\`

Applications can replace the theme CSS with their own scope. The manifest still records the fixture company theme as a replacement example, but the docs chrome deliberately exposes only the official dark and light themes.

## Density

\`data-xui-density\` accepts \`compact\`, \`default\`, or \`comfortable\`. Density changes control heights through tokens; DataGrid keeps its fixed row height.

## Semantic tokens

The theme contract is the semantic custom properties. Reference tokens such as \`--xui-gray-900\` are internal inputs. The manifest lists the resolved values for every theme.

## Tailwind

\`@xui/tailwind\` maps semantic tokens to Tailwind utilities. It is optional; Core does not require Tailwind at runtime.`

const dataGrid = `## DataGrid is a separate package

\`@xui/data-grid\` is a 0.x beta subsystem. It is not a Core component and not an advanced \`Table\`. Core \`Table\` remains the semantic, non-virtualized HTML table. This site documents Core \`${manifest.core.version}\` and DataGrid \`${manifest.dataGrid.version}\` beta; pin the published versions.

## Styles

\`\`\`css
@import "@xui/theme/trading-dark.css";
@import "@xui/react/styles.css";
@import "@xui/data-grid/styles.css";
\`\`\`

## Row identity and geometry

- \`getRowId(row)\` is the only row identity. Duplicate ids throw.
- \`rowHeight\` is fixed in 0.x (default 32 px); the header height comes from CSS.
- \`data-xui-density\` does not resize the grid.
- DataGrid owns its scroll viewport; do not wrap it in another scroll container.

## State and realtime

Controlled state is partial: omitted keys stay uncontrolled. \`onStateChange\` reports the normalized full state. Realtime cells read from an application-owned store compatible with \`useSyncExternalStore\`; XUI does not own the data source.

## Beta

DataGrid can remain beta independently of the Core 1.0 freeze. Pin the version and review the changelog before upgrading.`

export function GuidePage({ slug }: { slug: GuideSlug }) {
  if (slug === 'ai') {
    return (
      <article className="docs-page">
        <p className="docs-eyebrow">Guide</p>
        <h1>AI guide</h1>
        <p className="docs-lede">
          This page renders the generated <a href={siteHref("/llms.txt")}>llms.txt</a> guidance. The same text is published at the
          artifact root for agents that do not render HTML.
        </p>
        <Markdown source={rewriteMarkdownLinks(llms.replace(/^# XUI\s*/, ''))} />
      </article>
    )
  }
  const content = slug === 'installation' ? installation : slug === 'theming' ? theming : dataGrid
  const title = slug === 'installation' ? 'Installation' : slug === 'theming' ? 'Theming' : 'DataGrid'
  return (
    <article className="docs-page">
      <p className="docs-eyebrow">Guide</p>
      <h1>{title}</h1>
      <Markdown source={content} />
      {slug === 'theming' ? (
        <section className="docs-section" data-testid="docs-token-table">
          <h2>Token manifest</h2>
          <table>
            <thead>
              <tr>
                <th scope="col">Token</th>
                {['trading-dark', 'trading-light'].map((theme) => (
                  <th scope="col" key={theme}>
                    {theme}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {manifest.tokens.slice(0, 24).map((token) => (
                <tr key={token.name}>
                  <th scope="row">
                    <code>{token.name}</code>
                  </th>
                  {['trading-dark', 'trading-light'].map((theme) => (
                    <td key={theme}>
                      <code>{token.values[theme] ?? '—'}</code>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ) : null}
      {slug === 'data-grid' ? (
        <section className="docs-section">
          <h2>DataGrid manifest entry</h2>
          <p>
            Package <code>{manifest.dataGrid.package}</code>, version <code>{manifest.dataGrid.version}</code>, stability{' '}
            <code>{manifest.dataGrid.stability}</code>.
          </p>
          <p>
            <a href={siteHref("/components/data-grid/")}>Open the DataGrid component page</a>
          </p>
        </section>
      ) : null}
    </article>
  )
}
