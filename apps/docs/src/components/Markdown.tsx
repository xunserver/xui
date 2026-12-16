import { useId, type ReactNode } from 'react'
import { marked, type Token, type Tokens } from 'marked'
import { CodeBlock } from './CodeBlock'
import { detectLanguage } from '../pages/reading/code'
import { inferLangFromSource, readingStrings } from '../pages/reading/dictionary'
import { ui } from '../i18n'
import type { Lang } from '../router'
import '../pages/reading/reading.css'

interface MarkdownContext {
  lang: Lang
  idPrefix: string
  strings: ReturnType<typeof ui>
  reading: ReturnType<typeof readingStrings>
  counts: { code: number; table: number }
}

function inlineHtml(text: string): string {
  const rendered = marked.parseInline(text)
  return typeof rendered === 'string' ? rendered : ''
}

type HeadingTag = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'

function cellStyle(align: Tokens.TableCell['align']): { textAlign: 'left' | 'center' | 'right' } | undefined {
  if (align === null) return undefined
  return { textAlign: align }
}

function renderTable(token: Tokens.Table, key: string, ctx: MarkdownContext): ReactNode {
  const tableNumber = (ctx.counts.table += 1)
  return (
    <div
      key={key}
      className="x-markdown-table-scroll"
      role="region"
      aria-label={`${ctx.reading.tableLabel} ${tableNumber}`}
      tabIndex={0}
    >
      <table>
        <thead>
          <tr>
            {token.header.map((cell, index) => {
              const style = cellStyle(cell.align)
              return (
                <th
                  key={index}
                  scope="col"
                  {...(style === undefined ? {} : { style })}
                  dangerouslySetInnerHTML={{ __html: inlineHtml(cell.text) }}
                />
              )
            })}
          </tr>
        </thead>
        <tbody>
          {token.rows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map((cell, cellIndex) => {
                const style = cellStyle(cell.align)
                return (
                  <td
                    key={cellIndex}
                    {...(style === undefined ? {} : { style })}
                    dangerouslySetInnerHTML={{ __html: inlineHtml(cell.text) }}
                  />
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function renderListItemTokens(tokens: Token[], keyPrefix: string, ctx: MarkdownContext): ReactNode {
  return tokens.map((token, index) => {
    const key = `${keyPrefix}-${index}`
    if (token.type === 'space' || token.type === 'def') return null
    if (token.type === 'text' || token.type === 'paragraph') {
      return (
        <span
          key={key}
          className="x-markdown-item-text"
          dangerouslySetInnerHTML={{ __html: inlineHtml(token.text) }}
        />
      )
    }
    return renderBlock(token, key, ctx)
  })
}

function renderBlock(token: Token, key: string, ctx: MarkdownContext): ReactNode {
  switch (token.type) {
    case 'space':
    case 'def':
      return null
    case 'heading': {
      const depth = Math.min(6, Math.max(1, token.depth))
      const Heading = `h${depth}` as HeadingTag
      return (
        <Heading
          key={key}
          dangerouslySetInnerHTML={{ __html: inlineHtml(token.text) }}
        />
      )
    }
    case 'paragraph':
      return (
        <p key={key} dangerouslySetInnerHTML={{ __html: inlineHtml(token.text) }} />
      )
    case 'blockquote':
      return (
        <blockquote key={key}>
          {(token.tokens as Token[] | undefined)?.map((child, index) =>
            renderBlock(child, `${key}-${index}`, ctx),
          )}
        </blockquote>
      )
    case 'list': {
      const list = token as Tokens.List
      const ListTag = list.ordered ? 'ol' : 'ul'
      const start = list.ordered && typeof list.start === 'number' ? list.start : undefined
      return (
        <ListTag key={key} {...(start === undefined ? {} : { start })}>
          {list.items.map((item, index) => (
            <li key={`${key}-${index}`}>
              {renderListItemTokens(item.tokens as Token[], `${key}-${index}`, ctx)}
            </li>
          ))}
        </ListTag>
      )
    }
    case 'code': {
      const explicitLang = token.lang?.trim()
      const language = detectLanguage(token.text, explicitLang)
      const codeNumber = (ctx.counts.code += 1)
      return (
        <CodeBlock
          key={key}
          code={token.text}
          label={ctx.reading.codeLabel}
          regionLabel={`${ctx.reading.codeLabel} ${codeNumber}`}
          copyLabel={ctx.strings.copyCode}
          copiedLabel={ctx.strings.copied}
          testId={`md-code-${ctx.idPrefix}-${key.replace(/[^a-zA-Z0-9_-]/g, '')}`}
          language={language}
          lang={ctx.lang}
        />
      )
    }
    case 'table':
      return renderTable(token as Tokens.Table, key, ctx)
    case 'hr':
      return <hr key={key} />
    case 'html':
      return (
        <div key={key} className="x-markdown-html" dangerouslySetInnerHTML={{ __html: token.text }} />
      )
    case 'text':
      return <p key={key} dangerouslySetInnerHTML={{ __html: inlineHtml(token.text) }} />
    default:
      return (
        <p key={key} dangerouslySetInnerHTML={{ __html: inlineHtml(token.raw) }} />
      )
  }
}

export function Markdown({ source, lang }: { source: string; lang?: Lang }) {
  const idPrefix = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const resolvedLang = lang ?? inferLangFromSource(source)
  const ctx: MarkdownContext = {
    lang: resolvedLang,
    idPrefix,
    strings: ui(resolvedLang),
    reading: readingStrings(resolvedLang),
    counts: { code: 0, table: 0 },
  }
  const tokens = marked.lexer(source)
  return (
    <div className="docs-prose x-markdown">
      {tokens.map((token, index) => renderBlock(token, `${idPrefix}-${index}`, ctx))}
    </div>
  )
}
