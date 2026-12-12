import { Collapsible } from '@xunserver/xui'

export default function CollapsibleBasic() {
  return (
    <div data-testid="example-collapsible-basic">
      <Collapsible.Root defaultOpen>
        <Collapsible.Trigger>
          Details
          <Collapsible.Indicator>+</Collapsible.Indicator>
        </Collapsible.Trigger>
        <Collapsible.Content>Position details and fees.</Collapsible.Content>
      </Collapsible.Root>
    </div>
  )
}
