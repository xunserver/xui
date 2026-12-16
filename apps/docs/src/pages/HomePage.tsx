import { Button } from '@xunserver/xui'
import { siteFacts } from '../docs'
import { PACKAGE_VERSIONS, quickStartSnippet } from '../site-facts'
import { siteHref } from '../base'
import type { Lang } from '../router'
import { HomeAi } from './brand/HomeAi'
import { HomeCodeFrame } from './brand/HomeCodeFrame'
import { homeCopy } from './brand/home-copy'
import { homeFactsView } from './brand/home-facts'
import { HomeGridDemo } from './brand/HomeGridDemo'
import { HomeHighlights } from './brand/HomeHighlights'
import { HomeThemePreview } from './brand/HomeThemePreview'
import { HomeWorkbench } from './brand/HomeWorkbench'
import './brand/home.css'

const quickStartCode: Record<Lang, string> = {
  zh: `# 应用入口：安装、样式顺序（DataGrid 与 Tailwind 可选）与最小 Button（保存更改）
${quickStartSnippet('zh')}`,
  en: `# app entry: install, style order (DataGrid and Tailwind optional), and a minimal Button (Save changes)
${quickStartSnippet('en')}`,
}

export function HomePage({ lang }: { lang: Lang }) {
  const copy = homeCopy[lang]
  const facts = homeFactsView(siteFacts)
  const buildDate = __SITE_BUILD_TIME__.slice(0, 10)
  const shortHash =
    siteFacts.sourceHash.length > 16
      ? `${siteFacts.sourceHash.slice(0, 16)}…`
      : siteFacts.sourceHash
  const npmPublishNote = PACKAGE_VERSIONS.repositoryVersionPublished
    ? copy.summary.npmPublished
    : copy.summary.npmUnpublished

  return (
    <article className="docs-page docs-home x-home">
      <section className="x-home-hero" aria-label={copy.title}>
        <div className="x-home-hero-copy">
          <p className="docs-eyebrow x-home-eyebrow">{copy.eyebrow}</p>
          <h1>{copy.title}</h1>
          <p className="x-home-subtitle">{copy.subtitle}</p>
          <p className="docs-lede x-home-lede">{copy.lede}</p>
          <div className="x-home-actions">
            <Button
              variant="primary"
              size="md"
              render={
                <a
                  href={siteHref(lang === 'en' ? '/en/components/' : '/components/')}
                  data-testid="home-cta-components"
                >
                  {copy.ctaComponents}
                </a>
              }
            />
            <Button
              variant="outline"
              size="md"
              render={
                <a
                  href={siteHref(lang === 'en' ? '/en/live-demo/' : '/live-demo/')}
                  data-testid="home-cta-demo"
                >
                  {copy.ctaDemo}
                </a>
              }
            />
            <Button
              variant="ghost"
              size="md"
              render={
                <a href="#quick-start" data-testid="home-cta-quickstart">
                  {copy.ctaQuickStart}
                </a>
              }
            />
          </div>
        </div>
        <HomeWorkbench lang={lang} />
      </section>

      <section
        className="x-home-summary"
        data-testid="site-status"
        aria-labelledby="home-summary-title"
      >
        <h2 id="home-summary-title" className="docs-visually-hidden">
          {copy.summary.title}
        </h2>
        <dl className="x-home-facts">
          <div className="x-home-fact">
            <dt>{copy.summary.core}</dt>
            <dd data-testid="home-fact-core">{facts.coreComponents}</dd>
          </div>
          <div className="x-home-fact">
            <dt>{copy.summary.themes}</dt>
            <dd>
              <span data-testid="home-fact-themes">{facts.officialThemeCount}</span>{' '}
              <span className="x-home-fact-detail">{facts.officialThemes.join(' · ')}</span>
            </dd>
          </div>
          <div className="x-home-fact">
            <dt>{copy.summary.densities}</dt>
            <dd>
              <span data-testid="home-fact-densities">{facts.densityCount}</span>{' '}
              <span className="x-home-fact-detail">{facts.densities.join(' · ')}</span>
            </dd>
          </div>
          <div className="x-home-fact">
            <dt>{copy.summary.grid}</dt>
            <dd data-testid="home-fact-grid">{facts.dataGridLabel}</dd>
          </div>
        </dl>
        <div className="x-home-facts-meta" data-testid="home-fact-meta">
          <span>
            {copy.summary.version} {facts.version} · {copy.summary.stage}{' '}
            {facts.releaseStage} · {facts.coreAndGridLabel}
          </span>
          <span>
            {copy.quickStart.npmChecked(
              PACKAGE_VERSIONS.npm.latest,
              PACKAGE_VERSIONS.npm.verifiedAt,
            )}{' '}
            · {npmPublishNote}
          </span>
          <span>
            {copy.summary.build}{' '}
            <time dateTime={__SITE_BUILD_TIME__} data-testid="home-fact-build">
              {__SITE_BUILD_TIME__}
            </time>{' '}
            · {copy.summary.source} {__SITE_BUILD_TIME_SOURCE__}
          </span>
          <span
            data-testid="home-fact-hash"
            data-x-source-hash={siteFacts.sourceHash}
            title={siteFacts.sourceHash}
          >
            {copy.summary.hash} {shortHash}
          </span>
          <span>
            {copy.summary.lastUpdated} {buildDate}
          </span>
        </div>
      </section>

      <HomeHighlights lang={lang} />
      <HomeGridDemo lang={lang} />
      <HomeThemePreview lang={lang} />
      <HomeAi lang={lang} />

      <section
        id="quick-start"
        className="x-home-section x-home-quickstart"
        aria-labelledby="home-quickstart-title"
      >
        <header className="x-home-section-head">
          <div>
            <h2 id="home-quickstart-title">{copy.quickStart.heading}</h2>
            <p className="x-home-section-lede">{copy.quickStart.lede}</p>
          </div>
          <div className="x-home-section-links">
            <a
              data-testid="home-quickstart-link"
              href={siteHref(
                lang === 'en' ? '/en/guides/installation/' : '/guides/installation/',
              )}
            >
              {copy.quickStart.guideLink} <span aria-hidden="true">↗</span>
            </a>
          </div>
        </header>
        <div className="x-home-quickstart-grid">
          <HomeCodeFrame
            code={quickStartCode[lang]}
            label={copy.quickStart.codeLabel}
            copyLabel={copy.copyCode}
            copiedLabel={copy.copied}
            failedLabel={copy.copyFailed}
            testId="home-quickstart"
            prose
          />
          <aside className="x-home-quickstart-meta">
            <p>
              <code>{facts.packageName}</code>
            </p>
            <p>
              {copy.summary.version} {facts.version} · {copy.summary.stage}{' '}
              {facts.releaseStage}
            </p>
            <p>
              {copy.quickStart.npmChecked(
                PACKAGE_VERSIONS.npm.latest,
                PACKAGE_VERSIONS.npm.verifiedAt,
              )}
            </p>
            <p>{npmPublishNote}</p>
            <p className="x-home-hint">{copy.quickStart.hint}</p>
          </aside>
        </div>
      </section>
    </article>
  )
}
