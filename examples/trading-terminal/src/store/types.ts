export interface Quote {
  symbol: string
  name: string
  last: number
  change: number
  changePercent: number
  bid: number
  ask: number
  bidSize: number
  askSize: number
  updatedAt: number
}

export type OrderSide = 'buy' | 'sell'
export type OrderType = 'limit' | 'market'
export type TimeInForce = 'day' | 'gtc' | 'ioc'
export type OrderStatus = 'working' | 'filled' | 'cancelled'

export interface Order {
  id: string
  symbol: string
  side: OrderSide
  quantity: number
  price: number
  type: OrderType
  tif: TimeInForce
  status: OrderStatus
  filled: number
  createdAt: number
}

export interface NewOrder {
  symbol: string
  side: OrderSide
  quantity: number
  price: number
  type: OrderType
  tif: TimeInForce
}

export interface Position {
  id: string
  symbol: string
  name: string
  quantity: number
  averagePrice: number
  marketPrice: number
  unrealizedPnl: number
  realizedPnl: number
}

export type ActivityKind = 'order' | 'strategy' | 'system' | 'refresh'

export interface ActivityEvent {
  id: string
  at: number
  kind: ActivityKind
  message: string
}

export interface SeedData {
  quotes: Quote[]
  positions: Omit<Position, 'marketPrice' | 'unrealizedPnl'>[]
  orders: Order[]
  activity: ActivityEvent[]
}
