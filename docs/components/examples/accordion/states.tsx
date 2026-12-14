import { Accordion } from '@xunserver/xui'

export default function AccordionStates() {
  return (
    <div data-testid="example-accordion-states" style={{ width: '100%', maxWidth: 520 }}>
      <Accordion.Root selectionMode="single" defaultValue="open" allowCollapse>
        <Accordion.Item value="open">
          <Accordion.Header>
            <Accordion.Trigger>
              <span>Open section</span>
              <Accordion.Indicator />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>
            This section starts open. The indicator rotates but the title stays on the same axis.
          </Accordion.Content>
        </Accordion.Item>
        <Accordion.Item value="closed">
          <Accordion.Header>
            <Accordion.Trigger>
              <span>Closed section</span>
              <Accordion.Indicator />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>Closed content.</Accordion.Content>
        </Accordion.Item>
        <Accordion.Item value="disabled" disabled>
          <Accordion.Header>
            <Accordion.Trigger>
              <span>Disabled section</span>
              <Accordion.Indicator />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>Disabled content.</Accordion.Content>
        </Accordion.Item>
      </Accordion.Root>
    </div>
  )
}
