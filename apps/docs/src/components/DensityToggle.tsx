import { useEffect, useState } from 'react'
import { Button } from '@xunserver/xui'
import { ui } from '../i18n'
import type { Lang } from '../router'

type Density = 'compact' | 'default' | 'comfortable'

const ORDER: Density[] = ['compact', 'default', 'comfortable']

function readStoredDensity(): Density {
  if (typeof window === 'undefined') return 'default'
  const stored = window.localStorage.getItem('xui-docs-density')
  return stored === 'compact' || stored === 'comfortable' ? stored : 'default'
}

function labelFor(density: Density, lang: Lang): string {
  const strings = ui(lang)
  if (density === 'compact') return strings.densityCompact
  if (density === 'comfortable') return strings.densityComfortable
  return strings.densityDefault
}

export function DensityToggle({ lang }: { lang: Lang }) {
  const strings = ui(lang)
  const [density, setDensity] = useState<Density>('default')

  useEffect(() => {
    const stored = readStoredDensity()
    setDensity(stored)
    document.documentElement.dataset.xuiDensity = stored
  }, [])

  const cycle = () => {
    const index = ORDER.indexOf(density)
    const next = ORDER[(index + 1) % ORDER.length] ?? 'default'
    setDensity(next)
    document.documentElement.dataset.xuiDensity = next
    window.localStorage.setItem('xui-docs-density', next)
  }

  const label = `${strings.densityLabel}${strings.labelSeparator}${labelFor(density, lang)}`

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={cycle}
      aria-label={`${label} — ${strings.densityToggleLabel}`}
      data-testid="docs-density-toggle"
    >
      {label}
    </Button>
  )
}
