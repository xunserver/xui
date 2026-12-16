import { Kbd } from '@xunserver/xui'
import {
  CATEGORY_LABELS,
  componentPath,
  getComponent,
  localizedA11yNotes,
  localizedExampleDescription,
  localizedExampleTitle,
  localizedKeyboard,
  localizedName,
  localizedNotes,
  localizedSummary,
  localizedWhenToUse,
  showcaseCategoryPath,
  type DocComponent,
} from '../docs'
import { CodeBlock } from '../components/CodeBlock'
import { ExampleFrame } from '../components/ExampleFrame'
import { PropsTable } from '../components/PropsTable'
import { StatusBadge } from '../components/StatusBadge'
import { TableOfContents, type TocItem } from '../components/TableOfContents'
import { NotFoundPage } from './NotFoundPage'
import { readingStrings } from './reading/dictionary'
import { TableScroll } from './reading/TableScroll'
import { siteHref } from '../base'
import { ui } from '../i18n'
import type { Lang } from '../router'
import './reading/component.css'
import './reading/reading.css'

const KEY_TOKEN =
  /^(?:Enter|Space|Tab|Escape|Home|End|PageUp|PageDown|Arrow|ArrowUp|ArrowDown|ArrowLeft|ArrowRight|Shift|Ctrl|Alt|Meta|Context menu key|Character keys|0-9)$/

function KeyboardKeys({ keys }: { keys: string }) {
  if (!keys.includes('/') && !keys.includes('+')) {
    const trimmed = keys.trim()
    return KEY_TOKEN.test(trimmed) ? (
      <Kbd>{trimmed}</Kbd>
    ) : (
      <span className="x-key-text">{keys}</span>
    )
  }
  const parts = keys.split(/(\s*\/\s*|\+)/)
  return (
    <span className="x-key-list">
      {parts.map((part, index) => {
        if (/^\s*\/\s*$/.test(part)) {
          return (
            <span key={index} className="x-key-sep">
              /
            </span>
          )
        }
        if (part === '+') {
          return (
            <span key={index} className="x-key-sep">
              +
            </span>
          )
        }
        const trimmed = part.trim()
        if (trimmed.length === 0) return null
        return KEY_TOKEN.test(trimmed) ? (
          <Kbd key={index}>{trimmed}</Kbd>
        ) : (
          <span key={index} className="x-key-text">
            {trimmed}
          </span>
        )
      })}
    </span>
  )
}

function importDetails(component: DocComponent): { symbol: string; specifier: string; statement: string } {
  const namespaced = component.parts.some((part) => part.name.startsWith(`${component.name}.`))
  const partName = component.parts[0]?.name
  const symbol = namespaced || partName === undefined ? component.name : partName
  const specifier = component.imports.includes('@xunserver/xui')
    ? '@xunserver/xui'
    : (component.imports[0] ?? component.importPath)
  return {
    symbol,
    specifier,
    statement: `import { ${symbol} } from '${specifier}'`,
  }
}

function ComponentBreadcrumb({ component, lang }: { component: DocComponent; lang: Lang }) {
  const strings = ui(lang)
  const reading = readingStrings(lang)
  const prefix = lang === 'en' ? '/en' : ''
  const categoryLabel = CATEGORY_LABELS[lang][component.category] ?? component.category
  const categoryPath = showcaseCategoryPath(lang, component.category) ?? `${prefix}/components/`
  return (
    <nav
      className="x-breadcrumb"
      aria-label={reading.breadcrumbLabel}
      data-testid="docs-breadcrumb"
    >
      <ol>
        <li>
          <a href={siteHref(`${prefix}/components/`)}>{strings.navComponents}</a>
        </li>
        <li>
          <a href={siteHref(categoryPath)}>{categoryLabel}</a>
        </li>
        <li>
          <span aria-current="page">{localizedName(component, lang)}</span>
        </li>
      </ol>
    </nav>
  )
}

function UnionGroup({ title, values }: { title: string; values: string[] }) {
  if (values.length === 0) return null
  return (
    <div className="x-union-group">
      <h3>{title}</h3>
      <ul className="x-union-list">
        {values.map((value) => (
          <li key={value}>
            <code>{value}</code>
          </li>
        ))}
      </ul>
    </div>
  )
}

function ThemingSection({ component, lang }: { component: DocComponent; lang: Lang }) {
  const strings = ui(lang)
  const groups = [
    {
      key: 'classes',
      testId: 'docs-theming-classes',
      title: strings.classes,
      values: component.classes,
    },
    {
      key: 'data',
      testId: 'docs-theming-data',
      title: strings.dataAttributes,
      values: component.dataAttributes,
    },
    {
      key: 'css',
      testId: 'docs-theming-css',
      title: strings.cssVariables,
      values: component.cssVariables,
    },
  ] as const
  return (
    <section className="docs-section x-component-section" id="theming" data-testid="docs-theming">
      <h2>{strings.themeCustomization}</h2>
      <div className="x-theming-grid">
        {groups.map((group) => (
          <div key={group.key} className="x-theming-group" data-testid={group.testId}>
            <h3>
              {group.title}
              <span className="x-theming-count">{group.values.length}</span>
            </h3>
            {group.values.length === 0 ? (
              <p className="docs-muted x-theming-empty">—</p>
            ) : (
              <ul className="x-theming-list">
                {group.values.map((value) => (
                  <li key={value}>
                    <code>{value}</code>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </section>
  )
}

function AccessibilitySection({ component, lang }: { component: DocComponent; lang: Lang }) {
  const strings = ui(lang)
  const reading = readingStrings(lang)
  const keyboard = localizedKeyboard(component, lang)
  const notes = localizedA11yNotes(component, lang)
  return (
    <section
      className="docs-section x-component-section"
      id="accessibility"
      data-testid="docs-accessibility"
    >
      <h2>{strings.accessibility}</h2>
      <h3>{strings.keyboard}</h3>
      {keyboard.length === 0 ? (
        <p className="docs-muted">{strings.noA11y}</p>
      ) : (
        <TableScroll label={reading.keyboardTable} className="x-table-scroll--a11y">
          <table className="x-props-table x-a11y-table">
            <thead>
              <tr>
                <th scope="col">{strings.keyboardKeys}</th>
                <th scope="col">{strings.keyboardDescription}</th>
              </tr>
            </thead>
            <tbody>
              {keyboard.map((entry) => (
                <tr key={`${entry.keys}-${entry.description}`}>
                  <th scope="row">
                    <KeyboardKeys keys={entry.keys} />
                  </th>
                  <td>{entry.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableScroll>
      )}
      <h3>{strings.a11yNotes}</h3>
      {notes.length === 0 ? (
        <p className="docs-muted">{strings.noA11y}</p>
      ) : (
        <ul className="x-a11y-notes">
          {notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      )}
    </section>
  )
}

export function ComponentPage({ slug, lang }: { slug: string; lang: Lang }) {
  const strings = ui(lang)
  const reading = readingStrings(lang)
  const component = getComponent(slug)
  if (component === undefined) return <NotFoundPage lang={lang} />

  const whenToUse = localizedWhenToUse(component, lang)
  const notes = localizedNotes(component, lang)
  const hasLocalizedContent = lang === 'en' || component.contentLocale === 'zh-CN'
  const related = component.related
    .map((relatedSlug) => getComponent(relatedSlug))
    .filter((relatedComponent): relatedComponent is DocComponent => relatedComponent !== undefined)
  const importInfo = importDetails(component)
  const markdownHref = siteHref(
    lang === 'en'
      ? `/docs/components/en/${component.slug}.md`
      : `/docs/components/${component.slug}.md`,
  )

  const toc: TocItem[] = [{ id: 'examples', label: strings.codeExamples }]
  if (hasLocalizedContent && whenToUse.length > 0) toc.push({ id: 'when-to-use', label: strings.whenToUse })
  if (hasLocalizedContent && notes.length > 0) toc.push({ id: 'notes', label: strings.usageNotes })
  toc.push({ id: 'api', label: strings.api })
  toc.push({ id: 'theming', label: strings.themeCustomization })
  toc.push({ id: 'accessibility', label: strings.accessibility })
  if (related.length > 0) toc.push({ id: 'related', label: strings.related })

  return (
    <div className="docs-page-layout">
      <article className="docs-page docs-component-page x-component-page">
        <header className="docs-component-intro x-component-intro">
          <ComponentBreadcrumb component={component} lang={lang} />
          <div className="docs-title-row x-title-row">
            <h1>
              {lang === 'zh' ? component.nameZh : component.name}
              {lang === 'zh' ? <span className="docs-title-en">{component.name}</span> : null}
            </h1>
          </div>
          <p className="docs-lede x-component-summary" data-testid="docs-summary">
            {localizedSummary(component, lang)}
          </p>
          <div className="x-component-meta" data-testid="docs-component-meta">
            <StatusBadge stability={component.stability} lang={lang} />
            <span className="x-meta-item">
              <span className="x-meta-label">{strings.packageLabel}</span>
              <code>{component.package}</code>
            </span>
            <span className="x-meta-item">
              <span className="x-meta-label">{strings.sinceLabel}</span>
              <code>{component.since}</code>
            </span>
            <span className="x-meta-item x-meta-imports">
              <span className="x-meta-label">{strings.importLabel}</span>
              {component.imports.map((specifier) => (
                <code key={specifier}>{specifier}</code>
              ))}
            </span>
          </div>
          <div className="x-component-tools">
            <div className="x-component-import">
              <CodeBlock
                code={importInfo.statement}
                label={reading.importExample}
                copyLabel={strings.copyCode}
                copiedLabel={strings.copied}
                testId="docs-import"
                language="tsx"
                showLineNumbers={false}
                focusablePre={false}
                lang={lang}
              />
            </div>
            <div className="x-component-tools-side">
              <nav
                className="x-quick-links"
                aria-label={reading.quickLinksLabel}
                data-testid="docs-quick-links"
              >
                <a href="#examples">{strings.codeExamples}</a>
                <a href="#api">{strings.api}</a>
              </nav>
            </div>
          </div>
        </header>

        {!hasLocalizedContent ? (
          <aside className="docs-content-notice x-content-notice" data-testid="docs-content-notice">
            <p>{strings.noContent}</p>
            <a href={siteHref(componentPath(component, 'en'))}>{strings.viewEnglish}</a>
          </aside>
        ) : null}

        <section
          className="docs-section x-component-section"
          id="examples"
          data-testid="docs-examples-section"
        >
          <h2>{strings.codeExamples}</h2>
          {component.examples.length === 0 ? (
            <p className="docs-muted">{strings.noExamples}</p>
          ) : (
            component.examples.map((example) => (
              <ExampleFrame
                key={example.id}
                slug={component.slug}
                id={example.id}
                title={localizedExampleTitle(example, lang)}
                description={localizedExampleDescription(example, lang)}
                lang={lang}
              />
            ))
          )}
        </section>

        {hasLocalizedContent && whenToUse.length > 0 ? (
          <section className="docs-section x-component-section" id="when-to-use">
            <h2>{strings.whenToUse}</h2>
            <ul className="docs-guidance-list x-guidance-list">
              {whenToUse.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ) : null}

        {hasLocalizedContent && notes.length > 0 ? (
          <section className="docs-section x-component-section" id="notes">
            <h2>{strings.usageNotes}</h2>
            <ul className="docs-guidance-list docs-guidance-notes x-guidance-list x-guidance-notes">
              {notes.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ) : null}

        <section
          className="docs-section x-component-section"
          id="api"
          data-testid="docs-props-section"
        >
          <h2>{strings.api}</h2>
          {component.variants.length > 0 || component.sizes.length > 0 ? (
            <div className="docs-api-unions x-api-unions">
              <UnionGroup title={strings.variants} values={component.variants} />
              <UnionGroup title={strings.sizes} values={component.sizes} />
            </div>
          ) : null}
          <PropsTable parts={component.parts} typeShapes={component.typeShapes} lang={lang} />
        </section>

        <ThemingSection component={component} lang={lang} />
        <AccessibilitySection component={component} lang={lang} />

        <section
          className="docs-section x-component-section"
          id="related"
          data-testid="docs-related"
        >
          <h2>{strings.related}</h2>
          {related.length === 0 ? (
            <p className="docs-muted">{strings.noRelated}</p>
          ) : (
            <ul className="docs-related-list x-related-list">
              {related.map((relatedComponent) => (
                <li key={relatedComponent.slug}>
                  <a href={siteHref(componentPath(relatedComponent, lang))}>
                    {localizedName(relatedComponent, lang)}
                  </a>{' '}
                  — {localizedSummary(relatedComponent, lang)}
                </li>
              ))}
            </ul>
          )}
        </section>

        <nav
          className="x-source-links"
          aria-label={reading.sourceLinksLabel}
          data-testid="docs-source-links"
        >
          <a href={markdownHref}>{reading.sourceMarkdown}</a>
          <a href={siteHref('/components.json')}>{strings.manifest}</a>
        </nav>
      </article>
      <TableOfContents items={toc} lang={lang} />
    </div>
  )
}
