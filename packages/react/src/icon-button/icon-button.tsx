'use client'

import {
  forwardRef,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
  type MouseEvent,
  type ReactElement,
} from 'react'
import { composeRender } from '../internal/composition/render.js'
import type { ButtonSize, ButtonVariant } from '../button/button.js'

export interface IconButtonProps extends Omit<ComponentPropsWithoutRef<'button'>, 'color'> {
  label: string
  variant?: ButtonVariant | undefined
  size?: ButtonSize | undefined
  loading?: boolean | undefined
  render?: ReactElement<Record<string, unknown>> | undefined
}

function joinClassNames(...values: Array<string | undefined>): string {
  return values.filter((value): value is string => Boolean(value)).join(' ')
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  {
    label,
    variant = 'secondary',
    size = 'md',
    loading = false,
    disabled = false,
    render,
    type = 'button',
    className,
    'aria-label': ariaLabel,
    onClickCapture,
    onKeyDown,
    ...rest
  },
  ref,
) {
  const ownProps: Record<string, unknown> = {
    ...rest,
    'aria-label': ariaLabel ?? label,
    className: joinClassNames('xui-icon-button', className),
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
