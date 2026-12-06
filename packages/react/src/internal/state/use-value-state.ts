'use client'

import { useControllableState } from './use-controllable-state.js'

export interface ValueStateProps<T> {
  value?: T | undefined
  defaultValue: T
  onValueChange?: ((value: T) => void) | undefined
}

export function useValueState<T>({
  value,
  defaultValue,
  onValueChange,
}: ValueStateProps<T>): readonly [T, (next: T | ((previous: T) => T)) => void] {
  return useControllableState({
    value,
    defaultValue,
    onChange: onValueChange,
  })
}
