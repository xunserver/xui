'use client'

import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { EngineSwitch } from '../engine/adapter.js'

export interface SwitchRootProps
  extends Omit<ComponentPropsWithoutRef<'button'>, 'checked' | 'defaultChecked' | 'onChange'> {
  checked?: boolean | undefined
  defaultChecked?: boolean | undefined
  onCheckedChange?: ((checked: boolean) => void) | undefined
  required?: boolean | undefined
  name?: string | undefined
  form?: string | undefined
  value?: string | undefined
}

export const SwitchRoot = forwardRef<HTMLButtonElement, SwitchRootProps>(function SwitchRoot(
  { checked, defaultChecked, onCheckedChange, ...props },
  ref,
) {
  return (
    <EngineSwitch.Root
      {...props}
      ref={ref}
      checked={checked}
      defaultChecked={defaultChecked}
      onCheckedChange={onCheckedChange}
    />
  )
})

export interface SwitchThumbProps extends ComponentPropsWithoutRef<'span'> {}

export const SwitchThumb = forwardRef<HTMLSpanElement, SwitchThumbProps>(
  function SwitchThumb(props, ref) {
    return <EngineSwitch.Thumb {...props} ref={ref} />
  },
)
