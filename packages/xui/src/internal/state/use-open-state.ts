'use client'

import { useControllableState } from './use-controllable-state.js'

export interface OpenStateProps {
  open?: boolean | undefined
  defaultOpen?: boolean | undefined
  onOpenChange?: ((open: boolean) => void) | undefined
}

export function useOpenState({ open, defaultOpen = false, onOpenChange }: OpenStateProps) {
  return useControllableState({ value: open, defaultValue: defaultOpen, onChange: onOpenChange })
}
