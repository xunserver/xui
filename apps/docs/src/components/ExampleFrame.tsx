import { Component, useCallback, useId, useRef, useState, type ReactNode } from 'react'
import { CodeSurface, selectCodeContents, useCopyFeedback } from '../pages/reading/code'
import { readingStrings } from '../pages/reading/dictionary'
import { ExampleProviders } from './ExampleProviders'
import { exampleComponent, exampleSource } from '../docs'
import { siteHref } from '../base'
import { ui } from '../i18n'
import type { Lang } from '../router'
import '../pages/reading/reading.css'

const WIDE_EXAMPLES = new Set(['table', 'data-grid', 'panel', 'resizable', 'toolbar'])

const STATEFUL_SOURCE =
  /useState|useReducer|useRef|defaultValue|defaultChecked|defaultOpen|defaultInputValue|defaultSelected|defaultPressed|onClick|onChange|onInput|onSubmit|onOpenChange|onCheckedChange|onValueChange|onPressedChange|Dialog\.|AlertDialog\.|Drawer\.|Popover\.|DropdownMenu\.|ContextMenu\.|Tooltip\.|Tabs\.|Accordion\.|Collapsible\.|Select\.|Combobox|Calendar|DatePicker|Toast\.|<Input|<Textarea|<Checkbox|<Switch|<RadioGroup|<NativeSelect|<NumberField|selectionMode|Resizable\.|Toolbar\./

function isStateful(source: string | null): boolean {
  return source !== null && STATEFUL_SOURCE.test(source)
}

interface PreviewBoundaryProps {
  fallback: string
  children: ReactNode
}

interface PreviewBoundaryState {
  failed: boolean
}

class PreviewErrorBoundary extends Component<PreviewBoundaryProps, PreviewBoundaryState> {
  override state: PreviewBoundaryState = { failed: false }

  static getDerivedStateFromError(): PreviewBoundaryState {
    return { failed: true }
  }

  override render() {
    if (this.state.failed) {
      return (
        <div className="x-example-error" role="alert">
          {this.props.fallback}
        </div>
      )
    }
    return this.props.children
  }
}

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
  const reading = readingStrings(lang)
  const Example = exampleComponent(slug, id)
  const source = exampleSource(slug, id)
  const [instanceKey, setInstanceKey] = useState(0)
  const sourceId = useId()
  const detailsRef = useRef<HTMLDetailsElement>(null)
  const preRef = useRef<HTMLPreElement>(null)
  const codeRef = useRef<HTMLElement>(null)
  const path = `/docs/examples/${slug}/${id}.tsx`
  const href = siteHref(path)
  const copyTestId = `docs-copy-${slug}-${id}`
  const previewTestId = `docs-preview-${slug}-${id}`
  const wide = WIDE_EXAMPLES.has(slug)
  const resetAvailable = isStateful(source)

  const onCopyFailure = useCallback(() => {
    const details = detailsRef.current
    if (details !== null && !details.open) details.open = true
    window.requestAnimationFrame(() => {
      selectCodeContents(preRef.current, codeRef.current)
    })
  }, [])

  const feedback = useCopyFeedback(
    source ?? '',
    { copiedLabel: strings.copied, failedMessage: reading.copyFailed },
    onCopyFailure,
  )

  if (Example === undefined) {
    return (
      <div
        className="docs-example docs-example-missing x-example x-example-missing"
        data-testid={`docs-example-${slug}-${id}`}
      >
        {strings.noExamples} <code>{id}</code>
      </div>
    )
  }

  return (
    <article
      className="docs-example x-example"
      id={`example-${slug}-${id}`}
      data-testid={`docs-example-${slug}-${id}`}
      data-x-example-slug={slug}
      data-x-example-id={id}
    >
      <header className="docs-example-header x-example-header">
        <div className="x-example-heading">
          <h3>{title}</h3>
          {description ? <p>{description}</p> : null}
        </div>
      </header>
      <div
        className={`docs-example-render x-example-preview${wide ? ' x-example-preview--wide' : ''}`}
        data-testid={previewTestId}
      >
        <ExampleProviders
          key={instanceKey}
          locale={lang === 'zh' ? 'zh-CN' : 'en-US'}
          label={`${title} — ${reading.notificationsLabel}`}
          selfManagedToast={source !== null && /<\s*Toast\.Provider\b/.test(source)}
        >
          <PreviewErrorBoundary fallback={reading.previewError}>
            <Example />
          </PreviewErrorBoundary>
        </ExampleProviders>
        <noscript className="x-example-noscript">{reading.interactiveHint}</noscript>
      </div>
      <div className="docs-example-source x-example-source">
        <details ref={detailsRef} className="x-source-details">
          <summary className="x-source-summary" aria-controls={sourceId}>
            {reading.viewSource}
          </summary>
        </details>
        <button
          type="button"
          className="docs-copy-button x-copy-button x-example-copy"
          onClick={() => {
            void feedback.copy()
          }}
          disabled={source === null}
          data-testid={copyTestId}
        >
          {feedback.copied ? strings.copied : strings.copyCode}
        </button>
        <div className="docs-example-source-panel x-example-source-panel" id={sourceId}>
          <div className="x-example-source-head">
            <a className="docs-example-source-link x-example-source-link" href={href}>
              {path}
            </a>
            <span className="x-code-language" data-testid={`${copyTestId}-language`}>
              TSX
            </span>
          </div>
          {feedback.errorMessage ? (
            <div className="x-code-error" role="alert" data-testid={`${copyTestId}-error`}>
              <p>{feedback.errorMessage}</p>
              <p className="x-code-error-hint">{reading.copyFallbackHint}</p>
            </div>
          ) : null}
          {source !== null ? (
            <CodeSurface
              code={source}
              language="tsx"
              label={title}
              preTestId={`docs-example-source-${slug}-${id}-pre`}
              showLineNumbers
              preRef={preRef}
              codeRef={codeRef}
            />
          ) : (
            <p className="docs-muted x-example-no-source">{strings.noExamples}</p>
          )}
        </div>
        {resetAvailable ? (
          <button
            type="button"
            className="x-example-reset"
            data-testid={`docs-reset-${slug}-${id}`}
            onClick={() => setInstanceKey((value) => value + 1)}
          >
            {reading.resetExample}
          </button>
        ) : null}
        <span
          className="docs-visually-hidden x-code-status"
          role={feedback.copied ? 'status' : undefined}
          aria-live="polite"
          aria-atomic="true"
          data-testid={`${copyTestId}-status`}
        >
          {feedback.copied ? strings.copied : ''}
        </span>
      </div>
    </article>
  )
}
