'use client'

import { useEffect, type RefObject } from 'react'

// Below this side width a submenu label is no longer readable, so the
// panel switches to an in-viewport overlay instead of a clipped side panel.
const READABLE_SUBMENU_WIDTH = 96
const PREFERRED_SUBMENU_WIDTH = 160

type ViewportPadding =
  | number
  | Partial<Record<'top' | 'right' | 'bottom' | 'left', number>>
  | undefined

function paddingFor(viewportPadding: ViewportPadding, side: 'left' | 'right'): number {
  if (typeof viewportPadding === 'number') return viewportPadding
  return viewportPadding?.[side] ?? 8
}

export function useReadableSubmenu(
  ref: RefObject<HTMLDivElement | null>,
  enabled: boolean,
  viewportPadding: ViewportPadding,
) {
  const leftPadding = paddingFor(viewportPadding, 'left')
  const rightPadding = paddingFor(viewportPadding, 'right')

  useEffect(() => {
    if (!enabled) return
    const element = ref.current
    if (element === null) return

    const original = {
      minWidth: element.style.minWidth,
      maxWidth: element.style.maxWidth,
      transform: element.style.transform,
    }
    let active = false
    let shift = 0
    let scheduled = 0
    let retry: ReturnType<typeof setTimeout> | undefined

    const restore = () => {
      active = false
      shift = 0
      element.style.minWidth = original.minWidth
      element.style.maxWidth = original.maxWidth
      element.style.transform = original.transform
    }

    const applyOverlayWidth = () => {
      const width = Math.min(
        PREFERRED_SUBMENU_WIDTH,
        window.innerWidth - leftPadding - rightPadding,
      )
      if (width <= 0) return false
      active = true
      shift = 0
      element.style.minWidth = `${width}px`
      element.style.maxWidth = `${width}px`
      return true
    }

    const reposition = () => {
      scheduled = 0
      if (!element.isConnected) return
      const available = Number.parseFloat(
        getComputedStyle(element).getPropertyValue('--x-floating-available-width'),
      )
      if (!Number.isFinite(available)) return
      if (available >= READABLE_SUBMENU_WIDTH) {
        if (active) restore()
        return
      }
      if (!active) {
        if (applyOverlayWidth()) schedule()
        return
      }
      const rect = element.getBoundingClientRect()
      const baseLeft = rect.left - shift
      const baseRight = rect.right - shift
      const minLeft = leftPadding
      const maxRight = window.innerWidth - rightPadding
      let next = 0
      if (baseLeft < minLeft) next = minLeft - baseLeft
      else if (baseRight > maxRight) next = maxRight - baseRight
      if (next === shift) return
      shift = next
      element.style.transform = next === 0 ? original.transform : `translateX(${next}px)`
    }

    function schedule() {
      if (scheduled !== 0) cancelAnimationFrame(scheduled)
      scheduled = requestAnimationFrame(reposition)
    }

    const wrapper =
      element.closest('[data-radix-popper-content-wrapper]') ?? element.parentElement
    const observer =
      wrapper === null ? null : new MutationObserver(() => schedule())
    if (wrapper !== null) {
      observer?.observe(wrapper, { attributes: true, attributeFilter: ['style'] })
    }
    window.addEventListener('resize', schedule)
    window.addEventListener('scroll', schedule, true)
    // Radix's size middleware can reposition after the first frame.
    retry = setTimeout(schedule, 80)
    schedule()

    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', schedule)
      window.removeEventListener('scroll', schedule, true)
      if (scheduled !== 0) cancelAnimationFrame(scheduled)
      if (retry !== undefined) clearTimeout(retry)
      restore()
    }
  }, [enabled, leftPadding, ref, rightPadding])
}
