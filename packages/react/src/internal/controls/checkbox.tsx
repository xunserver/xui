'use client'

import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { EngineCheckbox } from '../engine/adapter.js'

export type CheckboxState = boolean | 'indeterminate'

export interface CheckboxRootProps
  extends Omit<ComponentPropsWithoutRef<'button'>, 'checked' | 'defaultChecked' | 'onChange'> {
  checked?: CheckboxState | undefined
  defaultChecked?: CheckboxState | undefined
  onCheckedChange?: ((checked: CheckboxState) => void) | undefined
  required?: boolean | undefined
  name?: string | undefined
  form?: string | undefined
  value?: string | undefined
}

export const CheckboxRoot = forwardRef<HTMLButtonElement, CheckboxRootProps>(
  function CheckboxRoot({ checked, defaultChecked, onCheckedChange, ...props }, ref) {
    return (
      <EngineCheckbox.Root
        {...props}
        ref={ref}
        checked={checked}
        defaultChecked={defaultChecked}
        onCheckedChange={onCheckedChange}
      />
    )
  },
)

export interface CheckboxIndicatorProps extends ComponentPropsWithoutRef<'span'> {}

export const CheckboxIndicator = forwardRef<HTMLSpanElement, CheckboxIndicatorProps>(
  function CheckboxIndicator(props, ref) {
    return <EngineCheckbox.Indicator {...props} ref={ref} />
  },
)
