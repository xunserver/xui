'use client'

import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import { EngineToggle, EngineToggleGroup } from '../engine/adapter.js'

export interface ToggleRootProps extends ComponentPropsWithoutRef<'button'> {
  pressed?: boolean | undefined
  defaultPressed?: boolean | undefined
  onPressedChange?: ((pressed: boolean) => void) | undefined
}

export const ToggleRoot = forwardRef<HTMLButtonElement, ToggleRootProps>(function ToggleRoot(
  { pressed, defaultPressed, onPressedChange, ...props },
  ref,
) {
  return (
    <EngineToggle.Root
      {...props}
      ref={ref}
      pressed={pressed}
      defaultPressed={defaultPressed}
      onPressedChange={onPressedChange}
    />
  )
})

export interface ToggleGroupSingleState {
  type: 'single'
  value?: string | undefined
  defaultValue?: string | undefined
  onValueChange?: ((value: string) => void) | undefined
}

export interface ToggleGroupMultipleState {
  type: 'multiple'
  value?: string[] | undefined
  defaultValue?: string[] | undefined
  onValueChange?: ((value: string[]) => void) | undefined
}

export interface ToggleGroupSharedProps
  extends Omit<ComponentPropsWithoutRef<'div'>, 'defaultValue' | 'onChange' | 'dir'> {
  disabled?: boolean | undefined
  orientation?: 'horizontal' | 'vertical' | undefined
  loop?: boolean | undefined
  dir?: 'ltr' | 'rtl' | undefined
  children?: ReactNode
}

export type ToggleGroupRootProps = ToggleGroupSharedProps &
  (ToggleGroupSingleState | ToggleGroupMultipleState)

export function ToggleGroupRoot(props: ToggleGroupRootProps) {
  const { children, ...rest } = props
  if (rest.type === 'single') {
    return <EngineToggleGroup.Root {...rest}>{children}</EngineToggleGroup.Root>
  }
  return <EngineToggleGroup.Root {...rest}>{children}</EngineToggleGroup.Root>
}

export interface ToggleGroupItemProps extends ComponentPropsWithoutRef<'button'> {
  value: string
}

export const ToggleGroupItem = forwardRef<HTMLButtonElement, ToggleGroupItemProps>(
  function ToggleGroupItem(props, ref) {
    return <EngineToggleGroup.Item {...props} ref={ref} />
  },
)
