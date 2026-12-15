import {
  DropdownMenu,
  NativeSelect,
  Toolbar,
  Tooltip,
} from '@xunserver/xui'
import { marketData } from '../store/market-data-store.js'
import { StrategyEditor } from '../domain/StrategyEditor.js'
import { SymbolPicker } from '../domain/SymbolPicker.js'
import type { Density, Skin } from '../preferences.js'

export interface TopToolbarProps {
  skin: Skin
  density: Density
  selectedSymbol: string
  onSkinChange: (skin: Skin) => void
  onDensityChange: (density: Density) => void
  onRefreshQuotes: () => void
  onResetLayout: () => void
  onSelectSymbol: (symbol: string) => void
  running: boolean
  onToggleRunning: () => void
}

export function TopToolbar({
  skin,
  density,
  selectedSymbol,
  onSkinChange,
  onDensityChange,
  onRefreshQuotes,
  onResetLayout,
  onSelectSymbol,
  running,
  onToggleRunning,
}: TopToolbarProps) {
  return (
    <header
      className="terminal-toolbar flex shrink-0 flex-wrap items-center gap-2 border-b border-x-border bg-x-surface-raised px-2"
      data-testid="top-toolbar"
    >
      <div className="terminal-brand flex min-w-0 items-baseline gap-2" data-testid="terminal-brand">
        <span className="terminal-brand-name">XUI Trading Terminal</span>
        <span className="terminal-brand-mode">Simulation · 模拟交易演示</span>
      </div>
      <Toolbar.Root aria-label="Terminal actions" orientation="horizontal">
        <Tooltip.Root>
          <Tooltip.Trigger
            render={
              <Toolbar.Item
                type="button"
                data-testid="refresh-quotes"
                onClick={onRefreshQuotes}
              />
            }
          >
            Refresh
          </Tooltip.Trigger>
          <Tooltip.Content side="bottom">Refresh simulated quotes once</Tooltip.Content>
        </Tooltip.Root>
        <Tooltip.Root>
          <Tooltip.Trigger
            render={
              <Toolbar.Item
                type="button"
                data-testid="tick-quotes"
                onClick={() => marketData.tick()}
              />
            }
          >
            Tick
          </Tooltip.Trigger>
          <Tooltip.Content side="bottom">Advance one simulated tick</Tooltip.Content>
        </Tooltip.Root>
        <Toolbar.Separator />
        <Toolbar.Item type="button" data-testid="reset-layout" onClick={onResetLayout}>
          Reset layout
        </Toolbar.Item>
        <Toolbar.Item
          type="button"
          data-testid="stream-toggle"
          aria-pressed={!running}
          onClick={onToggleRunning}
        >
          {running ? 'Pause' : 'Resume'}
        </Toolbar.Item>
      </Toolbar.Root>
      <DropdownMenu.Root>
        <DropdownMenu.Trigger data-testid="view-menu-trigger">View</DropdownMenu.Trigger>
        <DropdownMenu.Content side="bottom" align="start">
          <DropdownMenu.Item onActivate={onResetLayout}>Reset layout</DropdownMenu.Item>
          <DropdownMenu.Item onActivate={onRefreshQuotes}>Refresh quotes</DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Root>
      <div className="terminal-symbol-picker-wrap">
        <SymbolPicker value={selectedSymbol} onChange={onSelectSymbol} />
      </div>
      <StrategyEditor />
      <label className="terminal-toolbar-field ml-auto">
        <span>Skin</span>
        <NativeSelect
          data-testid="skin-select"
          value={skin}
          onChange={(event) => onSkinChange(event.currentTarget.value as Skin)}
        >
          <option value="trading-dark">Trading dark</option>
          <option value="trading-light">Trading light</option>
          <option value="company">Company</option>
        </NativeSelect>
      </label>
      <label className="terminal-toolbar-field">
        <span>Density</span>
        <NativeSelect
          data-testid="density-select"
          value={density}
          onChange={(event) => onDensityChange(event.currentTarget.value as Density)}
        >
          <option value="compact">Compact</option>
          <option value="default">Default</option>
          <option value="comfortable">Comfortable</option>
        </NativeSelect>
      </label>
    </header>
  )
}
