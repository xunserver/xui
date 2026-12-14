'use client'

import { forwardRef, useEffect, useRef, type ComponentPropsWithoutRef } from 'react'
import { mergeRefs } from '../internal/composition/merge-refs.js'

function joinClassNames(...values: Array<string | undefined>): string {
  return values.filter((value): value is string => Boolean(value)).join(' ')
}

export interface PanelRootProps extends ComponentPropsWithoutRef<'div'> {}

export const PanelRoot = forwardRef<HTMLDivElement, PanelRootProps>(function PanelRoot(
  { className, ...props },
  ref,
) {
  return <div {...props} ref={ref} className={joinClassNames('x-panel', className)} />
})

export interface PanelHeaderProps extends ComponentPropsWithoutRef<'div'> {}

export const PanelHeader = forwardRef<HTMLDivElement, PanelHeaderProps>(function PanelHeader(
  { className, ...props },
  ref,
) {
  return (
    <div {...props} ref={ref} className={joinClassNames('x-panel-header', className)} />
  )
})

export interface PanelBodyProps extends ComponentPropsWithoutRef<'div'> {}

export const PanelBody = forwardRef<HTMLDivElement, PanelBodyProps>(function PanelBody(
  { className, tabIndex, ...props },
  ref,
) {
  const bodyRef = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    const element = bodyRef.current
    if (element === null || tabIndex !== undefined) return
    const sync = () => {
      const scrollable =
        element.scrollHeight > element.clientHeight + 1 ||
        element.scrollWidth > element.clientWidth + 1
      if (scrollable) {
        if (element.tabIndex !== 0) element.tabIndex = 0
      } else if (element.hasAttribute('tabindex')) {
        element.removeAttribute('tabindex')
      }
    }
    sync()
    const resizeObserver =
      typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(sync)
    resizeObserver?.observe(element)
    const mutationObserver =
      typeof MutationObserver === 'undefined' ? null : new MutationObserver(sync)
    mutationObserver?.observe(element, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
    })
    return () => {
      resizeObserver?.disconnect()
      mutationObserver?.disconnect()
    }
  }, [tabIndex])
  return (
    <div
      {...props}
      ref={mergeRefs(ref, bodyRef)}
      tabIndex={tabIndex}
      className={joinClassNames('x-panel-body', className)}
    />
  )
})
