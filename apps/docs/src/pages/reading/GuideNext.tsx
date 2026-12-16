import { siteHref } from '../../base'
import type { Lang } from '../../router'
import type { GuideLink } from './guide-copy'

export function localizedGuideHref(lang: Lang, href: string): string {
  if (lang === 'en' && !href.startsWith('/en/') && href !== '/en') {
    return siteHref(`/en${href.startsWith('/') ? href : `/${href}`}`)
  }
  return siteHref(href)
}

export function GuideNext({
  lang,
  title,
  links,
}: {
  lang: Lang
  title: string
  links: GuideLink[]
}) {
  return (
    <section className="docs-guide-next x-guide-next" id="next" data-testid="guide-next">
      <h2>{title}</h2>
      <ul className="docs-guide-next-grid x-guide-next-grid">
        {links.map((link) => (
          <li key={link.href}>
            <a href={localizedGuideHref(lang, link.href)}>
              <strong>{link.title}</strong>
              <span>{link.body}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
