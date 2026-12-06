'use client'

import { useControllableState } from './use-controllable-state.js'

export interface PressedStateProps {
  pressed?: boolean | undefined
  defaultPressed?: boolean | undefined
  onPressedChange?: ((pressed: boolean) => void) | undefined
}

export function usePressedState({
  pressed,
  defaultPressed = false,
  onPressedChange,
}: PressedStateProps) {
  return useControllableState({
    value: pressed,
    defaultValue: defaultPressed,
    onChange: onPressedChange,
  })
}
