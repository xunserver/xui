import type { DocComponent } from '../docs'
import { ui } from '../i18n'
import type { Lang } from '../router'
import '../pages/reading/component.css'

export function StatusBadge({
  stability,
  lang,
}: {
  stability: DocComponent['stability']
  lang: Lang
}) {
  const strings = ui(lang)
  return (
    <span
      className={`docs-status x-status x-status-${stability} docs-status-${stability}`}
      data-testid="docs-status"
      data-stability={stability}
    >
      {strings.statusLabels[stability]}
    </span>
  )
}
