import { Accordion, Panel } from '@xunserver/xui'

const groups = Array.from({ length: 10 }, (_, index) => ({
  value: `group-${index + 1}`,
  title: `Group ${index + 1}: advanced execution parameters and risk controls`,
  body: `Long section content for group ${index + 1}. `.repeat(12),
}))

export default function AccordionDense() {
  return (
    <div data-testid="example-accordion-dense" style={{ maxWidth: 320, height: 260 }}>
      <Panel.Root style={{ height: '100%' }}>
        <Panel.Header>Dense sections</Panel.Header>
        <Panel.Body>
          <Accordion.Root selectionMode="single" defaultValue="group-1" allowCollapse>
            {groups.map((group) => (
              <Accordion.Item key={group.value} value={group.value}>
                <Accordion.Header>
                  <Accordion.Trigger>
                    <span>{group.title}</span>
                    <Accordion.Indicator />
                  </Accordion.Trigger>
                </Accordion.Header>
                <Accordion.Content>{group.body}</Accordion.Content>
              </Accordion.Item>
            ))}
          </Accordion.Root>
        </Panel.Body>
      </Panel.Root>
    </div>
  )
}
