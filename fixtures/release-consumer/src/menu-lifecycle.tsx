import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ContextMenu, DropdownMenu } from '@xunserver/xui'
import './menu-lifecycle.css'

const UNBROKEN = 'REC-' + '0123456789ABCDEF'.repeat(4) + '0123456789AB'
const indexes = Array.from({ length: 29 }, (_, index) => index)
const params = new URLSearchParams(window.location.search)
const theme = params.get('theme') ?? 'trading-dark'
const horizontalPadding = Number(params.get('pad') ?? 8)
const tightPadding = {
  top: 100,
  bottom: 100,
  left: horizontalPadding,
  right: horizontalPadding,
}

function DropdownOptions() {
  return (
    <>
      {indexes.map((index) => (
        <DropdownMenu.Item key={index}>Sub {index + 1}</DropdownMenu.Item>
      ))}
      <DropdownMenu.Item>{UNBROKEN}</DropdownMenu.Item>
    </>
  )
}

function ContextOptions() {
  return (
    <>
      {indexes.map((index) => (
        <ContextMenu.Item key={index}>Sub {index + 1}</ContextMenu.Item>
      ))}
      <ContextMenu.Item>{UNBROKEN}</ContextMenu.Item>
    </>
  )
}

function useMenuStyle() {
  const [width, setWidth] = useState<number | undefined>(205)
  const [transform, setTransform] = useState('translateY(1px)')
  return { width, setWidth, transform, setTransform }
}

function Controls({
  prefix,
  width,
  transform,
  setWidth,
  setTransform,
}: {
  prefix: string
  width: number | undefined
  transform: string
  setWidth: (value: number | undefined) => void
  setTransform: (value: string) => void
}) {
  return (
    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 6 }}>
      <button data-testid={`${prefix}-width-225`} onClick={() => setWidth(225)}>
        225
      </button>
      <button data-testid={`${prefix}-width-clear`} onClick={() => setWidth(undefined)}>
        clear width
      </button>
      <button
        data-testid={`${prefix}-transform-updated`}
        onClick={() => setTransform('translateY(2px)')}
      >
        transform 2
      </button>
      <button data-testid={`${prefix}-transform-clear`} onClick={() => setTransform('')}>
        clear transform
      </button>
      <output data-testid={`${prefix}-state`}>
        {width ?? 'auto'} / {transform || 'none'}
      </output>
    </div>
  )
}

function DropdownProbe({ positioned = false }: { positioned?: boolean }) {
  const { width, transform, setWidth, setTransform } = useMenuStyle()
  useEffect(() => {
    const host = window as unknown as Record<string, unknown>
    host.setDropdownWidth = setWidth
    host.setDropdownTransform = setTransform
  }, [setTransform, setWidth])
  return (
    <div style={{ position: 'fixed', left: '35%', top: positioned ? '46%' : '28%' }}>
      <DropdownMenu.Root>
        <DropdownMenu.Trigger data-testid="lifecycle-dropdown-trigger">
          Launch dropdown
        </DropdownMenu.Trigger>
        <DropdownMenu.Content data-testid="lifecycle-dropdown" style={{ width: 288 }}>
          <DropdownMenu.Sub>
            <DropdownMenu.SubTrigger data-testid="lifecycle-dropdown-sub-trigger">
              Nested
            </DropdownMenu.SubTrigger>
            <DropdownMenu.SubContent
              data-testid="lifecycle-dropdown-sub"
              distance={0}
              style={{ maxWidth: width, transform }}
              viewportPadding={tightPadding}
            >
              <DropdownOptions />
            </DropdownMenu.SubContent>
          </DropdownMenu.Sub>
          <DropdownOptions />
        </DropdownMenu.Content>
      </DropdownMenu.Root>
      <Controls
        prefix="lifecycle-dropdown"
        width={width}
        transform={transform}
        setWidth={setWidth}
        setTransform={setTransform}
      />
    </div>
  )
}

function ContextProbe({ positioned = false }: { positioned?: boolean }) {
  const { width, transform, setWidth, setTransform } = useMenuStyle()
  useEffect(() => {
    const host = window as unknown as Record<string, unknown>
    host.setContextWidth = setWidth
    host.setContextTransform = setTransform
  }, [setTransform, setWidth])
  return (
    <div style={{ position: 'fixed', left: '35%', top: positioned ? '46%' : '62%' }}>
      <ContextMenu.Root>
        <ContextMenu.Trigger tabIndex={0} data-testid="lifecycle-context-trigger">
          Right-click launch
        </ContextMenu.Trigger>
        <ContextMenu.Content data-testid="lifecycle-context" style={{ width: 288 }}>
          <ContextMenu.Sub>
            <ContextMenu.SubTrigger data-testid="lifecycle-context-sub-trigger">
              Nested
            </ContextMenu.SubTrigger>
            <ContextMenu.SubContent
              data-testid="lifecycle-context-sub"
              distance={100}
              style={{ maxWidth: width, transform }}
              viewportPadding={tightPadding}
            >
              <ContextOptions />
            </ContextMenu.SubContent>
          </ContextMenu.Sub>
          <ContextOptions />
        </ContextMenu.Content>
      </ContextMenu.Root>
      <Controls
        prefix="lifecycle-context"
        width={width}
        transform={transform}
        setWidth={setWidth}
        setTransform={setTransform}
      />
    </div>
  )
}

function App() {
  const single = params.get('kind')
  const content =
    single === 'dropdown' ? (
      <DropdownProbe positioned />
    ) : single === 'context' ? (
      <ContextProbe positioned />
    ) : (
      <>
        <DropdownProbe />
        <ContextProbe />
      </>
    )
  return (
    <div data-x-theme={theme} data-x-density="default" data-testid="lifecycle-root">
      {single === null ? content : <StrictMode>{content}</StrictMode>}
    </div>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
