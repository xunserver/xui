import type { DocPart, DocTypeShape } from '../docs'
import { localizedPropDescription } from '../docs'
import { CodeBlock } from './CodeBlock'
import { ui } from '../i18n'
import { readingStrings } from '../pages/reading/dictionary'
import { TableScroll } from '../pages/reading/TableScroll'
import type { Lang } from '../router'
import '../pages/reading/reading.css'

function NativeProps({ part, lang }: { part: DocPart; lang: Lang }) {
  const strings = ui(lang)
  const reading = readingStrings(lang)
  if (part.nativeProps.length === 0) return null
  const rows = part.nativeProps.map((prop) => (
    <tr key={prop.name} data-x-native-prop={prop.name}>
      <th scope="row">
        <code>{prop.name}</code>
      </th>
      <td>{lang === 'zh' ? prop.noteZh || prop.note : prop.note || '—'}</td>
      <td className="docs-muted">—</td>
      <td className="docs-muted">—</td>
    </tr>
  ))
  return (
    <div className="docs-native-props x-native-props">
      <h4>
        {strings.nativeProps} <code>&lt;{part.nativeElement}&gt;</code>
      </h4>
      <TableScroll
        label={`${part.name} ${reading.nativePropsTable}`}
        className="x-table-scroll--native"
      >
        <table>
          <thead>
            <tr>
              <th scope="col">{strings.propName}</th>
              <th scope="col">{strings.propDescription}</th>
              <th scope="col">{strings.propType}</th>
              <th scope="col">{strings.propDefault}</th>
            </tr>
          </thead>
          <tbody>{rows}</tbody>
        </table>
      </TableScroll>
    </div>
  )
}

export function PropsTable({
  parts,
  typeShapes = [],
  lang,
}: {
  parts: DocPart[]
  typeShapes?: DocTypeShape[]
  lang: Lang
}) {
  const strings = ui(lang)
  const reading = readingStrings(lang)
  return (
    <div className="docs-props x-props" data-testid="docs-props">
      {parts.map((part) => (
        <section key={part.name} className="docs-props-part x-props-part" data-x-part={part.name}>
          <div className="x-props-part-head">
            <h3>
              <code>{part.name}</code>
              {part.element !== '' ? (
                <span className="docs-props-element x-props-element">
                  {' '}
                  → <code>&lt;{part.element}&gt;</code>
                </span>
              ) : null}
            </h3>
            <p className="docs-props-type x-props-type">
              {strings.propType}
              {strings.labelSeparator}
              <code>{part.propsType}</code>
            </p>
          </div>
          <TableScroll
            label={`${part.name} ${reading.apiPropsTable}`}
            className="x-table-scroll--props"
          >
            <table>
              <thead>
                <tr>
                  <th scope="col">{strings.propName}</th>
                  <th scope="col">{strings.propDescription}</th>
                  <th scope="col">{strings.propType}</th>
                  <th scope="col">{strings.propDefault}</th>
                </tr>
              </thead>
              <tbody>
                {part.props.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="docs-muted">
                      {strings.onlyNativeProps}
                    </td>
                  </tr>
                ) : (
                  part.props.map((prop) => (
                    <tr
                      key={prop.name}
                      data-x-prop={prop.name}
                      data-x-optional={prop.optional ? 'true' : 'false'}
                    >
                      <th scope="row">
                        <code>{prop.name}</code>
                        {prop.optional ? (
                          <span className="docs-optional x-prop-flag x-prop-flag--optional">
                            {strings.optional}
                          </span>
                        ) : (
                          <span className="x-prop-flag x-prop-flag--required">
                            {reading.required}
                          </span>
                        )}
                      </th>
                      <td>{localizedPropDescription(prop, lang) || '—'}</td>
                      <td>
                        <code className="x-api-type">{prop.type}</code>
                      </td>
                      <td>
                        {prop.default === undefined ? (
                          <span className="docs-muted x-api-no-default">—</span>
                        ) : (
                          <code className="x-api-default">{prop.default}</code>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </TableScroll>
          <NativeProps part={part} lang={lang} />
        </section>
      ))}
      {typeShapes.length > 0 ? (
        <section className="docs-type-shapes x-type-shapes" data-testid="docs-type-shapes">
          <h3>{strings.typeShapes}</h3>
          {typeShapes.map((shape) => {
            const safeName = shape.name.replace(/[^A-Za-z0-9_-]/g, '-')
            const testId = `docs-type-shape-${safeName}`
            return (
              <div
                key={shape.name}
                className="docs-type-shape x-type-shape"
                data-x-prop-shape={shape.name}
              >
                <h4>
                  <code>{shape.name}</code>
                </h4>
                <CodeBlock
                  code={shape.declaration}
                  label={reading.typeDeclaration}
                  regionLabel={`${reading.typeDeclaration} ${shape.name}`}
                  copyLabel={strings.copyCode}
                  copiedLabel={strings.copied}
                  testId={testId}
                  language="tsx"
                  lang={lang}
                />
              </div>
            )
          })}
        </section>
      ) : null}
    </div>
  )
}
