'use client'

import {
  createContext,
  forwardRef,
  useContext,
  type ComponentPropsWithoutRef,
  type ReactElement,
  type Ref,
} from 'react'
import { Button, type ButtonProps } from '../button/button.js'
import { composeRender } from '../internal/composition/render.js'
import {
  ToolbarOverlayItem,
  ToolbarOverlayLink,
  ToolbarOverlayRoot,
  ToolbarOverlaySeparator,
  type ToolbarOrientation,
} from '../internal/layout/toolbar.js'

function joinClassNames(...values: Array<string | undefined>): string {
  return values.filter((value): value is string => Boolean(value)).join(' ')
}

export type { ToolbarOrientation }

const ToolbarOrientationContext = createContext<ToolbarOrientation>('horizontal')

export interface ToolbarRootProps extends ComponentPropsWithoutRef<'div'> {
  'aria-label': string
  orientation?: ToolbarOrientation | undefined
}

export function ToolbarRoot({
  'aria-label': ariaLabel,
  orientation = 'horizontal',
  className,
  children,
  ...props
}: ToolbarRootProps) {
  return (
    <ToolbarOrientationContext.Provider value={orientation}>
      <ToolbarOverlayRoot
        {...props}
        orientation={orientation}
        aria-label={ariaLabel}
        aria-orientation={orientation}
        className={joinClassNames('xui-toolbar', className)}
      >
        {children}
      </ToolbarOverlayRoot>
    </ToolbarOrientationContext.Provider>
  )
}

export interface ToolbarItemProps extends ButtonProps {}

export const ToolbarItem = forwardRef<HTMLElement, ToolbarItemProps>(function ToolbarItem(
  { className, variant = 'ghost', size = 'sm', ...props },
  ref,
) {
  return (
    <ToolbarOverlayItem
      render={
        <Button
          ref={ref}
          variant={variant}
          size={size}
          {...props}
          className={joinClassNames('xui-toolbar-item', className)}
        />
      }
    />
  )
})

export interface ToolbarLinkProps extends ComponentPropsWithoutRef<'a'> {
  render?: ReactElement<Record<string, unknown>> | undefined
}

export const ToolbarLink = forwardRef<HTMLAnchorElement, ToolbarLinkProps>(function ToolbarLink(
  { className, render, children, ...props },
  ref,
) {
  const ownProps: Record<string, unknown> = {
    ...props,
    children,
    className: joinClassNames('xui-toolbar-link', className),
  }
  if (render !== undefined) {
    const composed = composeRender(render, ownProps, ref)
    if (composed !== null) return <ToolbarOverlayLink render={composed} />
  }
  return (
    <ToolbarOverlayLink
      render={<a {...(ownProps as ComponentPropsWithoutRef<'a'>)} ref={ref as Ref<HTMLAnchorElement>} />}
    />
  )
})

export interface ToolbarSeparatorProps extends ComponentPropsWithoutRef<'div'> {
  orientation?: ToolbarOrientation | undefined
}

export const ToolbarSeparator = forwardRef<HTMLDivElement, ToolbarSeparatorProps>(
  function ToolbarSeparator({ className, orientation, ...props }, ref) {
    const rootOrientation = useContext(ToolbarOrientationContext)
    const resolved =
      orientation ?? (rootOrientation === 'horizontal' ? 'vertical' : 'horizontal')
    return (
      <ToolbarOverlaySeparator
        {...props}
        ref={ref}
        orientation={resolved}
        data-orientation={resolved}
        className={joinClassNames('xui-toolbar-separator', className)}
      />
    )
  },
)
