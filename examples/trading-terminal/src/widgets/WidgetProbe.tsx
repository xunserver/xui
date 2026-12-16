import { BuyButton } from '../domain/BuyButton.js'
import { SellButton } from '../domain/SellButton.js'
import { PriceInput } from '../domain/PriceInput.js'
import { PnLCell } from '../domain/PnLCell.js'
import { OrderBook } from '../domain/OrderBook.js'
import { OrderEntry } from '../domain/OrderEntry.js'
import { PositionPanel } from '../domain/PositionPanel.js'
import { StrategyEditor } from '../domain/StrategyEditor.js'
import { SymbolPicker } from '../domain/SymbolPicker.js'
import { marketData } from '../store/market-data-store.js'
import { usePositions } from '../store/use-market-data.js'
import { readQuery, type Density, type Skin } from '../preferences.js'

type BuyButtonProps = Parameters<typeof BuyButton>[0]

function buttonState(state: string): Pick<BuyButtonProps, 'disabled' | 'loading'> {
  return {
    disabled: state === 'disabled',
    loading: state === 'loading',
  }
}

function PnLProbe({ state }: { state: string }) {
  const value = state === 'negative' ? -80.25 : state === 'zero' || state === 'muted' ? 0 : 120.5
  return (
    <div data-testid="widget-pnl-cell" className="p-4">
      <PnLCell value={value} muted={state === 'muted'} />
    </div>
  )
}

function PositionsProbe({ state }: { state: string }) {
  const positions = usePositions()
  return (
    <div data-testid="widget-position-panel" className="h-[420px] p-4">
      <PositionPanel rows={positions} empty={state === 'empty'} />
    </div>
  )
}

export interface WidgetProbeProps {
  name: string
  skin: Skin
  density: Density
}

export function WidgetProbe({ name, skin, density }: WidgetProbeProps) {
  const state = readQuery('state') ?? 'default'
  let content: React.ReactNode
  switch (name) {
    case 'buy-button':
      content = (
        <div data-testid="widget-buy-button" className="p-4">
          <BuyButton {...buttonState(state)}>Buy</BuyButton>
        </div>
      )
      break
    case 'sell-button':
      content = (
        <div data-testid="widget-sell-button" className="p-4">
          <SellButton {...buttonState(state)}>Sell</SellButton>
        </div>
      )
      break
    case 'price-input':
      content = (
        <div data-testid="widget-price-input" className="w-72 p-4">
          <PriceInput
            label="Limit price"
            value="190.26"
            onChange={() => undefined}
            invalid={state === 'invalid'}
            disabled={state === 'disabled'}
            testId="widget-price-input-control"
          />
        </div>
      )
      break
    case 'pnl-cell':
      content = <PnLProbe state={state} />
      break
    case 'order-book':
      content = (
        <div data-testid="widget-order-book" className="w-96 p-4">
          <button
            type="button"
            data-testid="widget-tick"
            className="mb-2 x-button"
            data-variant="secondary"
            data-size="sm"
            onClick={() => marketData.tick()}
          >
            Tick
          </button>
          <div className="h-[380px]">
            <OrderBook symbol="AAPL" />
          </div>
        </div>
      )
      break
    case 'order-entry':
      content = (
        <div data-testid="widget-order-entry" className="w-80 p-4">
          <OrderEntry symbol="AAPL" />
        </div>
      )
      break
    case 'position-panel':
      content = <PositionsProbe state={state} />
      break
    case 'strategy-editor':
      content = (
        <div data-testid="widget-strategy-editor" className="p-4">
          <StrategyEditor />
        </div>
      )
      break
    case 'symbol-picker':
      content = (
        <div data-testid="widget-symbol-picker" className="w-96 p-4">
          <SymbolPicker value="AAPL" onChange={() => undefined} />
        </div>
      )
      break
    default:
      content = <p>Unknown widget: {name}</p>
  }
  return (
    <div
      className="terminal-root h-dvh overflow-auto p-4"
      data-x-theme={skin}
      data-x-density={density}
      data-state={state}
      data-testid={`widget-${name}-probe`}
    >
      {content}
    </div>
  )
}
