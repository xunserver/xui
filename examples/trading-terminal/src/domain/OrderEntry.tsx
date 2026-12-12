import { useState } from 'react'
import {
  AlertDialog,
  Button,
  Field,
  NativeSelect,
  NumberField,
  Select,
  useToast,
} from '@xunserver/xui'
import { marketData } from '../store/market-data-store.js'
import { useQuote } from '../store/use-market-data.js'
import type { OrderSide, OrderType, TimeInForce } from '../store/types.js'
import { BuyButton } from './BuyButton.js'
import { SellButton } from './SellButton.js'

export function OrderEntry({ symbol }: { symbol: string }) {
  const quote = useQuote(symbol)
  const toast = useToast()
  const [quantity, setQuantity] = useState('10')
  const [price, setPrice] = useState(quote.last.toFixed(2))
  const [type, setType] = useState<OrderType>('limit')
  const [tif, setTif] = useState<TimeInForce>('day')
  const [side, setSide] = useState<OrderSide | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const quantityValue = Number(quantity)
  const priceValue = Number(price)
  const quantityInvalid = !Number.isFinite(quantityValue) || quantityValue <= 0
  const priceInvalid = type === 'limit' && (!Number.isFinite(priceValue) || priceValue <= 0)
  const invalid = quantityInvalid || priceInvalid

  function request(sideToSubmit: OrderSide) {
    setSide(sideToSubmit)
    if (invalid) return
    setConfirmOpen(true)
  }

  async function confirm() {
    if (side === null) return
    setSubmitting(true)
    await new Promise((resolve) => setTimeout(resolve, 400))
    marketData.placeOrder({
      symbol,
      side,
      quantity: quantityValue,
      price: type === 'market' ? quote.last : priceValue,
      type,
      tif,
    })
    toast.show({
      title: `${side === 'buy' ? 'Buy' : 'Sell'} order submitted`,
      description: `${quantityValue} ${symbol} · ${type} · ${tif}`,
      tone: 'success',
    })
    setSubmitting(false)
    setConfirmOpen(false)
  }

  return (
    <form
      className="flex h-full flex-col gap-2 overflow-auto p-2"
      data-scroll-owner="order-entry"
      role="region"
      aria-label="Order ticket"
      tabIndex={0}
      onSubmit={(event) => event.preventDefault()}
      data-testid="order-entry"
    >
      <Field.Root invalid={quantityInvalid} hasError={quantityInvalid}>
        <Field.Label>Quantity</Field.Label>
        <NumberField
          data-testid="order-quantity"
          min="0"
          step="1"
          value={quantity}
          onChange={(event) => setQuantity(event.currentTarget.value)}
          aria-invalid={quantityInvalid || undefined}
        />
        {quantityInvalid ? <Field.Error>Quantity must be greater than zero</Field.Error> : null}
      </Field.Root>
      <Field.Root invalid={priceInvalid} hasError={priceInvalid}>
        <Field.Label>Limit price</Field.Label>
        <NumberField
          data-testid="order-price"
          min="0"
          step="0.01"
          value={price}
          disabled={type === 'market'}
          onChange={(event) => setPrice(event.currentTarget.value)}
          aria-invalid={priceInvalid || undefined}
        />
        {priceInvalid ? <Field.Error>Price must be greater than zero</Field.Error> : null}
      </Field.Root>
      <Select.Root value={type} onValueChange={(value) => setType(value as OrderType)}>
        <Select.Trigger data-testid="order-type" aria-label="Order type">
          <Select.Value />
        </Select.Trigger>
        <Select.Content>
          <Select.Item value="limit">Limit</Select.Item>
          <Select.Item value="market">Market</Select.Item>
        </Select.Content>
      </Select.Root>
      <NativeSelect
        data-testid="order-tif"
        aria-label="Time in force"
        value={tif}
        onChange={(event) => setTif(event.currentTarget.value as TimeInForce)}
      >
        <option value="day">Day</option>
        <option value="gtc">GTC</option>
        <option value="ioc">IOC</option>
      </NativeSelect>
      <div className="mt-auto flex gap-2">
        <BuyButton data-testid="order-buy" type="button" onClick={() => request('buy')}>
          Buy
        </BuyButton>
        <SellButton data-testid="order-sell" type="button" onClick={() => request('sell')}>
          Sell
        </SellButton>
      </div>
      <AlertDialog.Root open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialog.Content data-testid="order-confirm-dialog">
          <AlertDialog.Header>
            <AlertDialog.Title>Confirm {side ?? ''} order</AlertDialog.Title>
          </AlertDialog.Header>
          <AlertDialog.Body>
            {quantityValue} {symbol} at {type === 'market' ? 'market' : priceValue.toFixed(2)} ·{' '}
            {tif.toUpperCase()}
            {invalid ? ' · Fix the highlighted fields first.' : ''}
          </AlertDialog.Body>
          <AlertDialog.Footer>
            <AlertDialog.Cancel render={<Button variant="ghost" />}>Cancel</AlertDialog.Cancel>
            <Button
              data-testid="order-confirm"
              variant={side === 'buy' ? 'danger' : 'primary'}
              disabled={invalid}
              loading={submitting}
              onClick={confirm}
            >
              Confirm
            </Button>
          </AlertDialog.Footer>
        </AlertDialog.Content>
      </AlertDialog.Root>
    </form>
  )
}
