import type { DocComponent } from '../docs'
import { ui } from '../i18n'
import type { Lang } from '../router'

export function StatusBadge({
  stability,
  lang,
}: {
  stability: DocComponent['stability']
  lang: Lang
}) {
  const strings = ui(lang)
  return (
    <span className={`docs-status docs-status-${stability}`} data-testid="docs-status">
      {strings.statusLabels[stability]}
    </span>
  )
}
