'use client'

import {
  forwardRef,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
  type MouseEvent,
  type ReactElement,
} from 'react'
import { composeRender } from '../internal/composition/render.js'

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg'

export interface ButtonProps extends Omit<ComponentPropsWithoutRef<'button'>, 'color'> {
  variant?: ButtonVariant | undefined
  size?: ButtonSize | undefined
  loading?: boolean | undefined
  render?: ReactElement<Record<string, unknown>> | undefined
}

function joinClassNames(...values: Array<string | undefined>): string {
  return values.filter((value): value is string => Boolean(value)).join(' ')
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'secondary',
    size = 'md',
    loading = false,
    disabled = false,
    render,
    type = 'button',
    className,
    onClickCapture,
    onKeyDown,
    ...rest
  },
  ref,
) {
  const ownProps: Record<string, unknown> = {
    ...rest,
    className: joinClassNames('xui-button', className),
    'data-variant': variant,
    'data-size': size,
    'data-disabled': disabled ? '' : undefined,
    'data-loading': loading ? '' : undefined,
    'aria-busy': loading ? true : undefined,
    onClickCapture: loading
      ? (event: MouseEvent<HTMLElement>) => {
          event.preventDefault()
          event.stopPropagation()
        }
      : onClickCapture,
    onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
      if (loading && (event.key === 'Enter' || event.key === ' ')) {
        event.preventDefault()
        event.stopPropagation()
        return
      }
      onKeyDown?.(event as KeyboardEvent<HTMLButtonElement>)
    },
  }

  if (render === undefined) {
    ownProps.type = type
    ownProps.disabled = disabled
    return <button {...(ownProps as ComponentPropsWithoutRef<'button'>)} ref={ref} />
  }

  if (disabled) ownProps['aria-disabled'] = true
  return composeRender(render, ownProps, ref)
})
