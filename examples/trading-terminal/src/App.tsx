import { useCallback, useEffect, useState } from 'react'
import { Toast, Tooltip } from '@xunserver/xui'
import { marketData } from './store/market-data-store.js'
import { AppShell } from './shell/AppShell.js'
import { TopToolbar } from './shell/TopToolbar.js'
import { StatusBar } from './shell/StatusBar.js'
import { WidgetProbe } from './widgets/WidgetProbe.js'
import { StreamContext } from './store/stream-context.js'
import {
  DENSITY_STORAGE_KEY,
  SKIN_STORAGE_KEY,
  readQuery,
  readStoredPreference,
  resolveDensity,
  resolveSkin,
  writeStoredPreference,
  type Density,
  type Skin,
} from './preferences.js'
import {
  DEFAULT_LAYOUT,
  clearLayout,
  loadLayout,
  persistGroup,
  type LayoutGroup,
  type PersistedLayout,
} from './shell/layout.js'

export function App() {
  const [skin, setSkin] = useState<Skin>(() =>
    resolveSkin(readQuery('skin'), readStoredPreference(SKIN_STORAGE_KEY)),
  )
  const [density, setDensity] = useState<Density>(() =>
    resolveDensity(readQuery('density'), readStoredPreference(DENSITY_STORAGE_KEY)),
  )
  const [selectedSymbol, setSelectedSymbol] = useState('AAPL')
  const [layout, setLayout] = useState<PersistedLayout>(loadLayout)
  const [layoutKey, setLayoutKey] = useState(0)
  const staticMode = readQuery('static') !== null
  const widget = readQuery('widget')
  const [running, setRunning] = useState(true)

  const refreshQuotes = useCallback(() => {
    marketData.refresh()
  }, [])

  useEffect(() => {
    if (staticMode || !running) {
      marketData.stop()
      return
    }
    const stop = marketData.start(250)
    return stop
  }, [staticMode, running])

  useEffect(() => {
    if (!staticMode) return
    const host = window as unknown as {
      __terminalDebug?: {
        getSubscriptionCounts: () => ReturnType<typeof marketData.getSubscriptionCounts>
      }
    }
    host.__terminalDebug = {
      getSubscriptionCounts: () => marketData.getSubscriptionCounts(),
    }
    return () => {
      delete host.__terminalDebug
    }
  }, [staticMode])

  function changeSkin(next: Skin) {
    setSkin(next)
    writeStoredPreference(SKIN_STORAGE_KEY, next)
  }

  function changeDensity(next: Density) {
    setDensity(next)
    writeStoredPreference(DENSITY_STORAGE_KEY, next)
  }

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
      data-x-theme={skin}
      data-x-density={density}
      data-static={staticMode ? 'true' : 'false'}
      data-running={running ? 'true' : 'false'}
      data-testid="terminal-root"
    >
      <StreamContext.Provider value={{ paused: !running }}>
        <Toast.Provider>
          <Tooltip.Provider>
            {widget !== null ? (
              <WidgetProbe name={widget} skin={skin} density={density} />
            ) : (
              <>
                <TopToolbar
                  skin={skin}
                  density={density}
                  selectedSymbol={selectedSymbol}
                  onSkinChange={changeSkin}
                  onDensityChange={changeDensity}
                  onRefreshQuotes={refreshQuotes}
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
                <StatusBar
                  symbol={selectedSymbol}
                  running={running}
                  staticMode={staticMode}
                />
              </>
            )}
            <Toast.Viewport />
          </Tooltip.Provider>
        </Toast.Provider>
      </StreamContext.Provider>
    </div>
  )
}
