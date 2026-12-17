import { Resizable } from '@xunserver/xui'

export default function ResizableBasic() {
  return (
    <div data-testid="example-resizable-basic" style={{ height: 220 }}>
      <Resizable.Root style={{ height: '100%' }}>
        <Resizable.Panel id="x-resizable-basic-sidebar" initialSize="40%">
          Sidebar
        </Resizable.Panel>
        <Resizable.Handle aria-label="Resize sidebar" />
        <Resizable.Panel id="x-resizable-basic-main">Main</Resizable.Panel>
      </Resizable.Root>
    </div>
  )
}
