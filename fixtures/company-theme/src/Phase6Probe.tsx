'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { Panel, Resizable, Table, Toolbar, type ResizableLayout } from '@xunserver/xui'

declare global {
  interface Window {
    __xuiLayoutChangeCount?: number
    __xuiCommitCount?: number
    __xuiLastCommit?: { layout: Record<string, string>; isUserInteraction: boolean }
  }
}

const COMPONENTS = ['toolbar', 'panel', 'resizable', 'table'] as const
type Phase6Component = (typeof COMPONENTS)[number]

interface ProbeQuery {
  enabled: boolean
  component: Phase6Component | 'all'
  theme: string | undefined
  density: string | undefined
  state: string
}

function useProbeQuery(): ProbeQuery {
  const [query, setQuery] = useState<ProbeQuery>({
    enabled: false,
    component: 'all',
    theme: undefined,
    density: undefined,
    state: 'default',
  })
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const component = params.get('component') as Phase6Component | null
    const isPhase6 = component !== null && (COMPONENTS as readonly string[]).includes(component)
    setQuery({
      enabled: params.has('probe') || isPhase6,
      component: component ?? 'all',
      theme: params.get('theme') ?? undefined,
      density: params.get('density') ?? undefined,
      state: params.get('state') ?? 'default',
    })
  }, [])
  return query
}

function ToolbarSection({ vertical }: { vertical: boolean }) {
  return (
    <section aria-label="toolbar probe" data-testid="p6-toolbar" style={{ padding: 8 }}>
      <Toolbar.Root aria-label="Editor toolbar" orientation={vertical ? 'vertical' : 'horizontal'}>
        <Toolbar.Item>Bold</Toolbar.Item>
        <Toolbar.Item>Italic</Toolbar.Item>
        <Toolbar.Item disabled>Disabled</Toolbar.Item>
        <Toolbar.Item loading>Loading</Toolbar.Item>
        <Toolbar.Separator />
        <Toolbar.Link href="#help">Help</Toolbar.Link>
      </Toolbar.Root>
    </section>
  )
}

function RtlToolbarSection() {
  return (
    <section aria-label="rtl toolbar probe" data-testid="p6-toolbar-rtl">
      <Toolbar.Root aria-label="RTL toolbar" orientation="horizontal" dir="rtl">
        <Toolbar.Item>One</Toolbar.Item>
        <Toolbar.Item>Two</Toolbar.Item>
        <Toolbar.Item>Three</Toolbar.Item>
      </Toolbar.Root>
    </section>
  )
}

function PanelSection() {
  return (
    <section aria-label="panel probe" data-testid="p6-panel">
      <Panel.Root>
        <Panel.Header>Positions</Panel.Header>
        <Panel.Body>Panel body content</Panel.Body>
      </Panel.Root>
    </section>
  )
}

type ResizeMode = 'default' | 'nested' | 'disabled' | 'restored' | 'constraints' | 'collapse'
const RESIZE_MODES: ResizeMode[] = [
  'default',
  'nested',
  'disabled',
  'restored',
  'constraints',
  'collapse',
]

function ResizableSection({ mode }: { mode: ResizeMode }) {
  const nested = mode === 'nested'
  const disabled = mode === 'disabled'
  const restored = mode === 'restored'
  const constraints = mode === 'constraints'
  const initialLayout: ResizableLayout | undefined = restored
    ? { left: '55%', right: '45%' }
    : undefined
  return (
    <section aria-label="resizable probe" data-testid="p6-resizable" style={{ padding: 8 }}>
      <Resizable.Root
        orientation="horizontal"
        disabled={disabled}
        initialLayout={initialLayout}
        onLayoutChange={(layout) => {
          window.__xuiLayoutChangeCount = (window.__xuiLayoutChangeCount ?? 0) + 1
          void layout
        }}
        onLayoutCommit={(layout, detail) => {
          window.__xuiCommitCount = (window.__xuiCommitCount ?? 0) + 1
          window.__xuiLastCommit = { layout, isUserInteraction: detail.isUserInteraction }
        }}
        style={{ height: 240 }}
        data-testid="p6-resizable-root"
      >
        <Resizable.Panel
          id="left"
          data-testid="p6-resizable-left"
          initialSize={restored ? undefined : '35%'}
          minimum="120px"
          maximum={constraints ? '50%' : '60%'}
          allowCollapse={!constraints}
          collapsed={constraints ? undefined : '0%'}
        >
          <Panel.Root>
            <Panel.Body>Left</Panel.Body>
          </Panel.Root>
        </Resizable.Panel>
        <Resizable.Handle
          aria-label="Resize left panel"
          disabled={disabled}
          data-testid="p6-resizable-handle"
        />
        <Resizable.Panel id="right" data-testid="p6-resizable-right">
          {nested ? (
            <Resizable.Root orientation="vertical" style={{ height: '100%' }}>
              <Resizable.Panel id="top" data-testid="p6-resizable-top" initialSize="50%">
                <Panel.Root>
                  <Panel.Body>Top</Panel.Body>
                </Panel.Root>
              </Resizable.Panel>
              <Resizable.Handle aria-label="Resize top panel" />
              <Resizable.Panel id="bottom" data-testid="p6-resizable-bottom">
                <Panel.Root>
                  <Panel.Body>Bottom</Panel.Body>
                </Panel.Root>
              </Resizable.Panel>
            </Resizable.Root>
          ) : (
            <Panel.Root>
              <Panel.Body>Right</Panel.Body>
            </Panel.Root>
          )}
        </Resizable.Panel>
      </Resizable.Root>
    </section>
  )
}

function TableSection() {
  return (
    <section aria-label="table probe" data-testid="p6-table">
      <Table.Root>
        <Table.Caption>Positions</Table.Caption>
        <Table.Header>
          <Table.Row>
            <Table.Head scope="col">Symbol</Table.Head>
            <Table.Head scope="col">Qty</Table.Head>
            <Table.Head scope="col">P&amp;L</Table.Head>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          <Table.Row>
            <Table.Cell>AAPL</Table.Cell>
            <Table.Cell>10</Table.Cell>
            <Table.Cell>+120</Table.Cell>
          </Table.Row>
          <Table.Row>
            <Table.Cell>NVDA</Table.Cell>
            <Table.Cell>4</Table.Cell>
            <Table.Cell>-40</Table.Cell>
          </Table.Row>
        </Table.Body>
        <Table.Footer>
          <Table.Row>
            <Table.Cell>Total</Table.Cell>
            <Table.Cell>14</Table.Cell>
            <Table.Cell>+80</Table.Cell>
          </Table.Row>
        </Table.Footer>
      </Table.Root>
    </section>
  )
}

function renderSection(query: ProbeQuery): ReactNode {
  switch (query.component) {
    case 'toolbar':
      return <ToolbarSection vertical={query.state === 'vertical'} />
    case 'panel':
      return <PanelSection />
    case 'resizable':
      return (
        <ResizableSection
          mode={
            (RESIZE_MODES.includes(query.state as ResizeMode)
              ? query.state
              : 'default') as ResizeMode
          }
        />
      )
    case 'table':
      return <TableSection />
    default:
      return null
  }
}

export function Phase6Probe() {
  const query = useProbeQuery()
  if (!query.enabled) return null
  const scopeProps: Record<string, string> = { 'data-testid': 'phase6-probe' }
  if (query.theme !== undefined) scopeProps['data-xui-theme'] = query.theme
  if (query.density !== undefined) scopeProps['data-xui-density'] = query.density

  if (query.component !== 'all') {
    return <div {...scopeProps}>{renderSection(query)}</div>
  }

  return (
    <div {...scopeProps}>
      <ToolbarSection vertical={false} />
      <RtlToolbarSection />
      <PanelSection />
      <ResizableSection mode="default" />
      <TableSection />
    </div>
  )
}
