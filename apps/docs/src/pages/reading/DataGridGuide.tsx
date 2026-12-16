import { ExampleFrame } from '../../components/ExampleFrame'
import { Markdown } from '../../components/Markdown'
import { siteHref } from '../../base'
import { manifest } from '../../docs'
import { ui } from '../../i18n'
import type { Lang } from '../../router'
import { aiDataGridGuideCopy } from './ai-datagrid-guide-copy'
import { GuideNext } from './GuideNext'
import { TableScroll } from './TableScroll'
import './guide.css'

const DATA_GRID_EXAMPLES = ['basic', 'columns', 'controlled', 'realtime', 'manual-sorting'] as const

export function DataGridGuide({
  lang,
  stylesMarkdown,
}: {
  lang: Lang
  stylesMarkdown: string
}) {
  const strings = ui(lang)
  const copy = aiDataGridGuideCopy[lang].dataGrid
  const prefix = lang === 'en' ? '/en' : ''
  const dataGrid = manifest.components.find((component) => component.slug === 'data-grid')
  const markdownPath =
    lang === 'en' ? '/docs/components/en/data-grid.md' : '/docs/components/data-grid.md'
  const llmsPath = lang === 'en' ? '/llms-en.txt' : '/llms.txt'
  const examples = DATA_GRID_EXAMPLES.map((id) => {
    const example = dataGrid?.examples.find((entry) => entry.id === id)
    return {
      id,
      title: (lang === 'zh' ? example?.titleZh : example?.title) ?? id,
      description: (lang === 'zh' ? example?.descriptionZh : example?.description) ?? '',
    }
  })

  return (
    <article className="docs-page docs-guide-page x-guide-page x-datagrid-guide">
      <header className="x-guide-header">
        <h1>{strings.dataGrid}</h1>
        <p className="docs-guide-lede x-guide-lede">{copy.lede}</p>
      </header>

      <section
        className="docs-section x-guide-section"
        id="overview"
        data-testid="datagrid-overview"
      >
        <h2>{copy.overviewTitle}</h2>
        <p className="x-guide-copy">{copy.overviewBody}</p>
        <dl className="x-datagrid-facts" data-testid="datagrid-facts">
          <div>
            <dt>{copy.factsPackage}</dt>
            <dd>
              <code>{manifest.dataGrid.package}</code>
            </dd>
          </div>
          <div>
            <dt>{strings.versionLabel}</dt>
            <dd>
              <code>{manifest.dataGrid.version}</code>
            </dd>
          </div>
          <div>
            <dt>{copy.factsStability}</dt>
            <dd>
              <code>{manifest.dataGrid.stability}</code>
            </dd>
          </div>
          <div>
            <dt>{copy.factsGeometry}</dt>
            <dd>{copy.factsGeometryValue}</dd>
          </div>
        </dl>
        <p className="x-guide-copy x-guide-copy--muted">{copy.tableNote}</p>
        <h3>{copy.comparisonTitle}</h3>
        <TableScroll label={copy.comparisonTitle} className="x-datagrid-compare-scroll">
          <table className="x-datagrid-compare-table">
            <thead>
              <tr>
                <th scope="col">{copy.comparisonAspect}</th>
                <th scope="col">{copy.comparisonTable}</th>
                <th scope="col">{copy.comparisonGrid}</th>
              </tr>
            </thead>
            <tbody>
              {copy.comparisonRows.map((row) => (
                <tr key={row.aspect}>
                  <th scope="row">{row.aspect}</th>
                  <td>{row.table}</td>
                  <td>{row.grid}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableScroll>
      </section>

      <section
        className="docs-section x-guide-section x-datagrid-examples"
        id="examples"
        data-testid="docs-examples-section"
      >
        <h2>{copy.examplesTitle}</h2>
        <p className="x-guide-copy">{copy.examplesBody}</p>
        <div className="x-datagrid-example-list">
          {examples.map((example) => (
            <ExampleFrame
              key={example.id}
              slug="data-grid"
              id={example.id}
              title={example.title}
              description={example.description}
              lang={lang}
            />
          ))}
        </div>
      </section>

      <section
        className="docs-section x-guide-section"
        id="capabilities"
        data-testid="datagrid-capabilities"
      >
        <h2>{copy.capabilitiesTitle}</h2>
        <div className="x-datagrid-fact-grid">
          {copy.capabilities.map((capability) => (
            <div key={capability.title} className="x-datagrid-fact">
              <h3>{capability.title}</h3>
              <p className="x-guide-copy">{capability.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="docs-section x-guide-section" id="limits" data-testid="datagrid-limits">
        <h2>{copy.limitsTitle}</h2>
        <p className="x-guide-copy">{copy.limitsBody}</p>
        <div className="x-datagrid-fact-grid x-datagrid-limit-grid">
          {copy.limits.map((limit) => (
            <div key={limit.title} className="x-datagrid-fact x-datagrid-limit">
              <h3>{limit.title}</h3>
              <p className="x-guide-copy">{limit.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section
        className="docs-section x-guide-section"
        id="playground"
        data-testid="datagrid-playground"
      >
        <h2>{copy.playgroundTitle}</h2>
        <p className="x-guide-copy">{copy.playgroundBody}</p>
        <div className="x-datagrid-actions">
          <a
            className="x-guide-link x-datagrid-action"
            data-testid="datagrid-playground-grid"
            href={siteHref(`${prefix}/design-system/#grid`)}
          >
            {copy.playgroundGrid}
          </a>
          <a
            className="x-guide-link x-datagrid-action"
            data-testid="datagrid-playground-stress"
            href={siteHref(`${prefix}/design-system/#grid-stress`)}
          >
            {copy.playgroundStress}
          </a>
          <a
            className="x-guide-link x-datagrid-action"
            data-testid="datagrid-terminal-link"
            href={siteHref(`${prefix}/live-demo/`)}
          >
            {copy.terminalLink}
          </a>
        </div>
        <p className="x-guide-copy x-guide-copy--muted">{copy.terminalNote}</p>
      </section>

      <section
        className="docs-section x-guide-section"
        id="reference"
        data-testid="datagrid-reference"
      >
        <h2>{copy.referenceTitle}</h2>
        <p className="x-guide-copy">{copy.referenceBody}</p>
        <h3>{copy.stylesTitle}</h3>
        <p className="x-guide-copy">{copy.stylesBody}</p>
        <div className="x-datagrid-styles-code">
          <Markdown source={stylesMarkdown} lang={lang} />
        </div>
        <ul className="x-datagrid-reference-list">
          <li>
            <a
              className="x-guide-link"
              data-testid="datagrid-reference-api"
              href={siteHref(`${prefix}/components/data-grid/#api`)}
            >
              {copy.apiLink}
            </a>
          </li>
          <li>
            <a
              className="x-guide-link"
              data-testid="datagrid-reference-markdown"
              href={siteHref(markdownPath)}
            >
              {copy.markdownLink}
              {strings.labelSeparator}
              {markdownPath}
            </a>
          </li>
          <li>
            <a
              className="x-guide-link"
              data-testid="datagrid-reference-manifest"
              href={siteHref('/components.json')}
            >
              {copy.manifestLink}
              {strings.labelSeparator}/components.json
            </a>
          </li>
          <li>
            <a
              className="x-guide-link"
              data-testid="datagrid-reference-llms"
              href={siteHref(llmsPath)}
            >
              {copy.llmsLink}
              {strings.labelSeparator}
              {llmsPath}
            </a>
          </li>
        </ul>
      </section>

      <GuideNext lang={lang} title={copy.nextTitle} links={copy.next} />
    </article>
  )
}
