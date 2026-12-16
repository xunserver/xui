import type { DocComponent } from '../docs'
import { ui } from '../i18n'
import type { Lang } from '../router'
import '../pages/reading/component.css'

export function StatusBadge({
  stability,
  lang,
  testId = 'docs-status',
}: {
  stability: DocComponent['stability']
  lang: Lang
  testId?: string
}) {
  const strings = ui(lang)
  return (
    <span
      className={`docs-status x-status x-status-${stability} docs-status-${stability}`}
      data-testid={testId}
      data-x-stability={stability}
    >
      {strings.statusLabels[stability]}
    </span>
  )
}
