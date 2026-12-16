import { useEffect, useRef, useState } from 'react'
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
  const submittingRef = useRef(false)
  const lastTrigger = useRef<HTMLButtonElement | null>(null)

  function restoreTrigger() {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => lastTrigger.current?.focus())
    })
  }

  useEffect(() => {
    setPrice(quote.last.toFixed(2))
    // Only the selected symbol should reset the price field; live ticks must
    // never overwrite a price the user is editing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [symbol])

  const quantityValue = Number(quantity)
  const priceValue = Number(price)
  const quantityError =
    !Number.isFinite(quantityValue) || quantityValue <= 0
      ? 'Quantity must be greater than zero'
      : !Number.isInteger(quantityValue)
        ? 'Quantity must be a whole number'
        : null
  const priceCents = Number.isFinite(priceValue) ? priceValue * 100 : Number.NaN
  const roundedPriceCents = Number.isFinite(priceCents) ? Math.round(priceCents) : Number.NaN
  const priceHasValidPrecision =
    Number.isFinite(priceValue) &&
    Number.isFinite(priceCents) &&
    Math.abs(priceCents - roundedPriceCents) < 1e-9
  const priceError =
    type !== 'limit'
      ? null
      : !Number.isFinite(priceValue) || priceValue <= 0
        ? 'Price must be greater than zero'
        : roundedPriceCents < 1
          ? 'Price must be at least 0.01'
          : !priceHasValidPrecision
            ? 'Price must be in 0.01 increments'
            : null
  const quantityInvalid = quantityError !== null
  const priceInvalid = priceError !== null
  const invalid = quantityInvalid || priceInvalid
  const normalizedPriceValue = type === 'market' ? quote.last : Number(priceValue.toFixed(2))

  function request(sideToSubmit: OrderSide, trigger: HTMLButtonElement) {
    lastTrigger.current = trigger
    setSide(sideToSubmit)
    if (invalid) return
    setConfirmOpen(true)
  }

  async function confirm() {
    if (side === null || submittingRef.current) return
    submittingRef.current = true
    setSubmitting(true)
    await new Promise((resolve) => setTimeout(resolve, 400))
    marketData.placeOrder({
      symbol,
      side,
      quantity: quantityValue,
      price: normalizedPriceValue,
      type,
      tif,
    })
    toast.show({
      title: `${side === 'buy' ? 'Buy' : 'Sell'} order submitted`,
      description: `${quantityValue} ${symbol} · ${type} · ${tif}`,
      tone: 'success',
    })
    submittingRef.current = false
    setSubmitting(false)
    setConfirmOpen(false)
    restoreTrigger()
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
      <p className="terminal-sim-note">Simulated order · no broker connection</p>
      <Field.Root invalid={quantityInvalid} hasError={quantityInvalid}>
        <Field.Label>Quantity</Field.Label>
        <NumberField
          data-testid="order-quantity"
          min="1"
          step="1"
          value={quantity}
          onChange={(event) => setQuantity(event.currentTarget.value)}
          aria-invalid={quantityInvalid || undefined}
        />
        {quantityError === null ? null : <Field.Error>{quantityError}</Field.Error>}
      </Field.Root>
      <Field.Root invalid={priceInvalid} hasError={priceInvalid}>
        <Field.Label>Limit price</Field.Label>
        <NumberField
          data-testid="order-price"
          min="0.01"
          step="0.01"
          value={price}
          disabled={type === 'market'}
          onChange={(event) => setPrice(event.currentTarget.value)}
          aria-invalid={priceInvalid || undefined}
        />
        {priceError === null ? null : <Field.Error>{priceError}</Field.Error>}
      </Field.Root>
      <Field.Root>
        <Field.Label>Order type</Field.Label>
        <Select.Root value={type} onValueChange={(value) => setType(value as OrderType)}>
          <Select.Trigger data-testid="order-type" aria-label="Order type">
            <Select.Value />
          </Select.Trigger>
          <Select.Content>
            <Select.Item value="limit">Limit</Select.Item>
            <Select.Item value="market">Market</Select.Item>
          </Select.Content>
        </Select.Root>
      </Field.Root>
      <Field.Root>
        <Field.Label>Time in force</Field.Label>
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
      </Field.Root>
      <div className="mt-auto flex gap-2">
        <BuyButton
          data-testid="order-buy"
          type="button"
          onClick={(event) => request('buy', event.currentTarget)}
        >
          Buy
        </BuyButton>
        <SellButton
          data-testid="order-sell"
          type="button"
          onClick={(event) => request('sell', event.currentTarget)}
        >
          Sell
        </SellButton>
      </div>
      <AlertDialog.Root
        open={confirmOpen}
        onOpenChange={(open) => {
          setConfirmOpen(open)
          if (!open) restoreTrigger()
        }}
      >
        <AlertDialog.Content data-testid="order-confirm-dialog">
          <AlertDialog.Header>
            <AlertDialog.Title>Confirm {side ?? ''} order</AlertDialog.Title>
          </AlertDialog.Header>
          <AlertDialog.Body>
            <span data-testid="order-summary">
              {side === 'buy' ? 'Buy' : 'Sell'} {quantityValue} {symbol} at{' '}
              {type === 'market' ? 'market' : normalizedPriceValue.toFixed(2)} · {tif.toUpperCase()}
            </span>
            <span className="block text-x-muted-foreground">
              This is a simulated order. Nothing is sent to a broker.
            </span>
            {invalid ? ' · Fix the highlighted fields first.' : ''}
          </AlertDialog.Body>
          <AlertDialog.Footer>
            <AlertDialog.Cancel render={<Button variant="ghost" />}>Cancel</AlertDialog.Cancel>
            <Button
              data-testid="order-confirm"
              variant={side === 'buy' ? 'danger' : 'primary'}
              disabled={invalid || submitting}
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
