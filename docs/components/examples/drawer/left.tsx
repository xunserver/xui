import { Drawer } from '@xunserver/xui'

export default function DrawerLeft() {
  return (
    <div data-testid="example-drawer-left">
      <Drawer.Root>
        <Drawer.Trigger>Open watchlist</Drawer.Trigger>
        <Drawer.Content side="left">
          <Drawer.Header>
            <Drawer.Title>Watchlist</Drawer.Title>
            <Drawer.Description>Pinned symbols for this session.</Drawer.Description>
          </Drawer.Header>
          <Drawer.Body>
            <ul style={{ display: 'grid', gap: 8, margin: 0, paddingInlineStart: 20 }}>
              <li>AAPL · Apple</li>
              <li>MSFT · Microsoft</li>
              <li>NVDA · NVIDIA</li>
            </ul>
          </Drawer.Body>
          <Drawer.Footer>
            <Drawer.Close>Close</Drawer.Close>
          </Drawer.Footer>
        </Drawer.Content>
      </Drawer.Root>
    </div>
  )
}
