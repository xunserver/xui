import type { DocPart } from '../docs'

export function PropsTable({ parts }: { parts: DocPart[] }) {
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
        </section>
      ))}
    </div>
  )
}
