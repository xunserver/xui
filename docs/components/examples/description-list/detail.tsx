import { Badge, DescriptionList, Kbd } from '@xunserver/xui'

export default function DescriptionListDetail() {
  return (
    <div data-testid="example-description-list-detail">
      <DescriptionList.Root>
        <DescriptionList.Term>Strategy</DescriptionList.Term>
        <DescriptionList.Description>
          <a href="#components">Mean reversion</a>
        </DescriptionList.Description>
        <DescriptionList.Term>Strategy ID</DescriptionList.Term>
        <DescriptionList.Description>
          STR-001-8F3A9C1E7B2D4F6A8C0E2B4D6F8A0C2E
        </DescriptionList.Description>
        <DescriptionList.Term>Status</DescriptionList.Term>
        <DescriptionList.Description>
          <Badge tone="success">Running</Badge>
        </DescriptionList.Description>
        <DescriptionList.Term>Created</DescriptionList.Term>
        <DescriptionList.Description>2026-12-01 09:30</DescriptionList.Description>
        <DescriptionList.Term>Updated</DescriptionList.Term>
        <DescriptionList.Description>2026-12-14 13:45</DescriptionList.Description>
        <DescriptionList.Term>Frequency</DescriptionList.Term>
        <DescriptionList.Description>
          <Kbd>⌘</Kbd> + <Kbd>K</Kbd>
        </DescriptionList.Description>
        <DescriptionList.Term>Version</DescriptionList.Term>
        <DescriptionList.Description>3.4.0</DescriptionList.Description>
        <DescriptionList.Term>Notes</DescriptionList.Term>
        <DescriptionList.Description>—</DescriptionList.Description>
      </DescriptionList.Root>
    </div>
  )
}
