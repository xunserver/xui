import { getComponent, fragmentSections, type DocComponent } from '../docs'
import { ExampleFrame } from '../components/ExampleFrame'
import { Markdown } from '../components/Markdown'
import { PropsTable } from '../components/PropsTable'
import { StatusBadge } from '../components/StatusBadge'
import { NotFoundPage } from './NotFoundPage'
import { siteHref } from '../base'

function Chips({ values }: { values: string[] }) {
  if (values.length === 0) return <span className="docs-muted">None.</span>
  return (
    <ul className="docs-chips">
      {values.map((value) => (
        <li key={value}>
          <code>{value}</code>
        </li>
      ))}
    </ul>
  )
}

function ThemingSection({ component }: { component: DocComponent }) {
  return (
    <section className="docs-section" data-testid="docs-theming">
      <h2>Theming</h2>
      <div className="docs-theming-grid">
        <div>
          <h3>Classes</h3>
          <Chips values={component.classes} />
        </div>
        <div>
          <h3>Data attributes</h3>
          <Chips values={component.dataAttributes} />
        </div>
        <div>
          <h3>CSS variables</h3>
          <Chips values={component.cssVariables} />
        </div>
      </div>
    </section>
  )
}

function AccessibilitySection({ component }: { component: DocComponent }) {
  return (
    <section className="docs-section" data-testid="docs-accessibility">
      <h2>Accessibility</h2>
      <h3>Keyboard</h3>
      {component.keyboard.length === 0 ? (
        <p className="docs-muted">None documented.</p>
      ) : (
        <ul>
          {component.keyboard.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      )}
      <h3>Notes</h3>
      {component.a11yNotes.length === 0 ? (
        <p className="docs-muted">None documented.</p>
      ) : (
        <ul>
          {component.a11yNotes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      )}
    </section>
  )
}

export function ComponentPage({ slug }: { slug: string }) {
  const component = getComponent(slug)
  if (component === undefined) return <NotFoundPage />
  const fragment = fragmentSections(slug)
  const overview = fragment?.sections.get('Overview') ?? component.summary
  const usage = fragment?.sections.get('Usage') ?? ''
  const related = component.related
    .map((relatedSlug) => getComponent(relatedSlug))
    .filter((relatedComponent): relatedComponent is DocComponent => relatedComponent !== undefined)

  return (
    <article className="docs-page docs-component-page">
      <p className="docs-eyebrow">
        {component.category} · <code>{component.package}</code>
      </p>
      <div className="docs-title-row">
        <h1>{component.name}</h1>
        <StatusBadge stability={component.stability} />
      </div>
      <p className="docs-lede">{component.summary}</p>
      <p className="docs-imports">
        Import:{' '}
        {component.imports.map((specifier) => (
          <code key={specifier}>{specifier}</code>
        ))}
        <span className="docs-since">since {component.since}</span>
      </p>

      <section className="docs-section">
        <h2>Overview</h2>
        <Markdown source={overview} />
      </section>

      <section className="docs-section">
        <h2>Usage</h2>
        <Markdown source={usage} />
      </section>

      {(component.variants.length > 0 || component.sizes.length > 0) && (
        <section className="docs-section">
          <h2>Variants and sizes</h2>
          {component.variants.length > 0 && (
            <div>
              <h3>Variants</h3>
              <Chips values={component.variants} />
            </div>
          )}
          {component.sizes.length > 0 && (
            <div>
              <h3>Sizes</h3>
              <Chips values={component.sizes} />
            </div>
          )}
        </section>
      )}

      <section className="docs-section" data-testid="docs-props-section">
        <h2>Props</h2>
        <PropsTable parts={component.parts} typeShapes={component.typeShapes} />
      </section>

      <AccessibilitySection component={component} />
      <ThemingSection component={component} />

      <section className="docs-section" data-testid="docs-examples-section">
        <h2>Examples</h2>
        {component.examples.length === 0 ? (
          <p className="docs-muted">No examples.</p>
        ) : (
          component.examples.map((example) => (
            <div className="docs-example-block" key={example.id}>
              <h3>
                <code>{example.id}</code>
              </h3>
              <ExampleFrame slug={component.slug} id={example.id} />
            </div>
          ))
        )}
      </section>

      <section className="docs-section" data-testid="docs-related">
        <h2>Related</h2>
        {related.length === 0 ? (
          <p className="docs-muted">No related components.</p>
        ) : (
          <ul className="docs-related-list">
            {related.map((relatedComponent) => (
              <li key={relatedComponent.slug}>
                <a href={siteHref(`/components/${relatedComponent.slug}/`)}>{relatedComponent.name}</a> —{' '}
                {relatedComponent.summary}
              </li>
            ))}
          </ul>
        )}
      </section>
    </article>
  )
}
