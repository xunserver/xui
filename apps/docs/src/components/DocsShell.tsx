import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { Nav } from './Nav'
import { ThemeToggle } from './ThemeToggle'
import { DensityToggle } from './DensityToggle'
import { LanguageToggle } from './LanguageToggle'
import { siteHref } from '../base'
import { ui } from '../i18n'
import type { Lang, Route } from '../router'

export type ShellLayout = 'home' | 'catalog' | 'reading' | 'wide' | 'missing'

export function shellLayout(route: Route): ShellLayout {
  switch (route.kind) {
    case 'home':
      return 'home'
    case 'components':
      return 'catalog'
    case 'component':
    case 'guide':
      return 'reading'
    case 'design-system':
    case 'demo':
      return 'wide'
    case 'not-found':
      return 'missing'
  }
}

function routeKey(route: Route): string {
  if (route.kind === 'component' || route.kind === 'guide') {
    return `${route.lang}:${route.kind}:${route.slug}`
  }
  if (route.kind === 'not-found') return `${route.lang}:not-found:${route.pathname}`
  return `${route.lang}:${route.kind}`
}

function GitHubIcon() {
  return (
    <svg className="x-site-github-icon" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M8 1.2a6.8 6.8 0 0 0-2.15 13.25c.34.06.46-.15.46-.33v-1.17c-1.88.41-2.28-.8-2.28-.8-.31-.79-.76-1-.76-1-.62-.42.05-.42.05-.42.68.05 1.04.7 1.04.7.61 1.04 1.6.74 1.99.57.06-.45.24-.74.43-.91-1.5-.17-3.08-.75-3.08-3.34 0-.74.26-1.34.69-1.81-.07-.17-.3-.86.06-1.79 0 0 .57-.18 1.86.69a6.4 6.4 0 0 1 3.38 0c1.3-.87 1.86-.69 1.86-.69.36.93.13 1.62.06 1.79.43.47.69 1.07.69 1.81 0 2.6-1.59 3.17-3.1 3.33.25.21.46.61.46 1.24v1.85c0 .18.12.39.47.33A6.8 6.8 0 0 0 8 1.2Z"
      />
    </svg>
  )
}

function BrandMark() {
  return (
    <span className="docs-brand-mark" aria-hidden="true">
      <svg viewBox="0 0 16 16" width="16" height="16" focusable="false">
        <path
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          d="M4.1 4.1 11.9 11.9M11.9 4.1 4.9 11.1"
        />
      </svg>
    </span>
  )
}

function MenuIcon({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
      {open ? (
        <path stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" d="m3.5 3.5 9 9m0-9-9 9" />
      ) : (
        <path stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" d="M2.5 4h11M2.5 8h11M2.5 12h11" />
      )}
    </svg>
  )
}

function isCurrent(route: Route, target: string): boolean {
  if (target === 'components') return route.kind === 'components' || route.kind === 'component'
  if (target === 'docs') return route.kind === 'guide'
  if (target === 'playground') return route.kind === 'design-system'
  if (target === 'demo') return route.kind === 'demo'
  return false
}

function MobileQuickLinks({ route }: { route: Route }) {
  const lang = route.lang
  const strings = ui(lang)
  const prefix = lang === 'en' ? '/en' : ''
  const links = [
    { key: 'components', href: `${prefix}/components/`, label: strings.navComponents },
    { key: 'docs', href: `${prefix}/guides/installation/`, label: strings.navDocs },
    { key: 'playground', href: `${prefix}/design-system/`, label: strings.playground },
    { key: 'demo', href: `${prefix}/live-demo/`, label: strings.liveDemo },
    { key: 'ai', href: `${prefix}/guides/ai/`, label: strings.aiGuide },
  ]
  return (
    <nav className="x-site-mobile-links" aria-label={strings.primaryNavLabel}>
      {links.map((link) => (
        <a
          key={link.key}
          href={siteHref(link.href)}
          aria-current={isCurrent(route, link.key) ? 'page' : undefined}
          data-testid={`mobile-link-${link.key}`}
        >
          {link.label}
        </a>
      ))}
      <a
        href="https://github.com/xunserver/xui"
        target="_blank"
        rel="noreferrer"
        data-testid="mobile-link-github"
      >
        <GitHubIcon />
        {strings.github}
      </a>
      <a href={siteHref('/components.json')} data-testid="mobile-link-manifest">
        {strings.manifest}
      </a>
    </nav>
  )
}

export function DocsShell({
  route,
  children,
  search = '',
  hash = '',
}: {
  route: Route
  children: ReactNode
  search?: string
  hash?: string
}) {
  const lang = route.lang
  const strings = ui(lang)
  const layout = shellLayout(route)
  const prefix = lang === 'en' ? '/en' : ''
  const [mobileOpen, setMobileOpen] = useState(false)
  const headerRef = useRef<HTMLElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const currentRouteKey = routeKey(route)

  useEffect(() => {
    setMobileOpen(false)
  }, [currentRouteKey])

  useEffect(() => {
    const header = headerRef.current
    if (header === null) return
    let active = true
    const sync = () => {
      if (!active) return
      const height = header.getBoundingClientRect().height
      if (height > 0) {
        document.documentElement.style.setProperty('--docs-header', `${Math.round(height * 100) / 100}px`)
      }
    }
    sync()
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(sync) : null
    observer?.observe(header)
    window.addEventListener('resize', sync)
    if (typeof document !== 'undefined' && document.fonts !== undefined) {
      void document.fonts.ready.then(sync)
    }
    return () => {
      active = false
      observer?.disconnect()
      window.removeEventListener('resize', sync)
    }
  }, [])

  useEffect(() => {
    if (!mobileOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      setMobileOpen(false)
      menuButtonRef.current?.focus()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [mobileOpen])

  useEffect(() => {
    if (!mobileOpen) return
    const media = window.matchMedia('(min-width: 961px)')
    const onChange = () => {
      if (media.matches) setMobileOpen(false)
    }
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [mobileOpen])

  const closeFromPanel = (event: MouseEvent<HTMLElement>) => {
    const target = event.target as Element | null
    if (target?.closest('a') !== null && target?.closest('a') !== undefined) {
      setMobileOpen(false)
    }
  }

  const headerLinkClass = (active: boolean) =>
    `docs-header-link x-site-topnav-link${active ? ' x-site-topnav-link--current' : ''}`
  const isReading = layout === 'reading'

  return (
    <div
      className={`docs-shell docs-shell--${layout}`}
      data-x-layout={layout}
      data-x-mobile-open={mobileOpen ? 'true' : 'false'}
    >
      <noscript
        dangerouslySetInnerHTML={{
          __html:
            '<style>@media (max-width: 960px){.x-site-mobile-panel{display:block!important}.docs-sidebar{display:block!important}.x-site-mobile-links{display:block!important}.x-site-menu-toggle{display:none!important}}</style>',
        }}
      />
      <a className="docs-skip" href="#main">
        {strings.skip}
      </a>
      <header className="docs-header" ref={headerRef}>
        <a
          className="docs-brand"
          data-testid="docs-brand"
          href={siteHref(lang === 'en' ? '/en/' : '/')}
          aria-current={route.kind === 'home' ? 'page' : undefined}
        >
          <BrandMark />
          <span className="docs-brand-name">XUI</span>
          <span className="docs-brand-sub">{strings.brandSub}</span>
        </a>

        <nav className="x-site-topnav" aria-label={strings.primaryNavLabel}>
          <a
            className={headerLinkClass(isCurrent(route, 'components'))}
            data-testid="header-components"
            href={siteHref(`${prefix}/components/`)}
            aria-current={isCurrent(route, 'components') ? 'page' : undefined}
          >
            {strings.navComponents}
          </a>
          <a
            className={headerLinkClass(isCurrent(route, 'docs'))}
            data-testid="header-docs"
            href={siteHref(`${prefix}/guides/installation/`)}
            aria-current={isCurrent(route, 'docs') ? 'page' : undefined}
          >
            {strings.navDocs}
          </a>
          <a
            className={headerLinkClass(isCurrent(route, 'playground'))}
            data-testid="header-playground"
            href={siteHref(`${prefix}/design-system/`)}
            aria-current={isCurrent(route, 'playground') ? 'page' : undefined}
          >
            {strings.playground}
          </a>
          <a
            className={headerLinkClass(isCurrent(route, 'demo'))}
            data-testid="header-demo"
            href={siteHref(`${prefix}/live-demo/`)}
            aria-current={isCurrent(route, 'demo') ? 'page' : undefined}
          >
            {strings.liveDemo}
          </a>
          <a
            className="docs-header-link x-site-topnav-link"
            data-testid="header-github"
            href="https://github.com/xunserver/xui"
            target="_blank"
            rel="noreferrer"
          >
            {strings.github}
          </a>
        </nav>

        <div className="docs-header-actions">
          <a
            className="docs-header-link x-site-header-utility"
            href={siteHref(`${prefix}/guides/ai/`)}
            aria-current={route.kind === 'guide' && route.slug === 'ai' ? 'page' : undefined}
          >
            {strings.aiGuide}
          </a>
          <a className="docs-header-link x-site-header-utility" href={siteHref('/components.json')}>
            {strings.manifest}
          </a>
          <LanguageToggle route={route} search={search} hash={hash} />
          <ThemeToggle lang={lang} />
          <DensityToggle lang={lang} />
          <button
            type="button"
            ref={menuButtonRef}
            className="x-site-menu-toggle"
            data-testid="docs-mobile-nav"
            aria-expanded={mobileOpen}
            aria-controls="docs-mobile-navigation"
            aria-label={mobileOpen ? strings.menuClose : strings.menuToggle}
            onClick={() => setMobileOpen((open) => !open)}
          >
            <MenuIcon open={mobileOpen} />
          </button>
        </div>
      </header>

      {!isReading ? (
        <div
          id="docs-mobile-navigation"
          className="x-site-mobile-panel"
          data-x-open={mobileOpen ? 'true' : 'false'}
          onClick={closeFromPanel}
        >
          <MobileQuickLinks route={route} />
          <Nav route={route} mobileOpen={mobileOpen} />
        </div>
      ) : null}

      <div className="docs-body">
        {isReading ? (
          <aside
            className="docs-sidebar"
            id="docs-mobile-navigation"
            onClick={closeFromPanel}
          >
            <MobileQuickLinks route={route} />
            <Nav route={route} mobileOpen={mobileOpen} />
          </aside>
        ) : null}
        <main id="main" className="docs-main" tabIndex={-1}>
          {children}
        </main>
      </div>

      <footer className="docs-footer">
        <div className="x-site-footer-inner">
          <div className="x-site-footer-brand-block">
            <a className="x-site-footer-brand" href={siteHref(lang === 'en' ? '/en/' : '/')}>
              <BrandMark />
              <span>XUI</span>
            </a>
            <p className="x-site-footer-source">{strings.footerSource}</p>
          </div>
          <nav className="x-site-footer-nav" aria-label={strings.footerNavLabel}>
            <div className="x-site-footer-column">
              <p className="x-site-footer-heading">{strings.footerDocsLinks}</p>
              <a href={siteHref(`${prefix}/guides/installation/`)}>{strings.installation}</a>
              <a href={siteHref(`${prefix}/guides/theming/`)}>{strings.theming}</a>
              <a href={siteHref(`${prefix}/guides/ai/`)}>{strings.aiGuide}</a>
              <a href={siteHref(`${prefix}/guides/data-grid/`)}>{strings.dataGrid}</a>
            </div>
            <div className="x-site-footer-column">
              <p className="x-site-footer-heading">{strings.footerCompose}</p>
              <a href={siteHref(lang === 'en' ? '/en/' : '/')}>{strings.overview}</a>
              <a href={siteHref(`${prefix}/components/`)}>{strings.navComponents}</a>
              <a href={siteHref(`${prefix}/design-system/`)}>{strings.playground}</a>
              <a href={siteHref(`${prefix}/live-demo/`)}>{strings.liveDemo}</a>
              <a href="https://github.com/xunserver/xui" target="_blank" rel="noreferrer">
                <GitHubIcon />
                {strings.github}
              </a>
            </div>
            <div className="x-site-footer-column">
              <p className="x-site-footer-heading">{strings.artifacts}</p>
              <a href={siteHref('/components.json')}>components.json</a>
              <a href={siteHref(lang === 'en' ? '/llms-en.txt' : '/llms.txt')}>
                {lang === 'en' ? 'llms-en.txt' : 'llms.txt'}
              </a>
              <a
                href={siteHref(
                  lang === 'en' ? '/docs/components/en/button.md' : '/docs/components/button.md',
                )}
              >
                Markdown
              </a>
            </div>
          </nav>
        </div>
      </footer>
    </div>
  )
}
