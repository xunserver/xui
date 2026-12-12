import { Button, Drawer } from '@xunserver/xui'

const sides = ['top', 'right', 'bottom', 'left'] as const

export default function DrawerSides() {
  return (
    <div
      data-testid="example-drawer-sides"
      style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}
    >
      {sides.map((side) => (
        <Drawer.Root key={side}>
          <Drawer.Trigger>{`Open ${side}`}</Drawer.Trigger>
          <Drawer.Content side={side}>
            <Drawer.Header>
              <Drawer.Title>{`${side} drawer`}</Drawer.Title>
              <Drawer.Description>Each edge keeps its own entry direction.</Drawer.Description>
              <Drawer.Close aria-label="Close">×</Drawer.Close>
            </Drawer.Header>
            <Drawer.Body>
              <p style={{ margin: 0 }}>
                The panel is attached to the {side} edge without an extra outer margin or a second
                border. Header and footer actions stay reachable while the body scrolls.
              </p>
              {Array.from({ length: 12 }, (_, index) => (
                <p key={index} style={{ margin: '8px 0 0' }}>
                  {`Execution parameter ${index + 1}`}
                </p>
              ))}
            </Drawer.Body>
            <Drawer.Footer>
              <Drawer.Close>Cancel</Drawer.Close>
              <Button variant="primary">Save</Button>
            </Drawer.Footer>
          </Drawer.Content>
        </Drawer.Root>
      ))}
    </div>
  )
}
