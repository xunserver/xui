export function NotFoundPage() {
  return (
    <article className="docs-page">
      <p className="docs-eyebrow">404</p>
      <h1>Page not found</h1>
      <p className="docs-lede">That route is not part of the XUI documentation.</p>
      <p>
        <a href="/components/">Browse the components</a> or return to the <a href="/">overview</a>.
      </p>
    </article>
  )
}
