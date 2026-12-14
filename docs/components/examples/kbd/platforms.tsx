import { Kbd } from '@xunserver/xui'

export default function KbdPlatforms() {
  return (
    <div
      data-testid="example-kbd-platforms"
      style={{ display: 'grid', gap: 8, justifyItems: 'start' }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        <span>macOS</span>
        <Kbd>⌘</Kbd>
        <span aria-hidden="true">+</span>
        <Kbd>K</Kbd>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        <span>Windows / Linux</span>
        <Kbd>Ctrl</Kbd>
        <span aria-hidden="true">+</span>
        <Kbd>K</Kbd>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        <Kbd>PageDown</Kbd>
        <Kbd>Backspace</Kbd>
        <Kbd>Shift</Kbd>
        <span aria-hidden="true">+</span>
        <Kbd>Enter</Kbd>
      </div>
    </div>
  )
}
