'use client'

import { useControllableState } from './use-controllable-state.js'

export interface CheckedStateProps {
  checked?: boolean | undefined
  defaultChecked?: boolean | undefined
  onCheckedChange?: ((checked: boolean) => void) | undefined
}

export function useCheckedState({
  checked,
  defaultChecked = false,
  onCheckedChange,
}: CheckedStateProps) {
  return useControllableState({
    value: checked,
    defaultValue: defaultChecked,
    onChange: onCheckedChange,
  })
}
