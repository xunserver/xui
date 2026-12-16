import { Fragment } from 'react'
import { Breadcrumb } from '@xunserver/xui'

const path = [
  { label: 'Workspace', href: '#workspace' },
  { label: 'Strategies', href: '#strategies' },
  { label: 'Execution and risk controls', href: '#execution' },
  { label: 'Reconciliation history', href: '#history' },
  { label: 'STR-8F3A9C1E7B2D4F6A8C0E2B4D6F8A0C2E', href: '#strategy' },
]

export default function BreadcrumbLongPath() {
  return (
    <div data-testid="example-breadcrumb-long-path" style={{ maxWidth: 240 }}>
      <Breadcrumb.Root aria-label="Breadcrumb: long path">
        <Breadcrumb.List>
          {path.map((item) => (
            <Fragment key={item.href}>
              <Breadcrumb.Item>
                <Breadcrumb.Link href={item.href}>{item.label}</Breadcrumb.Link>
              </Breadcrumb.Item>
              <Breadcrumb.Separator>{'›'}</Breadcrumb.Separator>
            </Fragment>
          ))}
          <Breadcrumb.Item>
            <Breadcrumb.Page>Overview</Breadcrumb.Page>
          </Breadcrumb.Item>
        </Breadcrumb.List>
      </Breadcrumb.Root>
    </div>
  )
}
