import { useRef, useState } from 'react'
import { Button } from '@xunserver/xui'

type CopyState = 'idle' | 'copied' | 'failed'

export function HomeCodeFrame({
  code,
  label,
  copyLabel,
  copiedLabel,
  failedLabel,
  testId,
  prose = false,
}: {
  code: string
  label: string
  copyLabel: string
  copiedLabel: string
  failedLabel: string
  testId: string
  prose?: boolean
}) {
  const preRef = useRef<HTMLPreElement>(null)
  const [state, setState] = useState<CopyState>('idle')

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setState('copied')
    } catch {
      setState('failed')
      const pre = preRef.current
      if (pre !== null) {
        pre.focus()
        const selection = window.getSelection()
        if (selection !== null) {
          const range = document.createRange()
          range.selectNodeContents(pre)
          selection.removeAllRanges()
          selection.addRange(range)
        }
      }
    }
  }

  const feedback =
    state === 'copied' ? copiedLabel : state === 'failed' ? failedLabel : ''

  return (
    <div
      className={prose ? 'x-home-code docs-prose' : 'x-home-code'}
      data-testid={testId}
      data-x-copy-state={state}
    >
      <div className="x-home-code-bar">
        <span className="x-home-code-label">{label}</span>
        <Button
          size="xs"
          variant="outline"
          data-testid={`${testId}-copy`}
          aria-label={`${state === 'copied' ? copiedLabel : copyLabel}: ${label}`}
          onClick={copy}
        >
          {state === 'copied' ? copiedLabel : copyLabel}
        </Button>
      </div>
      <pre
        ref={preRef}
        tabIndex={0}
        aria-label={label}
        data-testid={`${testId}-pre`}
      >
        <code>{code}</code>
      </pre>
      <p
        className="x-home-copy-feedback"
        data-testid={`${testId}-feedback`}
        data-state={state}
        aria-live="polite"
      >
        {feedback}
      </p>
    </div>
  )
}
