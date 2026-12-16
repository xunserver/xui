import { useCallback, useRef } from 'react'
import {
  CodeSurface,
  detectLanguage,
  selectCodeContents,
  useCopyFeedback,
  type CodeLanguage,
} from '../pages/reading/code'
import { readingStrings } from '../pages/reading/dictionary'
import type { Lang } from '../router'
import '../pages/reading/reading.css'

function resolveLang(language: string | undefined, label: string): Lang {
  if (language === 'zh' || language === 'en') return language
  return /[\u3400-\u9fff]/.test(label) ? 'zh' : 'en'
}

export interface CodeBlockProps {
  code: string
  label: string
  copyLabel: string
  copiedLabel: string
  testId: string
  language?: CodeLanguage | undefined
  showLineNumbers?: boolean | undefined
  focusablePre?: boolean | undefined
  lang?: Lang | undefined
}

export function CodeBlock({
  code,
  label,
  copyLabel,
  copiedLabel,
  testId,
  language,
  showLineNumbers = true,
  focusablePre,
  lang,
}: CodeBlockProps) {
  const copyTestId = `${testId}-copy`
  const preTestId = `${testId}-pre`
  const strings = readingStrings(resolveLang(lang, copyLabel))
  const resolvedLanguage = language ?? detectLanguage(code)
  const preRef = useRef<HTMLPreElement>(null)
  const codeRef = useRef<HTMLElement>(null)

  const onFailure = useCallback(() => {
    selectCodeContents(preRef.current, codeRef.current)
  }, [])

  const feedback = useCopyFeedback(
    code,
    { copiedLabel, failedMessage: strings.copyFailed },
    onFailure,
  )

  const showLanguage = resolvedLanguage !== 'text' && resolvedLanguage.toLowerCase() !== label.toLowerCase()

  return (
    <div
      className="docs-code-block x-code-block"
      data-testid={testId}
      data-language={resolvedLanguage}
    >
      <div className="docs-code-toolbar x-code-toolbar">
        <span className="x-code-identity">
          <span className="docs-code-label x-code-label">{label}</span>
          {showLanguage ? (
            <span className="x-code-language" data-testid={`${testId}-language`}>
              {resolvedLanguage}
            </span>
          ) : null}
        </span>
        <button
          type="button"
          className="docs-copy-button x-copy-button"
          onClick={() => {
            void feedback.copy()
          }}
          data-testid={copyTestId}
          aria-label={`${feedback.copied ? copiedLabel : copyLabel}: ${label}`}
        >
          {feedback.copied ? copiedLabel : copyLabel}
        </button>
      </div>
      {feedback.errorMessage ? (
        <div
          className="x-code-error"
          role="alert"
          data-testid={`${testId}-error`}
        >
          <p>{feedback.errorMessage}</p>
          <p className="x-code-error-hint">{strings.copyFallbackHint}</p>
        </div>
      ) : null}
      <CodeSurface
        code={code}
        language={resolvedLanguage}
        label={label}
        preTestId={preTestId}
        showLineNumbers={showLineNumbers}
        focusable={focusablePre}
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
