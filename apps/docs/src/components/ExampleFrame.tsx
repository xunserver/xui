import { ExampleProviders } from './ExampleProviders'
import { exampleComponent, exampleSource } from '../docs'
import { siteHref } from '../base'

export function ExampleFrame({ slug, id }: { slug: string; id: string }) {
  const Example = exampleComponent(slug, id)
  const source = exampleSource(slug, id)
  const path = `/docs/examples/${slug}/${id}.tsx`
  const href = siteHref(path)
  if (Example === undefined) {
    return (
      <div className="docs-example docs-example-missing" data-testid={`docs-example-${slug}-${id}`}>
        Example <code>{id}</code> is not registered.
      </div>
    )
  }
  return (
    <div className="docs-example" data-testid={`docs-example-${slug}-${id}`}>
      <div className="docs-example-render">
        <ExampleProviders>
          <Example />
        </ExampleProviders>
      </div>
      <details className="docs-example-source">
        <summary>Source code</summary>
        <p className="docs-example-source-link">
          <a href={href}>{path}</a>
        </p>
        <pre>
          <code>{source ?? 'Source unavailable.'}</code>
        </pre>
      </details>
    </div>
  )
}
