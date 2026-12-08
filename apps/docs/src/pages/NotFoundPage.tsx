import { siteHref } from '../base'
export function NotFoundPage() {
  return (
    <article className="docs-page">
      <p className="docs-eyebrow">404</p>
      <h1>Page not found</h1>
      <p className="docs-lede">That route is not part of the XUI documentation.</p>
      <p>
        <a href={siteHref("/components/")}>Browse the components</a> or return to the <a href={siteHref("/")}>overview</a>.
      </p>
    </article>
  )
}
