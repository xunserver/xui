import { Accordion } from '@xunserver/xui'

export default function AccordionBasic() {
  return (
    <div data-testid="example-accordion-basic">
      <Accordion.Root selectionMode="single" defaultValue="shipping">
        <Accordion.Item value="shipping">
          <Accordion.Header>
            <Accordion.Trigger>
              Shipping
              <Accordion.Indicator>+</Accordion.Indicator>
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>Ships today.</Accordion.Content>
        </Accordion.Item>
        <Accordion.Item value="returns">
          <Accordion.Header>
            <Accordion.Trigger>Returns</Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>Thirty-day returns.</Accordion.Content>
        </Accordion.Item>
      </Accordion.Root>
    </div>
  )
}
