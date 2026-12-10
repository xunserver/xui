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
  type DocComponent,
} from '../docs'
import { ExampleFrame } from '../components/ExampleFrame'
import { PropsTable } from '../components/PropsTable'
import { StatusBadge } from '../components/StatusBadge'
import { TableOfContents, type TocItem } from '../components/TableOfContents'
import { NotFoundPage } from './NotFoundPage'
import { siteHref } from '../base'
import { ui } from '../i18n'
import type { Lang } from '../router'

function Chips({ values }: { values: string[] }) {
  if (values.length === 0) return <span className="docs-muted">—</span>
  return (
    <ul className="docs-chips">
      {values.map((value) => (
        <li key={value}>
          <code>{value}</code>
        </li>
      ))}
    </ul>
  )
}

function ThemingSection({ component, lang }: { component: DocComponent; lang: Lang }) {
  const strings = ui(lang)
  return (
    <section className="docs-section" id="theming" data-testid="docs-theming">
      <h2>{strings.themeCustomization}</h2>
      <div className="docs-theming-grid">
        <div>
          <h3>{strings.classes}</h3>
          <Chips values={component.classes} />
        </div>
        <div>
          <h3>{strings.dataAttributes}</h3>
          <Chips values={component.dataAttributes} />
        </div>
        <div>
          <h3>{strings.cssVariables}</h3>
          <Chips values={component.cssVariables} />
        </div>
      </div>
    </section>
  )
}

function AccessibilitySection({ component, lang }: { component: DocComponent; lang: Lang }) {
  const strings = ui(lang)
  const keyboard = localizedKeyboard(component, lang)
  const notes = localizedA11yNotes(component, lang)
  return (
    <section className="docs-section" id="accessibility" data-testid="docs-accessibility">
      <h2>{strings.accessibility}</h2>
      <h3>{strings.keyboard}</h3>
      {keyboard.length === 0 ? (
        <p className="docs-muted">{strings.noA11y}</p>
      ) : (
        <table>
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
                  <code>{entry.keys}</code>
                </th>
                <td>{entry.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <h3>{strings.a11yNotes}</h3>
      {notes.length === 0 ? (
        <p className="docs-muted">{strings.noA11y}</p>
      ) : (
        <ul>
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
  const component = getComponent(slug)
  if (component === undefined) return <NotFoundPage lang={lang} />

  const categoryLabel = CATEGORY_LABELS[lang][component.category] ?? component.category
  const whenToUse = localizedWhenToUse(component, lang)
  const notes = localizedNotes(component, lang)
  const hasLocalizedContent = lang === 'en' || component.contentLocale === 'zh-CN'
  const related = component.related
    .map((relatedSlug) => getComponent(relatedSlug))
    .filter((relatedComponent): relatedComponent is DocComponent => relatedComponent !== undefined)

  const toc: TocItem[] = [{ id: 'examples', label: strings.codeExamples }]
  if (hasLocalizedContent && whenToUse.length > 0) toc.push({ id: 'when-to-use', label: strings.whenToUse })
  if (hasLocalizedContent && notes.length > 0) toc.push({ id: 'notes', label: strings.usageNotes })
  toc.push({ id: 'api', label: strings.api })
  toc.push({ id: 'theming', label: strings.themeCustomization })
  toc.push({ id: 'accessibility', label: strings.accessibility })
  if (related.length > 0) toc.push({ id: 'related', label: strings.related })

  return (
    <div className="docs-page-layout">
      <article className="docs-page docs-component-page">
        <header className="docs-component-intro">
          <p className="docs-eyebrow">
            {categoryLabel} · <code>{component.package}</code>
          </p>
          <div className="docs-title-row">
            <h1>
              {lang === 'zh' ? component.nameZh : component.name}
              {lang === 'zh' ? <span className="docs-title-en">{component.name}</span> : null}
            </h1>
            <StatusBadge stability={component.stability} lang={lang} />
          </div>
          <p className="docs-lede">{localizedSummary(component, lang)}</p>
          <p className="docs-imports">
            {strings.importLabel}
            {strings.labelSeparator}
            {component.imports.map((specifier) => (
              <code key={specifier}>{specifier}</code>
            ))}
            <span className="docs-since">
              {strings.sinceLabel} {component.since}
            </span>
          </p>
        </header>

        {!hasLocalizedContent ? (
          <aside className="docs-content-notice" data-testid="docs-content-notice">
            <p>{strings.noContent}</p>
            <a href={siteHref(componentPath(component, 'en'))}>{strings.viewEnglish}</a>
          </aside>
        ) : null}

        <section className="docs-section" id="examples" data-testid="docs-examples-section">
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
          <section className="docs-section" id="when-to-use">
            <h2>{strings.whenToUse}</h2>
            <ul className="docs-guidance-list">
              {whenToUse.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ) : null}

        {hasLocalizedContent && notes.length > 0 ? (
          <section className="docs-section" id="notes">
            <h2>{strings.usageNotes}</h2>
            <ul className="docs-guidance-list docs-guidance-notes">
              {notes.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ) : null}

        <section className="docs-section" id="api" data-testid="docs-props-section">
          <h2>{strings.api}</h2>
          {component.variants.length > 0 || component.sizes.length > 0 ? (
            <div className="docs-api-unions">
              {component.variants.length > 0 ? (
                <div>
                  <h3>{strings.variants}</h3>
                  <Chips values={component.variants} />
                </div>
              ) : null}
              {component.sizes.length > 0 ? (
                <div>
                  <h3>{strings.sizes}</h3>
                  <Chips values={component.sizes} />
                </div>
              ) : null}
            </div>
          ) : null}
          <PropsTable parts={component.parts} typeShapes={component.typeShapes} lang={lang} />
        </section>

        <ThemingSection component={component} lang={lang} />
        <AccessibilitySection component={component} lang={lang} />

        <section className="docs-section" id="related" data-testid="docs-related">
          <h2>{strings.related}</h2>
          {related.length === 0 ? (
            <p className="docs-muted">{strings.noRelated}</p>
          ) : (
            <ul className="docs-related-list">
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
      </article>
      <TableOfContents items={toc} lang={lang} />
    </div>
  )
}
