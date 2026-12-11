import {
  DropdownMenu,
  NativeSelect,
  Toolbar,
  Tooltip,
} from '@xunserver/xui'
import { marketData } from '../store/market-data-store.js'
import { StrategyEditor } from '../domain/StrategyEditor.js'
import { SymbolPicker } from '../domain/SymbolPicker.js'

export interface TopToolbarProps {
  skin: 'trading-dark' | 'company'
  density: 'compact' | 'default' | 'comfortable'
  selectedSymbol: string
  onSkinChange: (skin: 'trading-dark' | 'company') => void
  onDensityChange: (density: 'compact' | 'default' | 'comfortable') => void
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
  onResetLayout,
  onSelectSymbol,
  running,
  onToggleRunning,
}: TopToolbarProps) {
  return (
    <header
      className="flex shrink-0 flex-wrap items-center gap-2 border-b border-xui-border bg-xui-surface-raised p-2"
      data-testid="top-toolbar"
    >
      <Toolbar.Root aria-label="Terminal actions" orientation="horizontal">
        <Tooltip.Root>
          <Tooltip.Trigger render={<Toolbar.Item type="button" />}>Refresh</Tooltip.Trigger>
          <Tooltip.Content side="bottom">Refresh quotes</Tooltip.Content>
        </Tooltip.Root>
        <Toolbar.Item type="button" onClick={() => marketData.tick()}>
          Tick
        </Toolbar.Item>
        <Toolbar.Separator />
        <Toolbar.Item type="button" data-testid="reset-layout" onClick={onResetLayout}>
          Reset layout
        </Toolbar.Item>
        <Toolbar.Item type="button" data-testid="stream-toggle" onClick={onToggleRunning}>
          {running ? 'Pause' : 'Resume'}
        </Toolbar.Item>
      </Toolbar.Root>
      <DropdownMenu.Root>
        <DropdownMenu.Trigger data-testid="view-menu-trigger">View</DropdownMenu.Trigger>
        <DropdownMenu.Content side="bottom" align="start">
          <DropdownMenu.Item onActivate={onResetLayout}>Reset layout</DropdownMenu.Item>
          <DropdownMenu.Item onActivate={() => marketData.tick()}>Refresh quotes</DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Root>
      <SymbolPicker value={selectedSymbol} onChange={onSelectSymbol} />
      <StrategyEditor />
      <label className="ml-auto flex items-center gap-1 text-xs text-xui-muted-foreground">
        Skin
        <NativeSelect
          data-testid="skin-select"
          value={skin}
          onChange={(event) => onSkinChange(event.currentTarget.value as 'trading-dark' | 'company')}
        >
          <option value="trading-dark">Trading dark</option>
          <option value="company">Company</option>
        </NativeSelect>
      </label>
      <label className="flex items-center gap-1 text-xs text-xui-muted-foreground">
        Density
        <NativeSelect
          data-testid="density-select"
          value={density}
          onChange={(event) =>
            onDensityChange(event.currentTarget.value as 'compact' | 'default' | 'comfortable')
          }
        >
          <option value="compact">Compact</option>
          <option value="default">Default</option>
          <option value="comfortable">Comfortable</option>
        </NativeSelect>
      </label>
    </header>
  )
}
