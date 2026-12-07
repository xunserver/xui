import { coreComponentCount, manifest } from '../docs'
import { Markdown } from '../components/Markdown'

const quickStart = `pnpm add @xui/react @xui/theme

# app entry
import '@xui/theme/trading-dark.css'
import '@xui/react/styles.css'

import { Button } from '@xui/react'

export function Example() {
  return <Button variant="primary">Save changes</Button>
}`

export function HomePage() {
  return (
    <article className="docs-page">
      <p className="docs-eyebrow">XUI v1 · Core {manifest.core.version} · {manifest.releaseStage}</p>
      <h1>Components that describe themselves</h1>
      <p className="docs-lede">
        XUI is a React component library for dense desktop interfaces. Every public component has a Markdown
        fragment, a generated props table, tested examples, and a machine-readable entry in the manifest. The
        packages in this repository report <code>0.0.0</code>; treat the API as pre-1.0 and pin versions.
      </p>
      <div className="docs-home-actions">
        <a className="docs-button-link" href="/components/">
          Browse {coreComponentCount()} Core components
        </a>
        <a className="docs-button-link docs-button-link-secondary" href="/llms.txt">
          Read llms.txt
        </a>
      </div>
      <section className="docs-section">
        <h2>Quick start</h2>
        <Markdown source={'```tsx\n' + quickStart + '\n```'} />
      </section>
      <section className="docs-section docs-home-grid">
        <div>
          <h2>Generated, not hand-written</h2>
          <p>
            Props, literal unions, classes, data attributes, and CSS variables come from the built declarations and
            stylesheets. Regenerating twice produces byte-identical output.
          </p>
        </div>
        <div>
          <h2>Real examples</h2>
          <p>
            Every example is a compiled module that mounts in jsdom and opens in a browser. Examples use public
            imports only and hydrate over static HTML.
          </p>
        </div>
        <div>
          <h2>Readable without JavaScript</h2>
          <p>
            Every route is a prerendered HTML document. Crawlers and AI agents see the heading, props table, theming
            hooks, and guidance before any client code runs.
          </p>
        </div>
        <div>
          <h2>AI artifacts at the root</h2>
          <p>
            <a href="/components.json">components.json</a>, <a href="/llms.txt">llms.txt</a>, and the exact Markdown
            fragments ship next to the site.
          </p>
        </div>
      </section>
      <section className="docs-section">
        <h2>Manifest at a glance</h2>
        <dl className="docs-stat-grid">
          <div>
            <dt>Core components</dt>
            <dd>{coreComponentCount()}</dd>
          </div>
          <div>
            <dt>DataGrid</dt>
            <dd>{manifest.dataGrid.version} beta</dd>
          </div>
          <div>
            <dt>Official themes</dt>
            <dd>trading-dark, trading-light</dd>
          </div>
          <div>
            <dt>Semantic tokens</dt>
            <dd>{manifest.tokens.length}</dd>
          </div>
        </dl>
      </section>
    </article>
  )
}
