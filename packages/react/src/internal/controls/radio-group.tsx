'use client'

import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { EngineRadioGroup } from '../engine/adapter.js'

export interface RadioGroupRootProps
  extends Omit<ComponentPropsWithoutRef<'div'>, 'defaultValue' | 'onChange' | 'dir'> {
  value?: string | undefined
  defaultValue?: string | undefined
  onValueChange?: ((value: string) => void) | undefined
  orientation?: 'horizontal' | 'vertical' | undefined
  loop?: boolean | undefined
  dir?: 'ltr' | 'rtl' | undefined
  required?: boolean | undefined
  disabled?: boolean | undefined
}

export const RadioGroupRoot = forwardRef<HTMLDivElement, RadioGroupRootProps>(
  function RadioGroupRoot({ value, defaultValue, onValueChange, ...props }, ref) {
    return (
      <EngineRadioGroup.Root
        {...props}
        ref={ref}
        value={value}
        defaultValue={defaultValue}
        onValueChange={onValueChange}
      />
    )
  },
)

export interface RadioItemProps extends Omit<ComponentPropsWithoutRef<'button'>, 'value'> {
  value: string
}

export const RadioItem = forwardRef<HTMLButtonElement, RadioItemProps>(
  function RadioItem(props, ref) {
    return <EngineRadioGroup.Item {...props} ref={ref} />
  },
)

export interface RadioIndicatorProps extends ComponentPropsWithoutRef<'span'> {}

export const RadioIndicator = forwardRef<HTMLSpanElement, RadioIndicatorProps>(
  function RadioIndicator(props, ref) {
    return <EngineRadioGroup.Indicator {...props} ref={ref} />
  },
)
