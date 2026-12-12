import { coreComponentCount, manifest } from '../docs'
import { HomeForm } from '../components/HomeForm'
import { Markdown } from '../components/Markdown'
import { siteHref } from '../base'
import { ui } from '../i18n'
import type { Lang } from '../router'

const quickStart: Record<Lang, string> = {
  zh: `pnpm add @xunserver/xui @xunserver/xui/theme.css

# 应用入口
import '@xunserver/xui/theme/trading-dark.css'
import '@xunserver/xui/styles.css'

import { Button } from '@xunserver/xui'

export function Example() {
  return <Button variant="primary">保存更改</Button>
}`,
  en: `pnpm add @xunserver/xui @xunserver/xui/theme.css

# app entry
import '@xunserver/xui/theme/trading-dark.css'
import '@xunserver/xui/styles.css'

import { Button } from '@xunserver/xui'

export function Example() {
  return <Button variant="primary">Save changes</Button>
}`,
}

export function HomePage({ lang }: { lang: Lang }) {
  const strings = ui(lang)
  return (
    <article className="docs-page docs-home">
      <div className="docs-home-hero">
        <div>
          <p className="docs-eyebrow">{strings.homeEyebrow(manifest.core.version, manifest.releaseStage)}</p>
          <h1>{strings.homeTitle}</h1>
          <p className="docs-lede">{strings.homeLede(manifest.core.version, manifest.dataGrid.version)}</p>
          <div className="docs-home-actions">
            <a className="docs-button-link" href={siteHref(lang === 'en' ? '/en/components/' : '/components/')}>
              {strings.browseComponents(coreComponentCount())}
            </a>
            <a
              className="docs-button-link docs-button-link-secondary"
              href={siteHref(lang === 'en' ? '/en/live-demo/' : '/live-demo/')}
            >
              {strings.openDemo}
            </a>
            <a
              className="docs-button-link docs-button-link-secondary"
              href={siteHref(lang === 'en' ? '/llms-en.txt' : '/llms.txt')}
            >
              {strings.readLlms}
            </a>
          </div>
        </div>
        <HomeForm lang={lang} />
      </div>
      <section className="docs-release-status" data-testid="site-status" aria-label={strings.statusCurrent}>
        <div>
          <span>{strings.statusVersion}</span>
          <strong>{__SITE_VERSION__}</strong>
        </div>
        <div>
          <span>{strings.statusComponents}</span>
          <strong>
            {coreComponentCount()} Core + DataGrid beta
          </strong>
        </div>
        <div>
          <span>{strings.statusDataGrid}</span>
          <strong>{manifest.dataGrid.version} beta</strong>
        </div>
        <div>
          <span>{strings.statusLastUpdated}</span>
          <strong>{__SITE_BUILD_TIME__.slice(0, 10)}</strong>
        </div>
      </section>
      <section className="docs-section">
        <h2>{strings.quickStart}</h2>
        <Markdown source={'```tsx\n' + quickStart[lang] + '\n```'} />
      </section>
      <section className="docs-section docs-home-grid">
        {strings.homeGrid.map((card) => (
          <div key={card.title}>
            <h2>{card.title}</h2>
            <p>{card.body}</p>
          </div>
        ))}
      </section>
      <section className="docs-section">
        <h2>{strings.manifestAtGlance}</h2>
        <dl className="docs-stat-grid">
          <div>
            <dt>{strings.coreComponents}</dt>
            <dd>{coreComponentCount()}</dd>
          </div>
          <div>
            <dt>{strings.dataGrid}</dt>
            <dd>{manifest.dataGrid.version} beta</dd>
          </div>
          <div>
            <dt>{strings.officialThemes}</dt>
            <dd>trading-dark, trading-light</dd>
          </div>
          <div>
            <dt>{strings.semanticTokens}</dt>
            <dd>{manifest.tokens.length}</dd>
          </div>
        </dl>
      </section>
    </article>
  )
}
