import { siteHref } from '../base'
import { ui } from '../i18n'
import type { Lang } from '../router'

export function NotFoundPage({ lang }: { lang: Lang }) {
  const strings = ui(lang)
  return (
    <article className="docs-page">
      <p className="docs-eyebrow">404</p>
      <h1>{strings.notFoundTitle}</h1>
      <p className="docs-lede">{strings.notFoundBody}</p>
      <p>
        <a href={siteHref(lang === 'en' ? '/en/components/' : '/components/')}>{strings.allComponents}</a>{' '}
        · <a href={siteHref(lang === 'en' ? '/en/' : '/')}>{strings.backHome}</a>
      </p>
    </article>
  )
}
