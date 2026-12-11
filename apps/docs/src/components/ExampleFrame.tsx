import { useId, useState } from 'react'
import { ExampleProviders } from './ExampleProviders'
import { exampleComponent, exampleSource } from '../docs'
import { siteHref } from '../base'
import { ui } from '../i18n'
import type { Lang } from '../router'

export function ExampleFrame({
  slug,
  id,
  title,
  description,
  lang,
}: {
  slug: string
  id: string
  title: string
  description: string
  lang: Lang
}) {
  const strings = ui(lang)
  const Example = exampleComponent(slug, id)
  const source = exampleSource(slug, id)
  const [copied, setCopied] = useState(false)
  const sourceId = useId()
  const path = `/docs/examples/${slug}/${id}.tsx`
  const href = siteHref(path)

  const copy = async () => {
    if (source === null) return
    try {
      await navigator.clipboard.writeText(source)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      setCopied(false)
    }
  }

  if (Example === undefined) {
    return (
      <div className="docs-example docs-example-missing" data-testid={`docs-example-${slug}-${id}`}>
        {strings.noExamples} <code>{id}</code>
      </div>
    )
  }

  return (
    <article className="docs-example" data-testid={`docs-example-${slug}-${id}`}>
      <header className="docs-example-header">
        <h3>{title}</h3>
        {description ? <p>{description}</p> : null}
      </header>
      <div className="docs-example-render">
        <ExampleProviders locale={lang === 'zh' ? 'zh-CN' : 'en-US'}>
          <Example />
        </ExampleProviders>
      </div>
      <div className="docs-example-source">
        <details>
          <summary aria-controls={sourceId}>{strings.sourceCode}</summary>
        </details>
        <button
          type="button"
          className="docs-copy-button"
          onClick={copy}
          disabled={source === null}
          data-testid={`docs-copy-${slug}-${id}`}
        >
          {copied ? strings.copied : strings.copyCode}
        </button>
        <div className="docs-example-source-panel" id={sourceId}>
          <p className="docs-example-source-link">
            <a href={href}>{path}</a>
          </p>
          <pre tabIndex={0}>
            <code>{source ?? strings.noExamples}</code>
          </pre>
        </div>
      </div>
    </article>
  )
}
