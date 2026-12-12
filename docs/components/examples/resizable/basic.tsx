import { Resizable } from '@xunserver/xui'

export default function ResizableBasic() {
  return (
    <div data-testid="example-resizable-basic" style={{ height: 220 }}>
      <Resizable.Root style={{ height: '100%' }}>
        <Resizable.Panel id="sidebar" initialSize="40%">
          Sidebar
        </Resizable.Panel>
        <Resizable.Handle aria-label="Resize sidebar" />
        <Resizable.Panel id="main">Main</Resizable.Panel>
      </Resizable.Root>
    </div>
  )
}
