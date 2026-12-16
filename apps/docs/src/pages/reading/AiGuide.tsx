import { CodeBlock } from '../../components/CodeBlock'
import { Markdown } from '../../components/Markdown'
import { rewriteMarkdownLinks, siteHref } from '../../base'
import { llms, llmsEn, manifest } from '../../docs'
import { ui } from '../../i18n'
import type { Lang } from '../../router'
import { aiDataGridGuideCopy, type AiArtifactKind } from './ai-datagrid-guide-copy'
import { GuideNext } from './GuideNext'
import { TableScroll } from './TableScroll'
import './guide.css'

function artifactPath(kind: AiArtifactKind, lang: Lang): string {
  switch (kind) {
    case 'human':
      return lang === 'en' ? '/en/components/button/' : '/components/button/'
    case 'markdown':
      return lang === 'en' ? '/docs/components/en/button.md' : '/docs/components/button.md'
    case 'tsx':
      return '/docs/examples/button/basic.tsx'
    case 'json':
      return '/components.json'
    case 'llms':
      return lang === 'en' ? '/llms-en.txt' : '/llms.txt'
  }
}

export function AiGuide({ lang }: { lang: Lang }) {
  const strings = ui(lang)
  const copy = aiDataGridGuideCopy[lang].ai
  const llmsPath = artifactPath('llms', lang)
  const llmsName = llmsPath.slice(1)
  const generated = lang === 'zh' ? llms : llmsEn
  const stepLinks: Record<number, Array<{ label: string; kind: AiArtifactKind }>> = {
    1: [
      { label: llmsName, kind: 'llms' },
      { label: 'components.json', kind: 'json' },
    ],
    2: [
      { label: 'Button', kind: 'human' },
      { label: 'button.md', kind: 'markdown' },
    ],
    3: [
      { label: 'basic.tsx', kind: 'tsx' },
      { label: 'components.json', kind: 'json' },
    ],
  }

  return (
    <article className="docs-page docs-guide-page x-guide-page x-ai-guide">
      <header className="x-guide-header">
        <h1>{strings.aiGuide}</h1>
        <p className="docs-guide-lede x-guide-lede">{copy.lede}</p>
      </header>

      <section
        className="docs-section x-guide-section x-ai-ready"
        id="ai-ready"
        data-testid="ai-ready"
      >
        <h2>{copy.readyTitle}</h2>
        <p className="x-guide-copy">{copy.readyBody}</p>
        <dl className="x-ai-facts" data-testid="ai-facts">
          <div>
            <dt>{copy.factLabels.package}</dt>
            <dd>
              <code>{manifest.core.package}</code>
            </dd>
          </div>
          <div>
            <dt>{copy.factLabels.version}</dt>
            <dd>
              <code>{manifest.core.version}</code>
            </dd>
          </div>
          <div>
            <dt>{copy.factLabels.sourceHash}</dt>
            <dd>
              <code>{manifest.sourceHash}</code>
            </dd>
          </div>
          <div>
            <dt>{copy.factLabels.components}</dt>
            <dd>{manifest.components.length}</dd>
          </div>
        </dl>
        <div className="x-ai-ready-points">
          {copy.readyPoints.map((point) => (
            <div key={point.title} className="x-ai-ready-point">
              <h3>{point.title}</h3>
              <p className="x-guide-copy">{point.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section
        className="docs-section x-guide-section"
        id="ai-workflow"
        data-testid="ai-workflow"
      >
        <h2>{copy.workflowTitle}</h2>
        <p className="x-guide-copy">{copy.workflowBody}</p>
        <ol className="x-ai-steps" data-testid="ai-steps">
          {copy.steps.map((step, index) => {
            const stepNumber = index + 1
            return (
              <li key={step.title} className="x-ai-step" data-testid={`ai-step-${stepNumber}`}>
                <div className="x-ai-step-head">
                  <span className="x-guide-step-index x-ai-step-index" aria-hidden="true">
                    {stepNumber}
                  </span>
                  <h3>{step.title}</h3>
                </div>
                <p className="x-guide-copy">{step.body}</p>
                <CodeBlock
                  code={step.instruction(lang, llmsName)}
                  label={step.codeLabel}
                  copyLabel={strings.copyCode}
                  copiedLabel={strings.copied}
                  testId={`docs-ai-instruction-${stepNumber}`}
                  language="text"
                  showLineNumbers={false}
                  lang={lang}
                />
                <p className="x-ai-step-links">
                  {(stepLinks[stepNumber] ?? []).map((link) => (
                    <a
                      key={`${stepNumber}-${link.kind}`}
                      className="x-guide-link"
                      href={siteHref(artifactPath(link.kind, lang))}
                    >
                      {link.label}
                    </a>
                  ))}
                </p>
              </li>
            )
          })}
        </ol>
      </section>

      <section
        className="docs-section x-guide-section"
        id="ai-artifacts"
        data-testid="ai-artifacts"
      >
        <h2>{copy.artifactsTitle}</h2>
        <p className="x-guide-copy">{copy.artifactsBody}</p>
        <TableScroll label={copy.artifactsTitle} className="x-ai-artifact-scroll">
          <table className="x-ai-artifact-table">
            <thead>
              <tr>
                <th scope="col">{copy.artifactColumns.artifact}</th>
                <th scope="col">{copy.artifactColumns.path}</th>
                <th scope="col">{copy.artifactColumns.responseType}</th>
                <th scope="col">{copy.artifactColumns.purpose}</th>
              </tr>
            </thead>
            <tbody>
              {copy.artifacts.map((artifact) => {
                const path = artifactPath(artifact.kind, lang)
                return (
                  <tr key={artifact.kind}>
                    <th scope="row">{artifact.title}</th>
                    <td>
                      <a
                        className="x-guide-link"
                        data-testid={`ai-artifact-${artifact.kind}`}
                        href={siteHref(path)}
                      >
                        {path}
                      </a>
                    </td>
                    <td>
                      <code>{artifact.responseType}</code>
                    </td>
                    <td>{artifact.purpose}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </TableScroll>
      </section>

      <section
        className="docs-section x-guide-section"
        id="generated-guide"
        data-testid="ai-generated-guide"
      >
        <h2>{copy.generatedTitle}</h2>
        <p className="x-guide-copy">{copy.generatedBody}</p>
        <p className="x-guide-copy">
          <a
            className="x-guide-link"
            data-testid="ai-raw-llms-link"
            href={siteHref(llmsPath)}
          >
            {copy.rawLinkLabel}
            {strings.labelSeparator}
            {llmsPath}
          </a>
        </p>
        <details className="x-ai-generated-details" data-testid="ai-generated-details" open>
          <summary className="x-ai-generated-summary">{copy.generatedSummary}</summary>
          <div className="x-ai-generated-content" data-testid="ai-generated-content">
            <Markdown
              source={rewriteMarkdownLinks(generated.replace(/^# XUI\s*/, ''))}
              lang={lang}
            />
          </div>
        </details>
      </section>

      <GuideNext lang={lang} title={copy.nextTitle} links={copy.next} />
    </article>
  )
}
