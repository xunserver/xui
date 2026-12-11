import type { ReactNode } from 'react'
import { Nav } from './Nav'
import { ThemeToggle } from './ThemeToggle'
import { DensityToggle } from './DensityToggle'
import { LanguageToggle } from './LanguageToggle'
import { siteHref } from '../base'
import { ui } from '../i18n'
import type { Route } from '../router'

export function DocsShell({ route, children }: { route: Route; children: ReactNode }) {
  const lang = route.lang
  const strings = ui(lang)
  return (
    <div className="docs-shell">
      <a className="docs-skip" href="#main">
        {strings.skip}
      </a>
      <header className="docs-header">
        <a className="docs-brand" href={siteHref(lang === 'en' ? '/en/' : '/')}>
          <span className="docs-brand-mark" aria-hidden="true">
            X
          </span>
          <span>
            XUI <span className="docs-brand-sub">{strings.brandSub}</span>
          </span>
        </a>
        <div className="docs-header-actions">
          <a className="docs-header-link" href={siteHref(lang === 'en' ? '/en/guides/ai/' : '/guides/ai/')}>
            {strings.aiGuide}
          </a>
          <a className="docs-header-link" href={siteHref('/components.json')}>
            {strings.manifest}
          </a>
          <LanguageToggle route={route} />
          <ThemeToggle lang={lang} />
          <DensityToggle lang={lang} />
        </div>
      </header>
      <div className="docs-body">
        <aside className="docs-sidebar">
          <details className="docs-mobile-menu">
            <summary aria-controls="docs-site-navigation" data-testid="docs-mobile-nav">{strings.navLabel}</summary>
          </details>
          <div id="docs-site-navigation">
            <Nav route={route} />
          </div>
        </aside>
        <main id="main" className="docs-main" tabIndex={-1}>
          {children}
        </main>
      </div>
      <footer className="docs-footer">
        <p>{strings.footerSource}</p>
        <p>
          {strings.footerArtifacts}
          {strings.labelSeparator}
          <a href={siteHref(lang === 'en' ? '/llms-en.txt' : '/llms.txt')}>
            {lang === 'en' ? 'llms-en.txt' : 'llms.txt'}
          </a>{' '}
          · <a href={siteHref('/components.json')}>components.json</a> ·{' '}
          <a href={siteHref(lang === 'en' ? '/docs/components/en/button.md' : '/docs/components/button.md')}>
            Markdown
          </a>
        </p>
      </footer>
    </div>
  )
}
