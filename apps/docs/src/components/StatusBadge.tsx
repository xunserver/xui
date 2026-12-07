import type { DocComponent } from '../docs'

export function StatusBadge({ stability }: { stability: DocComponent['stability'] }) {
  const label = stability === 'stable' ? 'Stable' : stability === 'beta' ? 'Beta' : 'Experimental'
  return (
    <span className={`docs-status docs-status-${stability}`} data-testid="docs-status">
      {label}
    </span>
  )
}
