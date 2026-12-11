import { useState } from 'react'

export function CodeBlock({
  code,
  label,
  copyLabel,
  copiedLabel,
  testId,
}: {
  code: string
  label: string
  copyLabel: string
  copiedLabel: string
  testId: string
}) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="docs-code-block" data-testid={testId}>
      <div className="docs-code-toolbar">
        <span className="docs-code-label">{label}</span>
        <button
          type="button"
          className="docs-copy-button"
          onClick={copy}
          data-testid={`${testId}-copy`}
          aria-label={`${copied ? copiedLabel : copyLabel}: ${label}`}
        >
          {copied ? copiedLabel : copyLabel}
        </button>
      </div>
      <pre
        tabIndex={0}
        role="region"
        aria-label={label}
        data-testid={`${testId}-pre`}
      >
        <code>{code}</code>
      </pre>
      <span className="docs-visually-hidden" role="status">
        {copied ? copiedLabel : ''}
      </span>
    </div>
  )
}
