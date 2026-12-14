import { Accordion } from '@xunserver/xui'

export default function AccordionBasic() {
  return (
    <div data-testid="example-accordion-basic" style={{ width: '100%', maxWidth: 520 }}>
      <Accordion.Root selectionMode="single" defaultValue="general">
        <Accordion.Item value="general">
          <Accordion.Header>
            <Accordion.Trigger>
              <span>General</span>
              <Accordion.Indicator />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>Strategy name, owner, and description.</Accordion.Content>
        </Accordion.Item>
        <Accordion.Item value="execution">
          <Accordion.Header>
            <Accordion.Trigger>
              <span>Execution</span>
              <Accordion.Indicator />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>Order type, venue, and size.</Accordion.Content>
        </Accordion.Item>
        <Accordion.Item value="risk">
          <Accordion.Header>
            <Accordion.Trigger>
              <span>Risk limits</span>
              <Accordion.Indicator />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>Daily loss and exposure limits.</Accordion.Content>
        </Accordion.Item>
      </Accordion.Root>
    </div>
  )
}
