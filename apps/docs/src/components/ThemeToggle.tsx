import { useEffect, useState } from 'react'
import { Button } from '@xunserver/xui'
import { ui } from '../i18n'
import type { Lang } from '../router'

type Theme = 'trading-dark' | 'trading-light'

function readStoredTheme(): Theme {
  if (typeof window === 'undefined') return 'trading-dark'
  const stored = window.localStorage.getItem('xui-docs-theme')
  return stored === 'trading-light' ? 'trading-light' : 'trading-dark'
}

export function ThemeToggle({ lang }: { lang: Lang }) {
  const strings = ui(lang)
  const [theme, setTheme] = useState<Theme>('trading-dark')

  useEffect(() => {
    const stored = readStoredTheme()
    setTheme(stored)
    document.documentElement.dataset.xuiTheme = stored
  }, [])

  const toggle = () => {
    const next: Theme = theme === 'trading-dark' ? 'trading-light' : 'trading-dark'
    setTheme(next)
    document.documentElement.dataset.xuiTheme = next
    window.localStorage.setItem('xui-docs-theme', next)
  }

  const label = theme === 'trading-dark' ? strings.themeLight : strings.themeDark

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={toggle}
      aria-label={`${label} — ${strings.themeToggleLabel}`}
      aria-pressed={theme === 'trading-light'}
      data-testid="docs-theme-toggle"
    >
      {label}
    </Button>
  )
}
