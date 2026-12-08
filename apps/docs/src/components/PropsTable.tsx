import type { DocPart, DocTypeShape } from '../docs'
import { localizedPropDescription } from '../docs'
import { ui } from '../i18n'
import type { Lang } from '../router'

function NativeProps({ part, lang }: { part: DocPart; lang: Lang }) {
  const strings = ui(lang)
  if (part.nativeProps.length === 0) return null
  const rows = part.nativeProps.map((prop) => (
    <tr key={prop.name}>
      <th scope="row">
        <code>{prop.name}</code>
      </th>
      <td>{lang === 'zh' ? prop.noteZh : prop.note}</td>
      <td className="docs-muted">—</td>
      <td className="docs-muted">—</td>
    </tr>
  ))
  return (
    <div className="docs-native-props">
      <h4>
        {strings.nativeProps} <code>&lt;{part.nativeElement}&gt;</code>
      </h4>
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
  return (
    <div className="docs-props" data-testid="docs-props">
      {parts.map((part) => (
        <section key={part.name} className="docs-props-part">
          <h3>
            <code>{part.name}</code>
            {part.element !== '' ? (
              <span className="docs-props-element">
                {' '}
                → <code>&lt;{part.element}&gt;</code>
              </span>
            ) : null}
          </h3>
          <p className="docs-props-type">
            {strings.propType}
            {strings.labelSeparator}<code>{part.propsType}</code>
          </p>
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
                  <tr key={prop.name}>
                    <th scope="row">
                      <code>{prop.name}</code>
                      {prop.optional ? <span className="docs-optional"> {strings.optional}</span> : null}
                    </th>
                    <td>{localizedPropDescription(prop, lang) || '—'}</td>
                    <td>
                      <code>{prop.type}</code>
                    </td>
                    <td>
                      {prop.default === undefined ? (
                        <span className="docs-muted">—</span>
                      ) : (
                        <code>{prop.default}</code>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          <NativeProps part={part} lang={lang} />
        </section>
      ))}
      {typeShapes.length > 0 ? (
        <section className="docs-type-shapes" data-testid="docs-type-shapes">
          <h3>{strings.typeShapes}</h3>
          {typeShapes.map((shape) => (
            <div key={shape.name} className="docs-type-shape">
              <h4>
                <code>{shape.name}</code>
              </h4>
              <pre>
                <code>{shape.declaration}</code>
              </pre>
            </div>
          ))}
        </section>
      ) : null}
    </div>
  )
}
