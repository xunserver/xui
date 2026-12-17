import { useCallback } from 'react'
import { ui } from '../../i18n'
import type { Lang } from '../../router'
import { useCopyFeedback } from './code'
import { guideCopy } from './guide-copy'

export function CopyTokenButton({
  value,
  token,
  testId,
  lang,
}: {
  value: string
  token: string
  testId: string
  lang: Lang
}) {
  const strings = ui(lang)
  const copy = guideCopy[lang].theming
  const onFailure = useCallback(() => {
    // Token values are visible, selectable text; the alert explains the manual path.
  }, [])
  const feedback = useCopyFeedback(
    value,
    { copiedLabel: strings.copied, failedMessage: copy.tokenCopyFailed },
    onFailure,
  )
  return (
    <span className="x-token-copy-wrap">
      <button
        type="button"
        className="x-copy-button x-token-copy"
        data-testid={testId}
        onClick={() => {
          void feedback.copy()
        }}
        aria-label={copy.tokenCopyAria(token)}
      >
        {feedback.copied ? strings.copied : copy.copyToken}
      </button>
      {feedback.errorMessage ? (
        <span className="x-token-copy-error" role="alert">
          {feedback.errorMessage}
        </span>
      ) : null}
      <span
        className="docs-visually-hidden x-code-status"
        role={feedback.copied ? 'status' : undefined}
        aria-live="polite"
        aria-atomic="true"
        data-testid={`${testId}-status`}
      >
        {feedback.copied ? strings.copied : ''}
      </span>
    </span>
  )
}
