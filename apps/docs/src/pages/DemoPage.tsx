import { useState } from 'react'
import { siteHref } from '../base'

export function DemoPage() {
  const [height, setHeight] = useState(760)
  return (
    <article className="docs-page" data-testid="demo-page">
      <p className="docs-eyebrow">Live demo</p>
      <h1>Trading terminal</h1>
      <p className="docs-lede">
        A reference application built with public XUI components: switch themes, drag panels, place an order, and
        pause the market feed. Every control comes from the documented component catalog.
      </p>
      <p className="docs-muted">
        Open the demo in <a href={siteHref('/demo/')} target="_blank" rel="noreferrer">its own tab</a> if you prefer a
        full-window view.
      </p>
      <iframe
        className="docs-demo-frame"
        data-testid="demo-frame"
        title="Trading terminal live demo"
        tabIndex={0}
        src={siteHref('/demo/')}
        style={{ height }}
        onLoad={(event) => {
          const document = event.currentTarget.contentDocument
          if (document === null) return
          setHeight(Math.max(760, document.documentElement.scrollHeight))
        }}
      />
    </article>
  )
}
