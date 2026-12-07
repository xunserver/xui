import { marked } from 'marked'

export function Markdown({ source }: { source: string }) {
  const html = marked.parse(source, { async: false })
  return <div className="docs-prose" dangerouslySetInnerHTML={{ __html: html }} />
}
