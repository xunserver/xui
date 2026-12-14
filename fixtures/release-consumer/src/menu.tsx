import { createRoot } from 'react-dom/client'
import { ContextMenu, DropdownMenu } from '@xunserver/xui'
import './menu.css'

const UNBROKEN = 'REC-' + '0123456789ABCDEF'.repeat(4) + '0123456789AB'
const theme = new URLSearchParams(window.location.search).get('theme') ?? 'trading-dark'
const tightPadding = { top: 100, bottom: 100, left: 8, right: 8 }
const indexes = Array.from({ length: 29 }, (_, index) => index)

function DropdownOptions({ prefix }: { prefix: string }) {
  return (
    <>
      {indexes.map((index) => (
        <DropdownMenu.Item key={index}>
          {prefix} {index + 1}
        </DropdownMenu.Item>
      ))}
      <DropdownMenu.Item>{UNBROKEN}</DropdownMenu.Item>
    </>
  )
}

function ContextOptions({ prefix }: { prefix: string }) {
  return (
    <>
      {indexes.map((index) => (
        <ContextMenu.Item key={index}>
          {prefix} {index + 1}
        </ContextMenu.Item>
      ))}
      <ContextMenu.Item>{UNBROKEN}</ContextMenu.Item>
    </>
  )
}

function App() {
  return (
    <div data-x-theme={theme} data-x-density="default" data-testid="release-menu-root">
      <div style={{ position: 'fixed', left: '35%', top: '46%' }}>
        <DropdownMenu.Root>
          <DropdownMenu.Trigger data-testid="release-menu-dropdown-trigger">
            Launch dropdown
          </DropdownMenu.Trigger>
          <DropdownMenu.Content data-testid="release-menu-dropdown">
            <DropdownMenu.Sub>
              <DropdownMenu.SubTrigger data-testid="release-menu-dropdown-sub-trigger">
                Nested
              </DropdownMenu.SubTrigger>
              <DropdownMenu.SubContent
                data-testid="release-menu-dropdown-sub"
                viewportPadding={tightPadding}
              >
                <DropdownOptions prefix="Sub" />
              </DropdownMenu.SubContent>
            </DropdownMenu.Sub>
            <DropdownOptions prefix="Root" />
          </DropdownMenu.Content>
        </DropdownMenu.Root>
      </div>

      <div style={{ position: 'fixed', left: '35%', top: '66%' }}>
        <ContextMenu.Root>
          <ContextMenu.Trigger tabIndex={0} data-testid="release-menu-context-trigger">
            Right-click launch
          </ContextMenu.Trigger>
          <ContextMenu.Content data-testid="release-menu-context">
            <ContextMenu.Sub>
              <ContextMenu.SubTrigger data-testid="release-menu-context-sub-trigger">
                Nested
              </ContextMenu.SubTrigger>
              <ContextMenu.SubContent
                data-testid="release-menu-context-sub"
                viewportPadding={tightPadding}
              >
                <ContextOptions prefix="Sub" />
              </ContextMenu.SubContent>
            </ContextMenu.Sub>
            <ContextOptions prefix="Root" />
          </ContextMenu.Content>
        </ContextMenu.Root>
      </div>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
