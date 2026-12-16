import { Breadcrumb } from '@xunserver/xui'

export default function BreadcrumbBasic() {
  return (
    <div data-testid="example-breadcrumb-basic">
      <Breadcrumb.Root aria-label="Breadcrumb: basic path">
        <Breadcrumb.List>
          <Breadcrumb.Item>
            <Breadcrumb.Link href="#workspace">Workspace</Breadcrumb.Link>
          </Breadcrumb.Item>
          <Breadcrumb.Separator>{'›'}</Breadcrumb.Separator>
          <Breadcrumb.Item>
            <Breadcrumb.Link href="#strategies">Strategies</Breadcrumb.Link>
          </Breadcrumb.Item>
          <Breadcrumb.Separator>{'›'}</Breadcrumb.Separator>
          <Breadcrumb.Item>
            <Breadcrumb.Page>Mean reversion</Breadcrumb.Page>
          </Breadcrumb.Item>
        </Breadcrumb.List>
      </Breadcrumb.Root>
    </div>
  )
}
