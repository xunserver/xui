import { useCallback, useRef } from 'react'
import {
  CodeSurface,
  selectCodeContents,
  useCopyFeedback,
  type CodeLanguage,
} from './code'
import { readingStrings } from './dictionary'
import type { Lang } from '../../router'
import './reading.css'

export function ImportExample({
  code,
  label,
  copyLabel,
  copiedLabel,
  testId,
  lang,
}: {
  code: string
  label: string
  copyLabel: string
  copiedLabel: string
  testId: string
  lang: Lang
  language?: CodeLanguage | undefined
}) {
  const reading = readingStrings(lang)
  const preRef = useRef<HTMLPreElement>(null)
  const codeRef = useRef<HTMLElement>(null)
  const onFailure = useCallback(() => {
    selectCodeContents(preRef.current, codeRef.current)
  }, [])
  const feedback = useCopyFeedback(
    code,
    { copiedLabel, failedMessage: reading.copyFailed },
    onFailure,
  )
  return (
    <div
      className="docs-code-block x-code-block x-import-example"
      data-testid={testId}
      data-x-language="tsx"
    >
      <div className="docs-code-toolbar x-code-toolbar">
        <span className="x-code-identity">
          <span className="docs-code-label x-code-label">{label}</span>
          <span className="x-code-language" data-testid={`${testId}-language`}>
            TSX
          </span>
        </span>
        <button
          type="button"
          className="docs-copy-button x-copy-button"
          onClick={() => {
            void feedback.copy()
          }}
          data-testid={`${testId}-copy`}
          aria-label={`${feedback.copied ? copiedLabel : copyLabel}: ${label}`}
        >
          {feedback.copied ? copiedLabel : copyLabel}
        </button>
      </div>
      {feedback.errorMessage ? (
        <div className="x-code-error" role="alert" data-testid={`${testId}-error`}>
          <p>{feedback.errorMessage}</p>
          <p className="x-code-error-hint">{reading.copyFallbackHint}</p>
        </div>
      ) : null}
      <CodeSurface
        code={code}
        language="tsx"
        label={label}
        preTestId={`${testId}-pre`}
        showLineNumbers={false}
        focusable={false}
        preRef={preRef}
        codeRef={codeRef}
      />
      <span
        className="docs-visually-hidden x-code-status"
        role={feedback.copied ? 'status' : undefined}
        aria-live="polite"
        aria-atomic="true"
        data-testid={`${testId}-status`}
      >
        {feedback.copied ? copiedLabel : ''}
      </span>
    </div>
  )
}
