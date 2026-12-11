import { Drawer } from '@xunserver/xui'

export default function DrawerBasic() {
  return (
    <div data-testid="example-drawer-basic">
      <Drawer.Root>
        <Drawer.Trigger>Open filters</Drawer.Trigger>
        <Drawer.Content side="right">
          <Drawer.Header>
            <Drawer.Title>Filters</Drawer.Title>
            <Drawer.Description>Refine the blotter.</Drawer.Description>
          </Drawer.Header>
          <Drawer.Body>Venue and symbol filters.</Drawer.Body>
          <Drawer.Footer>
            <Drawer.Close>Close</Drawer.Close>
          </Drawer.Footer>
        </Drawer.Content>
      </Drawer.Root>
    </div>
  )
}
