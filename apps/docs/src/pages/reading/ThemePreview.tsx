import type { Lang } from '../../router'
import { guideCopy } from './guide-copy'
import { ThemeForm } from './ThemeForm'

export type OfficialTheme = 'trading-dark' | 'trading-light'

export function ThemePreview({ theme, lang }: { theme: OfficialTheme; lang: Lang }) {
  const theming = guideCopy[lang].theming
  const label = theme === 'trading-dark' ? theming.darkLabel : theming.lightLabel
  return (
    <article
      className="docs-theme-card x-theme-card"
      data-x-theme={theme}
      data-testid={`theme-preview-${theme}`}
    >
      <header className="docs-theme-card-head x-theme-card-head">
        <strong>{theme}</strong>
        <span>{label}</span>
      </header>
      <div className="docs-theme-preview x-theme-preview">
        <ThemeForm lang={lang} />
      </div>
    </article>
  )
}
