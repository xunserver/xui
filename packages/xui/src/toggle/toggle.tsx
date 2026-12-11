'use client'

import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { ToggleRoot } from '../internal/controls/toggle.js'
import type { ButtonSize, ButtonVariant } from '../button/button.js'

export type ToggleVariant = ButtonVariant
export type ToggleSize = ButtonSize

export interface ToggleProps extends ComponentPropsWithoutRef<'button'> {
  pressed?: boolean | undefined
  defaultPressed?: boolean | undefined
  onPressedChange?: ((pressed: boolean) => void) | undefined
  variant?: ToggleVariant | undefined
  size?: ToggleSize | undefined
}

function joinClassNames(...values: Array<string | undefined>): string {
  return values.filter((value): value is string => Boolean(value)).join(' ')
}

export const Toggle = forwardRef<HTMLButtonElement, ToggleProps>(function Toggle(
  {
    pressed,
    defaultPressed,
    onPressedChange,
    variant = 'secondary',
    size = 'md',
    className,
    type = 'button',
    ...rest
  },
  ref,
) {
  return (
    <ToggleRoot
      {...rest}
      ref={ref}
      type={type}
      pressed={pressed}
      defaultPressed={defaultPressed}
      onPressedChange={onPressedChange}
      className={joinClassNames('xui-toggle', className)}
      data-variant={variant}
      data-size={size}
    />
  )
})
