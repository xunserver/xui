'use client'

import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import {
  ToggleGroupItem as InternalToggleGroupItem,
  ToggleGroupRoot as InternalToggleGroupRoot,
} from '../internal/controls/toggle.js'
import type { ButtonSize, ButtonVariant } from '../button/button.js'

export type ToggleGroupOrientation = 'horizontal' | 'vertical'

interface ToggleGroupBaseProps
  extends Omit<
    ComponentPropsWithoutRef<'div'>,
    'defaultValue' | 'onChange' | 'onValueChange' | 'dir'
  > {
  orientation?: ToggleGroupOrientation | undefined
  disabled?: boolean | undefined
  loop?: boolean | undefined
  dir?: 'ltr' | 'rtl' | undefined
}

export interface ToggleGroupSingleProps extends ToggleGroupBaseProps {
  type: 'single'
  value?: string | undefined
  defaultValue?: string | undefined
  onValueChange?: ((value: string) => void) | undefined
}

export interface ToggleGroupMultipleProps extends ToggleGroupBaseProps {
  type: 'multiple'
  value?: string[] | undefined
  defaultValue?: string[] | undefined
  onValueChange?: ((value: string[]) => void) | undefined
}

export type ToggleGroupProps = ToggleGroupSingleProps | ToggleGroupMultipleProps

function joinClassNames(...values: Array<string | undefined>): string {
  return values.filter((value): value is string => Boolean(value)).join(' ')
}

export function ToggleGroupRoot(props: ToggleGroupProps) {
  const { className, orientation = 'horizontal', ...rest } = props
  return (
    <InternalToggleGroupRoot
      {...rest}
      orientation={orientation}
      className={joinClassNames('xui-toggle-group', className)}
      data-orientation={orientation}
    />
  )
}

export interface ToggleGroupItemProps extends ComponentPropsWithoutRef<'button'> {
  value: string
  variant?: ButtonVariant | undefined
  size?: ButtonSize | undefined
}

export const ToggleGroupItem = forwardRef<HTMLButtonElement, ToggleGroupItemProps>(
  function ToggleGroupItem(
    { className, variant = 'secondary', size = 'md', type = 'button', ...props },
    ref,
  ) {
    return (
      <InternalToggleGroupItem
        {...props}
        ref={ref}
        type={type}
        className={joinClassNames('xui-toggle-group-item', className)}
        data-variant={variant}
        data-size={size}
      />
    )
  },
)

export const ToggleGroup = {
  Root: ToggleGroupRoot,
  Item: ToggleGroupItem,
}
