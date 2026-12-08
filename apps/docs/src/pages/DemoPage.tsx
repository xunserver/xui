import { useState } from 'react'
import { siteHref } from '../base'
import { ui } from '../i18n'
import type { Lang } from '../router'

export function DemoPage({ lang }: { lang: Lang }) {
  const strings = ui(lang)
  const [height, setHeight] = useState(760)
  return (
    <article className="docs-page" data-testid="demo-page">
      <p className="docs-eyebrow">{strings.demoTitle}</p>
      <h1>Trading terminal</h1>
      <p className="docs-lede">{strings.demoLede}</p>
      <p className="docs-muted">
        {lang === 'zh' ? '也可以' : 'Open the demo in'}{' '}
        <a href={siteHref('/demo/')} target="_blank" rel="noreferrer">
          {lang === 'zh' ? '在新标签页打开' : 'its own tab'}
        </a>
        {lang === 'zh' ? '查看全窗口版本。' : ' if you prefer a full-window view.'}
      </p>
      <iframe
        className="docs-demo-frame"
        data-testid="demo-frame"
        title={strings.demoFrameTitle}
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
