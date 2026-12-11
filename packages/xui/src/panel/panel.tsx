'use client'

import { forwardRef, type ComponentPropsWithoutRef } from 'react'

function joinClassNames(...values: Array<string | undefined>): string {
  return values.filter((value): value is string => Boolean(value)).join(' ')
}

export interface PanelRootProps extends ComponentPropsWithoutRef<'div'> {}

export const PanelRoot = forwardRef<HTMLDivElement, PanelRootProps>(function PanelRoot(
  { className, ...props },
  ref,
) {
  return <div {...props} ref={ref} className={joinClassNames('xui-panel', className)} />
})

export interface PanelHeaderProps extends ComponentPropsWithoutRef<'div'> {}

export const PanelHeader = forwardRef<HTMLDivElement, PanelHeaderProps>(function PanelHeader(
  { className, ...props },
  ref,
) {
  return (
    <div {...props} ref={ref} className={joinClassNames('xui-panel-header', className)} />
  )
})

export interface PanelBodyProps extends ComponentPropsWithoutRef<'div'> {}

export const PanelBody = forwardRef<HTMLDivElement, PanelBodyProps>(function PanelBody(
  { className, ...props },
  ref,
) {
  return <div {...props} ref={ref} className={joinClassNames('xui-panel-body', className)} />
})
