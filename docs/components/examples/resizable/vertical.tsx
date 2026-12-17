import { Resizable } from '@xunserver/xui'

export default function ResizableVertical() {
  return (
    <div data-testid="example-resizable-vertical" style={{ height: 220 }}>
      <Resizable.Root orientation="vertical" style={{ height: '100%' }}>
        <Resizable.Panel id="x-resizable-vertical-top" initialSize="50%" minimum="30%">
          <div style={{ padding: 12 }}>Top</div>
        </Resizable.Panel>
        <Resizable.Handle aria-label="Resize vertical panels" />
        <Resizable.Panel id="x-resizable-vertical-bottom" minimum="30%">
          <div style={{ padding: 12 }}>Bottom</div>
        </Resizable.Panel>
      </Resizable.Root>
    </div>
  )
}
