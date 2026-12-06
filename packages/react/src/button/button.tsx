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

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg'

export interface ButtonProps extends Omit<ComponentPropsWithoutRef<'button'>, 'color'> {
  variant?: ButtonVariant | undefined
  size?: ButtonSize | undefined
  loading?: boolean | undefined
  'data-loading'?: string | undefined
  render?: ReactElement<Record<string, unknown>> | undefined
}

function joinClassNames(...values: Array<string | undefined>): string {
  return values.filter((value): value is string => Boolean(value)).join(' ')
}

export const Button = forwardRef<HTMLElement, ButtonProps>(function Button(
  {
    variant = 'secondary',
    size = 'md',
    loading = false,
    disabled = false,
    render,
    type = 'button',
    className,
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
    className: joinClassNames('xui-button', className),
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
