import { readQuery } from '../preferences.js'

export const EMPTY_ORDERS_FIXTURE = 'empty-orders'

export type FixtureName = typeof EMPTY_ORDERS_FIXTURE

/**
 * `?fixture=empty-orders` is an app-owned demo fixture. It only changes the
 * simulated order seed; the Orders tab still renders the real DataGrid, keeps
 * the default quotes/positions/activity, and placing an order works normally.
 */
export function resolveFixture(queryValue: string | null | undefined): FixtureName | null {
  return queryValue === EMPTY_ORDERS_FIXTURE ? EMPTY_ORDERS_FIXTURE : null
}

export function readFixture(search?: string): FixtureName | null {
  return resolveFixture(readQuery('fixture', search))
}
