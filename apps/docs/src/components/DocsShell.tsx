import type { ReactNode } from 'react'
import { Nav } from './Nav'
import { ThemeToggle } from './ThemeToggle'
import { siteHref } from '../base'

export function DocsShell({ children }: { children: ReactNode }) {
  return (
    <div className="docs-shell">
      <a className="docs-skip" href="#main">
        Skip to content
      </a>
      <header className="docs-header">
        <a className="docs-brand" href={siteHref("/")}>
          <span className="docs-brand-mark" aria-hidden="true">
            X
          </span>
          <span>
            XUI <span className="docs-brand-sub">docs</span>
          </span>
        </a>
        <div className="docs-header-actions">
          <a className="docs-header-link" href={siteHref("/guides/ai/")}>
            AI guide
          </a>
          <a className="docs-header-link" href={siteHref("/components.json")}>
            Manifest
          </a>
          <ThemeToggle />
        </div>
      </header>
      <div className="docs-body">
        <aside className="docs-sidebar">
          <Nav />
        </aside>
        <main id="main" className="docs-main" tabIndex={-1}>
          {children}
        </main>
      </div>
      <footer className="docs-footer">
        <p>
          XUI is a static, private documentation site. Fragments and examples in <code>docs/components</code> are the
          source of truth; props, classes, and CSS variables are generated from the built packages.
        </p>
        <p>
          <a href={siteHref("/llms.txt")}>llms.txt</a> · <a href={siteHref("/components.json")}>components.json</a> ·{' '}
          <a href={siteHref("/docs/components/button.md")}>Markdown fragments</a>
        </p>
      </footer>
    </div>
  )
}
