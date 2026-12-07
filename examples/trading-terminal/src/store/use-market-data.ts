import { useCallback, useSyncExternalStore } from 'react'
import { marketData } from './market-data-store.js'
import type { ActivityEvent, Order, Position, Quote } from './types.js'

export function useQuote(symbol: string): Quote {
  const subscribe = useCallback(
    (listener: () => void) => marketData.subscribeSymbol(symbol, listener),
    [symbol],
  )
  const getSnapshot = useCallback(() => marketData.getSnapshot(symbol), [symbol])
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}

export function useOrders(): readonly Order[] {
  const subscribe = useCallback(
    (listener: () => void) => marketData.subscribeOrders(listener),
    [],
  )
  return useSyncExternalStore(subscribe, () => marketData.getOrders(), () => marketData.getOrders())
}

export function usePositions(): readonly Position[] {
  const subscribe = useCallback(
    (listener: () => void) => marketData.subscribePositions(listener),
    [],
  )
  return useSyncExternalStore(
    subscribe,
    () => marketData.getPositions(),
    () => marketData.getPositions(),
  )
}

export function useActivity(): readonly ActivityEvent[] {
  const subscribe = useCallback(
    (listener: () => void) => marketData.subscribeActivity(listener),
    [],
  )
  return useSyncExternalStore(
    subscribe,
    () => marketData.getActivity(),
    () => marketData.getActivity(),
  )
}
