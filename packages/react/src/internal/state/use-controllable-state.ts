'use client'

import { useCallback, useRef, useState } from 'react'

export interface ControllableStateOptions<T> {
  value: T | undefined
  defaultValue: T
  onChange: ((value: T) => void) | undefined
}

export function useControllableState<T>(
  options: ControllableStateOptions<T>,
): readonly [T, (next: T | ((previous: T) => T)) => void] {
  const { value, defaultValue, onChange } = options
  const isControlled = value !== undefined
  const [internalValue, setInternalValue] = useState(defaultValue)
  const currentValue = isControlled ? value : internalValue

  const valueRef = useRef(currentValue)
  valueRef.current = currentValue
  const onChangeRef = useRef(onChange)
  onChangeRef.current = onChange

  const setValue = useCallback(
    (next: T | ((previous: T) => T)) => {
      const resolved =
        typeof next === 'function' ? (next as (previous: T) => T)(valueRef.current) : next
      if (Object.is(resolved, valueRef.current)) return
      if (!isControlled) {
        valueRef.current = resolved
        setInternalValue(resolved)
      }
      onChangeRef.current?.(resolved)
    },
    [isControlled],
  )

  return [currentValue, setValue] as const
}
