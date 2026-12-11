import { useEffect, useState } from 'react'
import { Toast, Tooltip } from '@xunserver/xui'
import { marketData } from './store/market-data-store.js'
import { AppShell } from './shell/AppShell.js'
import { TopToolbar } from './shell/TopToolbar.js'
import { StatusBar } from './shell/StatusBar.js'
import { WidgetProbe } from './widgets/WidgetProbe.js'
import { StreamContext } from './store/stream-context.js'
import {
  DEFAULT_LAYOUT,
  clearLayout,
  loadLayout,
  persistGroup,
  type LayoutGroup,
  type PersistedLayout,
} from './shell/layout.js'

type Skin = 'trading-dark' | 'company'
type Density = 'compact' | 'default' | 'comfortable'

const SKIN_KEY = 'xui.trading-terminal.skin'
const DENSITY_KEY = 'xui.trading-terminal.density'

function query(name: string): string | null {
  return new URLSearchParams(window.location.search).get(name)
}

function readSkin(): Skin {
  return query('skin') === 'company' || localStorage.getItem(SKIN_KEY) === 'company'
    ? 'company'
    : 'trading-dark'
}

function readDensity(): Density {
  const requested = query('density')
  if (requested === 'default' || requested === 'comfortable' || requested === 'compact') {
    return requested
  }
  const value = localStorage.getItem(DENSITY_KEY)
  return value === 'default' || value === 'comfortable' ? value : 'compact'
}

export function App() {
  const [skin, setSkin] = useState<Skin>(readSkin)
  const [density, setDensity] = useState<Density>(readDensity)
  const [selectedSymbol, setSelectedSymbol] = useState('AAPL')
  const [layout, setLayout] = useState<PersistedLayout>(loadLayout)
  const [layoutKey, setLayoutKey] = useState(0)
  const staticMode = new URLSearchParams(window.location.search).has('static')
  const widget = new URLSearchParams(window.location.search).get('widget')
  const [running, setRunning] = useState(true)

  useEffect(() => {
    if (staticMode || !running) {
      marketData.stop()
      return
    }
    const stop = marketData.start(250)
    return stop
  }, [staticMode, running])

  useEffect(() => {
    localStorage.setItem(SKIN_KEY, skin)
  }, [skin])

  useEffect(() => {
    localStorage.setItem(DENSITY_KEY, density)
  }, [density])

  function commitLayout(group: LayoutGroup, next: Record<string, `${number}%`>) {
    persistGroup(group, next)
    setLayout((previous) => ({
      ...previous,
      groups: { ...previous.groups, [group]: next },
    }))
  }

  function resetLayout() {
    clearLayout()
    setLayout(DEFAULT_LAYOUT)
    setLayoutKey((value) => value + 1)
  }

  return (
    <div
      className="terminal-root flex h-dvh flex-col overflow-hidden"
      data-xui-theme={skin}
      data-xui-density={density}
      data-testid="terminal-root"
    >
      <StreamContext.Provider value={{ paused: !running }}>
      <Toast.Provider>
        <Tooltip.Provider>
          {widget !== null ? (
            <WidgetProbe name={widget} />
          ) : (
            <>
          <TopToolbar
            skin={skin}
            density={density}
            selectedSymbol={selectedSymbol}
            onSkinChange={setSkin}
            onDensityChange={setDensity}
            onResetLayout={resetLayout}
            onSelectSymbol={setSelectedSymbol}
            running={running}
            onToggleRunning={() => setRunning((value) => !value)}
          />
          <AppShell
            key={layoutKey}
            layout={layout}
            selectedSymbol={selectedSymbol}
            onSelectSymbol={setSelectedSymbol}
            onCommit={commitLayout}
          />
          <StatusBar symbol={selectedSymbol} />
            </>
          )}
          <Toast.Viewport />
        </Tooltip.Provider>
      </Toast.Provider>
      </StreamContext.Provider>
    </div>
  )
}
