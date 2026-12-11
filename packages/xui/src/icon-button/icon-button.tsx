'use client'

import {
  forwardRef,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
  type MouseEvent,
  type ReactElement,
  type Ref,
} from 'react'
import { composeRender } from '../internal/composition/render.js'
import type { ButtonSize, ButtonVariant } from '../button/button.js'

export interface IconButtonProps extends Omit<ComponentPropsWithoutRef<'button'>, 'color'> {
  label: string
  variant?: ButtonVariant | undefined
  size?: ButtonSize | undefined
  loading?: boolean | undefined
  'data-loading'?: string | undefined
  render?: ReactElement<Record<string, unknown>> | undefined
}

function joinClassNames(...values: Array<string | undefined>): string {
  return values.filter((value): value is string => Boolean(value)).join(' ')
}

export const IconButton = forwardRef<HTMLElement, IconButtonProps>(function IconButton(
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
    'aria-busy': ariaBusy,
    'data-loading': dataLoading,
    onClickCapture,
    onKeyDown,
    ...rest
  },
  ref,
) {
  const blocked = loading || (render !== undefined && disabled)

  const ownProps: Record<string, unknown> = {
    ...rest,
    'aria-label': ariaLabel ?? label,
    className: joinClassNames('xui-icon-button', className),
    'data-variant': variant,
    'data-size': size,
    'data-disabled': disabled ? '' : undefined,
    'data-loading': loading ? '' : dataLoading,
    'aria-busy': loading ? true : ariaBusy,
    onClickCapture: (event: MouseEvent<HTMLElement>) => {
      if (blocked) {
        event.preventDefault()
        event.stopPropagation()
        return
      }
      onClickCapture?.(event as MouseEvent<HTMLButtonElement>)
    },
    onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
      if (blocked && (event.key === 'Enter' || event.key === ' ')) {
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
    return (
      <button
        {...(ownProps as ComponentPropsWithoutRef<'button'>)}
        ref={ref as Ref<HTMLButtonElement>}
      />
    )
  }

  if (disabled) ownProps['aria-disabled'] = true
  return composeRender(render, ownProps, ref)
})
