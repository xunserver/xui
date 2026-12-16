import { CodeBlock } from '../../components/CodeBlock'
import { DENSITIES, siteFacts } from '../../docs'
import {
  INSTALL_COMMAND,
  PACKAGE_NAME,
  PACKAGE_VERSIONS,
  STYLE_IMPORT_STEPS,
  buttonExampleSnippet,
  styleImportSnippet,
} from '../../site-facts'
import { ui } from '../../i18n'
import type { Lang } from '../../router'
import { GuideNext } from './GuideNext'
import { guideCopy } from './guide-copy'
import { ThemePreview } from './ThemePreview'
import './guide.css'

function styleStep(id: string) {
  return STYLE_IMPORT_STEPS.find((step) => step.id === id)
}

export function InstallationGuide({ lang }: { lang: Lang }) {
  const strings = ui(lang)
  const guide = guideCopy[lang].installation
  const published = PACKAGE_VERSIONS.repositoryVersionPublished
  const defaultTheme = siteFacts.officialThemes[0] ?? 'trading-dark'
  const defaultDensity = DENSITIES[0] ?? 'compact'
  const setupCode = `<html data-x-theme="${defaultTheme}" data-x-density="${defaultDensity}">`
  const dataGridStep = styleStep('data-grid')
  const tailwindStep = styleStep('tailwind')
  const dataGridSpecifier = dataGridStep?.specifiers[0] ?? '@xunserver/xui/data-grid/styles.css'
  const tailwindSpecifier = tailwindStep?.specifiers[0] ?? '@xunserver/xui/tailwind'
  const dataGridStyleCode = `@import "${dataGridSpecifier}";`
  const tailwindStyleCode = `@import "${tailwindSpecifier}";`
  const versionNote = guide.versionNote(
    PACKAGE_VERSIONS.repository.version,
    PACKAGE_VERSIONS.npm.latest,
    PACKAGE_VERSIONS.npm.command,
    PACKAGE_VERSIONS.npm.verifiedAt,
  )

  return (
    <article className="docs-page docs-guide-page x-guide-page x-installation-guide">
      <header className="x-guide-header">
        <h1>{strings.installation}</h1>
        <p className="docs-guide-lede x-guide-lede">{guide.lede}</p>
      </header>

      <div className="docs-guide-steps x-guide-steps">
        <section className="docs-guide-step x-guide-step" id="install" data-testid="guide-step-install">
          <span className="docs-step-index x-guide-step-index" aria-hidden="true">
            1
          </span>
          <div className="docs-guide-step-body x-guide-step-body">
            <h2>{guide.installTitle}</h2>
            <p className="x-guide-copy">{guide.installBody}</p>
            <div
              className="x-install-versions"
              data-testid="install-versions"
              data-x-repo-version={PACKAGE_VERSIONS.repository.version}
              data-x-npm-latest={PACKAGE_VERSIONS.npm.latest}
              data-x-repo-published={published ? 'true' : 'false'}
            >
              <div className="docs-package-card x-install-package-card">
                <span className="docs-package-badge x-package-badge">{guide.requiredLabel}</span>
                <strong>{PACKAGE_NAME}</strong>
                <p>{guide.packageBody}</p>
              </div>
              <dl className="x-version-facts">
                <div>
                  <dt>{guide.versionLabels.repository}</dt>
                  <dd>
                    <code data-testid="install-repository-version">
                      {PACKAGE_VERSIONS.repository.version}
                    </code>
                  </dd>
                </div>
                <div>
                  <dt>{guide.versionLabels.npmLatest}</dt>
                  <dd>
                    <code data-testid="install-npm-latest">{PACKAGE_VERSIONS.npm.latest}</code>
                  </dd>
                </div>
                <div>
                  <dt>{guide.versionLabels.publishStatus}</dt>
                  <dd
                    data-testid="install-publish-status"
                    data-x-published={published ? 'true' : 'false'}
                    data-state={published ? 'published' : 'unpublished'}
                  >
                    {published ? guide.publishedText : guide.notPublishedText}
                  </dd>
                </div>
                <div>
                  <dt>{guide.versionLabels.releaseStage}</dt>
                  <dd>
                    <code>{PACKAGE_VERSIONS.repository.releaseStage}</code>
                  </dd>
                </div>
                <div className="x-version-fact-wide">
                  <dt>{guide.versionLabels.verifiedAt}</dt>
                  <dd>
                    <code>{PACKAGE_VERSIONS.npm.verifiedAt}</code>{' '}
                    <code>{PACKAGE_VERSIONS.npm.command}</code>
                  </dd>
                </div>
              </dl>
            </div>
            <p className="x-guide-copy x-guide-copy--muted">{versionNote}</p>
            <CodeBlock
              code={INSTALL_COMMAND}
              label={guide.installCodeLabel}
              copyLabel={strings.copyCode}
              copiedLabel={strings.copied}
              testId="docs-code-install"
              language="bash"
            />
          </div>
        </section>

        <section className="docs-guide-step x-guide-step" id="styles" data-testid="guide-step-styles">
          <span className="docs-step-index x-guide-step-index" aria-hidden="true">
            2
          </span>
          <div className="docs-guide-step-body x-guide-step-body">
            <h2>{guide.orderTitle}</h2>
            <p className="x-guide-copy">{guide.orderBody}</p>
            <ol className="x-style-order" data-testid="style-import-steps">
              {STYLE_IMPORT_STEPS.map((step) => (
                <li
                  key={step.id}
                  data-x-style-step={step.id}
                  data-x-step-required={step.required ? 'true' : 'false'}
                >
                  <div className="x-style-order-head">
                    <strong>{step.title[lang]}</strong>
                    <span className="x-style-requirement">
                      {step.required ? guide.requiredLabel : guide.optionalLabel}
                    </span>
                  </div>
                  <p>{step.note[lang]}</p>
                  <span className="x-style-specifiers">
                    {step.specifiers.map((specifier) => (
                      <code key={specifier}>{specifier}</code>
                    ))}
                  </span>
                </li>
              ))}
            </ol>
            <CodeBlock
              code={styleImportSnippet(lang)}
              label={guide.orderCodeLabel}
              copyLabel={strings.copyCode}
              copiedLabel={strings.copied}
              testId="docs-code-order"
              language="css"
            />
          </div>
        </section>

        <section className="docs-guide-step x-guide-step" id="setup" data-testid="guide-step-setup">
          <span className="docs-step-index x-guide-step-index" aria-hidden="true">
            3
          </span>
          <div className="docs-guide-step-body x-guide-step-body">
            <h2>{guide.setupTitle}</h2>
            <p className="x-guide-copy">{guide.setupBody}</p>
            <p className="x-guide-copy x-guide-copy--muted">{guide.setupValuesNote}</p>
            <CodeBlock
              code={setupCode}
              label={guide.setupTitle}
              copyLabel={strings.copyCode}
              copiedLabel={strings.copied}
              testId="docs-code-setup"
              language="html"
            />
          </div>
        </section>

        <section className="docs-guide-step x-guide-step" id="first" data-testid="guide-step-first">
          <span className="docs-step-index x-guide-step-index" aria-hidden="true">
            4
          </span>
          <div className="docs-guide-step-body x-guide-step-body">
            <h2>{guide.firstTitle}</h2>
            <p className="x-guide-copy">{guide.firstBody}</p>
            <CodeBlock
              code={buttonExampleSnippet(lang)}
              label={guide.firstTitle}
              copyLabel={strings.copyCode}
              copiedLabel={strings.copied}
              testId="docs-code-first"
              language="tsx"
            />
          </div>
        </section>
      </div>

      <section
        className="docs-section x-guide-section x-guide-optional"
        id="optional"
        data-testid="guide-optional"
      >
        <h2>{guide.optionalTitle}</h2>
        <p className="x-guide-copy">{guide.dataGridNote}</p>
        <div className="x-optional-grid">
          <div className="x-optional-block" data-testid="optional-data-grid">
            <h3>{dataGridStep?.title[lang] ?? 'DataGrid'}</h3>
            <p className="x-guide-copy x-guide-copy--muted">{dataGridStep?.note[lang] ?? ''}</p>
            <CodeBlock
              code={dataGridStyleCode}
              label={dataGridStep?.title[lang] ?? 'DataGrid'}
              copyLabel={strings.copyCode}
              copiedLabel={strings.copied}
              testId="docs-code-data-grid-style"
              language="css"
            />
          </div>
          <div className="x-optional-block" data-testid="optional-tailwind">
            <h3>{tailwindStep?.title[lang] ?? 'Tailwind'}</h3>
            <p className="x-guide-copy x-guide-copy--muted">{guide.tailwindNote}</p>
            <CodeBlock
              code={tailwindStyleCode}
              label={tailwindStep?.title[lang] ?? 'Tailwind'}
              copyLabel={strings.copyCode}
              copiedLabel={strings.copied}
              testId="docs-code-tailwind-style"
              language="css"
            />
          </div>
        </div>
        <div className="x-framework-notes" data-testid="framework-notes">
          <h3>{guide.frameworkTitle}</h3>
          <ul className="x-guide-list">
            {guide.frameworkNotes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </div>
      </section>

      <section
        className="docs-section x-guide-section"
        id="preview"
        data-testid="guide-preview"
      >
        <h2>{guide.previewTitle}</h2>
        <p className="x-guide-copy">{guide.previewBody}</p>
        <div className="docs-theme-cards x-theme-compare">
          <ThemePreview theme="trading-dark" lang={lang} />
          <ThemePreview theme="trading-light" lang={lang} />
        </div>
        <p className="x-guide-copy x-guide-copy--muted">
          {lang === 'zh'
            ? `官方主题：${siteFacts.officialThemes.join('、')}；密度：${DENSITIES.join('、')}。表单控件直接使用发布样式。`
            : `Official themes: ${siteFacts.officialThemes.join(', ')}; densities: ${DENSITIES.join(', ')}. The form controls use published styles directly.`}
        </p>
      </section>

      <GuideNext lang={lang} title={guide.nextTitle} links={guide.next} />
    </article>
  )
}
