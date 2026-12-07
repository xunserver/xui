import type { DocPart, DocTypeShape } from '../docs'

function NativeProps({ part }: { part: DocPart }) {
  if (part.nativeProps.length === 0) return null
  if (part.props.length === 0) {
    return (
      <div className="docs-native-props">
        <h4>
          Native <code>&lt;{part.nativeElement}&gt;</code> props
        </h4>
        <table>
          <thead>
            <tr>
              <th scope="col">Prop</th>
              <th scope="col">Notes</th>
            </tr>
          </thead>
          <tbody>
            {part.nativeProps.map((prop) => (
              <tr key={prop.name}>
                <th scope="row">
                  <code>{prop.name}</code>
                </th>
                <td>{prop.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }
  return (
    <p className="docs-native-inline">
      Also accepts native <code>&lt;{part.nativeElement}&gt;</code> props:{' '}
      {part.nativeProps.map((prop, index) => (
        <span key={prop.name}>
          {index > 0 ? ', ' : null}
          <code>{prop.name}</code>
        </span>
      ))}
      .
    </p>
  )
}

export function PropsTable({
  parts,
  typeShapes = [],
}: {
  parts: DocPart[]
  typeShapes?: DocTypeShape[]
}) {
  return (
    <div className="docs-props" data-testid="docs-props">
      {parts.map((part) => (
        <section key={part.name} className="docs-props-part">
          <h3>
            <code>{part.name}</code>
            {part.element !== '' ? (
              <span className="docs-props-element">
                {' '}
                renders <code>&lt;{part.element}&gt;</code>
              </span>
            ) : null}
          </h3>
          <p className="docs-props-type">
            Props type: <code>{part.propsType}</code>
          </p>
          {part.props.length === 0 ? (
            <table>
              <thead>
                <tr>
                  <th scope="col">Prop</th>
                  <th scope="col">Type</th>
                  <th scope="col">Default</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td colSpan={3} className="docs-muted">
                    Only inherited native props; no component-specific props.
                  </td>
                </tr>
              </tbody>
            </table>
          ) : (
            <table>
              <thead>
                <tr>
                  <th scope="col">Prop</th>
                  <th scope="col">Type</th>
                  <th scope="col">Default</th>
                </tr>
              </thead>
              <tbody>
                {part.props.map((prop) => (
                  <tr key={prop.name}>
                    <th scope="row">
                      <code>{prop.name}</code>
                      {prop.optional ? <span className="docs-optional"> optional</span> : null}
                    </th>
                    <td>
                      <code>{prop.type}</code>
                    </td>
                    <td>{prop.default === undefined ? <span className="docs-muted">—</span> : <code>{prop.default}</code>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <NativeProps part={part} />
        </section>
      ))}
      {typeShapes.length > 0 ? (
        <section className="docs-type-shapes" data-testid="docs-type-shapes">
          <h3>Type shapes</h3>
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
