import { useEffect, useState } from 'react'
import { Button } from '@xunserver/xui'
import { DENSITIES, type Density } from '../docs'
import { ui } from '../i18n'
import type { Lang } from '../router'

const ORDER: readonly Density[] = DENSITIES

function readStoredDensity(): Density {
  if (typeof window === 'undefined') return 'default'
  try {
    const stored = window.localStorage.getItem('x-docs-density')
    return stored === 'compact' || stored === 'comfortable' ? stored : 'default'
  } catch {
    return 'default'
  }
}

function labelFor(density: Density, lang: Lang): string {
  const strings = ui(lang)
  if (density === 'compact') return strings.densityCompact
  if (density === 'comfortable') return strings.densityComfortable
  return strings.densityDefault
}

function DensityIcon() {
  return (
    <svg
      className="x-site-toggle-icon"
      viewBox="0 0 16 16"
      width="14"
      height="14"
      aria-hidden="true"
      focusable="false"
    >
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        d="M3 12V8M6.2 12V5M9.4 12V7M12.6 12V4"
      />
    </svg>
  )
}

export function DensityToggle({ lang }: { lang: Lang }) {
  const strings = ui(lang)
  const [density, setDensity] = useState<Density>('default')

  useEffect(() => {
    const stored = readStoredDensity()
    setDensity(stored)
    document.documentElement.dataset.xDensity = stored
    const sync = () => setDensity(readStoredDensity())
    window.addEventListener('x-docs-preferences', sync)
    return () => window.removeEventListener('x-docs-preferences', sync)
  }, [])

  const cycle = () => {
    const index = ORDER.indexOf(density)
    const next = ORDER[(index + 1) % ORDER.length] ?? 'default'
    setDensity(next)
    document.documentElement.dataset.xDensity = next
    try {
      window.localStorage.setItem('x-docs-density', next)
    } catch {
      // Storage can be unavailable; the in-page preference still applies.
    }
    window.dispatchEvent(new Event('x-docs-preferences'))
  }

  const label = `${strings.densityLabel}${strings.labelSeparator}${labelFor(density, lang)}`

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={cycle}
      aria-label={`${label} — ${strings.densityToggleLabel}`}
      title={`${label} — ${strings.densityToggleLabel}`}
      data-testid="docs-density-toggle"
    >
      <DensityIcon />
      <span className="x-site-toggle-label">{label}</span>
    </Button>
  )
}
