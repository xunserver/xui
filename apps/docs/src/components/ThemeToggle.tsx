import { useEffect, useState } from 'react'
import { Button } from '@xunserver/xui'
import { ui } from '../i18n'
import { readThemePreference, writeThemePreference, type ThemePreference } from '../preferences'
import type { Lang } from '../router'

type Theme = ThemePreference

function ThemeIcon() {
  return (
    <>
      <svg
        className="x-site-toggle-icon x-site-theme-icon-dark"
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
          strokeLinejoin="round"
          d="M9.8 1.9a5.4 5.4 0 1 0 4.3 7.8 4.4 4.4 0 0 1-4.3-7.8Z"
        />
      </svg>
      <svg
        className="x-site-toggle-icon x-site-theme-icon-light"
        viewBox="0 0 16 16"
        width="14"
        height="14"
        aria-hidden="true"
        focusable="false"
      >
        <circle cx="8" cy="8" r="2.7" fill="none" stroke="currentColor" strokeWidth="1.3" />
        <path
          fill="none"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinecap="round"
          d="M8 1.5v1.4M8 13.1v1.4M1.5 8h1.4M13.1 8h1.4M3.4 3.4l1 1M11.6 11.6l1 1M12.6 3.4l-1 1M4.4 11.6l-1 1"
        />
      </svg>
    </>
  )
}

export function ThemeToggle({ lang }: { lang: Lang }) {
  const strings = ui(lang)
  const [theme, setTheme] = useState<Theme>(readThemePreference)

  useEffect(() => {
    const stored = readThemePreference()
    setTheme(stored)
    document.documentElement.dataset.xTheme = stored
    const sync = () => setTheme(readThemePreference())
    window.addEventListener('x-docs-preferences', sync)
    return () => window.removeEventListener('x-docs-preferences', sync)
  }, [])

  const toggle = () => {
    const next: Theme = theme === 'trading-dark' ? 'trading-light' : 'trading-dark'
    setTheme(next)
    document.documentElement.dataset.xTheme = next
    writeThemePreference(next)
    window.dispatchEvent(new Event('x-docs-preferences'))
  }

  const label = theme === 'trading-dark' ? strings.themeLight : strings.themeDark

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={toggle}
      aria-label={`${label} — ${strings.themeToggleLabel}`}
      aria-pressed={theme === 'trading-light'}
      title={`${label} — ${strings.themeToggleLabel}`}
      data-testid="docs-theme-toggle"
      data-x-theme-next-light={strings.themeLight}
      data-x-theme-next-dark={strings.themeDark}
      data-x-theme-action={strings.themeToggleLabel}
    >
      <ThemeIcon />
      <span className="x-site-toggle-label">{label}</span>
    </Button>
  )
}
