'use client'

import { useEffect, useRef, type CSSProperties, type RefObject } from 'react'

export * as EngineAccordion from '@radix-ui/react-accordion'
export * as EngineAlertDialog from '@radix-ui/react-alert-dialog'
export * as EngineCheckbox from '@radix-ui/react-checkbox'
export * as EngineCollapsible from '@radix-ui/react-collapsible'
export * as EngineCombobox from '@ariakit/react/combobox'
export * as EngineContextMenu from '@radix-ui/react-context-menu'
export * as EngineDialog from '@radix-ui/react-dialog'
export * as EngineDropdownMenu from '@radix-ui/react-dropdown-menu'
export * as EnginePopover from '@radix-ui/react-popover'
export * as EngineRadioGroup from '@radix-ui/react-radio-group'
export * as EngineSelect from '@radix-ui/react-select'
export * as EngineSwitch from '@radix-ui/react-switch'
export * as EngineTabs from '@radix-ui/react-tabs'
export * as EngineToggle from '@radix-ui/react-toggle'
export * as EngineToggleGroup from '@radix-ui/react-toggle-group'
export * as EngineToolbar from '@radix-ui/react-toolbar'
export * as EngineTooltip from '@radix-ui/react-tooltip'
export {
  Group as EngineResizableGroup,
  Panel as EngineResizablePanel,
  Separator as EngineResizableSeparator,
} from 'react-resizable-panels'
export type { Layout as EngineResizableLayout } from 'react-resizable-panels'
export { DirectionProvider as EngineDirectionProvider } from '@radix-ui/react-direction'

// Calendar family (React Aria). Dates cross the public boundary only as XDate strings.
export { useCalendar as EngineUseCalendar, type CalendarAria as EngineCalendarAria } from '@react-aria/calendar'
export {
  useCalendarState as EngineUseCalendarState,
  type CalendarState as EngineCalendarState,
} from '@react-stately/calendar'
export {
  CalendarDate as EngineCalendarDate,
  createCalendar as EngineCreateCalendar,
  getLocalTimeZone as EngineLocalTimeZone,
  parseDate as EngineParseDate,
  startOfMonth as EngineStartOfMonth,
  startOfWeek as EngineStartOfWeek,
  endOfWeek as EngineEndOfWeek,
  today as EngineToday,
  type DateValue as EngineDateValue,
} from '@internationalized/date'

// Date field family (React Aria) for DatePicker; dates cross the boundary as XDate strings.
export {
  useDateField as EngineUseDateField,
  useDateSegment as EngineUseDateSegment,
} from '@react-aria/datepicker'
export {
  useDateFieldState as EngineUseDateFieldState,
  type DateSegment as EngineDateSegment,
  type DateFieldState as EngineDateFieldState,
} from '@react-stately/datepicker'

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

type SubmenuStyle = Pick<CSSProperties, 'minWidth' | 'maxWidth' | 'transform'>
type MenuStyle = { minWidth: string; maxWidth: string; transform: string }

function cssValue(value: string | number | undefined): string {
  if (value === undefined || value === null) return ''
  return typeof value === 'number' ? `${value}px` : String(value)
}

export function EngineUseReadableSubmenu(
  ref: RefObject<HTMLDivElement | null>,
  enabled: boolean,
  viewportPadding: ViewportPadding,
  style: SubmenuStyle | undefined,
) {
  const leftPadding = paddingFor(viewportPadding, 'left')
  const rightPadding = paddingFor(viewportPadding, 'right')
  const consumerStyle: MenuStyle = {
    minWidth: cssValue(style?.minWidth),
    maxWidth: cssValue(style?.maxWidth),
    transform: cssValue(style?.transform),
  }
  const latestRef = useRef<MenuStyle>({ ...consumerStyle })
  const scheduleRef = useRef<(() => void) | null>(null)

  // The React style prop is the source of truth for consumer-owned values,
  // even when it equals the adapter's temporary fallback value.
  useEffect(() => {
    latestRef.current = { ...consumerStyle }
    scheduleRef.current?.()
  }, [consumerStyle.maxWidth, consumerStyle.minWidth, consumerStyle.transform])

  useEffect(() => {
    if (!enabled) return
    const element = ref.current
    if (element === null) return

    const readStyle = (): MenuStyle => ({
      minWidth: element.style.minWidth,
      maxWidth: element.style.maxWidth,
      transform: element.style.transform,
    })

    let written: MenuStyle = readStyle()
    let active = false
    let shift = 0
    let scheduled = 0
    let retry: ReturnType<typeof setTimeout> | undefined

    const write = (property: keyof MenuStyle, value: string) => {
      element.style[property] = value
      written[property] = value
    }

    const restore = () => {
      active = false
      shift = 0
      const latest = latestRef.current
      written = { ...latest }
      element.style.minWidth = latest.minWidth
      element.style.maxWidth = latest.maxWidth
      element.style.transform = latest.transform
    }

    const overlayWidth = () =>
      Math.min(PREFERRED_SUBMENU_WIDTH, window.innerWidth - leftPadding - rightPadding)

    const applyOverlayWidth = () => {
      const width = overlayWidth()
      if (width <= 0) return false
      active = true
      shift = 0
      write('minWidth', `${width}px`)
      write('maxWidth', `${width}px`)
      // Reset the temporary shift from the DOM as well; otherwise the next
      // measurement treats the shifted box as the untransformed base.
      write('transform', latestRef.current.transform)
      return true
    }

    const positionNow = () => {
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
      write('transform', next === 0 ? latestRef.current.transform : `translateX(${next}px)`)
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
      const width = overlayWidth()
      if (width <= 0) return
      const rect = element.getBoundingClientRect()
      // The fallback owns the width unless the consumer changed the inline
      // width constraints. When it does own the width, a smaller target on
      // resize must shrink the box as well. A consumer-owned override that
      // becomes too narrow (for example after removing both properties) still
      // falls back to the readable width.
      const widthOwnedByConsumer =
        element.style.minWidth !== written.minWidth ||
        element.style.maxWidth !== written.maxWidth
      const tooNarrow = rect.width < Math.min(READABLE_SUBMENU_WIDTH, width) - 0.5
      if (tooNarrow || (!widthOwnedByConsumer && Math.abs(rect.width - width) > 0.5)) {
        if (applyOverlayWidth()) {
          // Correct the shift in this same animation frame so the freshly
          // sized, still-unshifted box is never the painted frame.
          positionNow()
          schedule()
        }
        return
      }
      positionNow()
    }

    function schedule() {
      if (scheduled !== 0) cancelAnimationFrame(scheduled)
      scheduled = requestAnimationFrame(reposition)
    }

    const styleObserver = new MutationObserver(() => {
      const current = readStyle()
      let external = false
      for (const property of ['minWidth', 'maxWidth', 'transform'] as const) {
        if (current[property] !== written[property]) {
          latestRef.current[property] = current[property]
          if (property === 'transform') shift = 0
          external = true
        }
      }
      if (external) reposition()
    })
    styleObserver.observe(element, { attributes: true, attributeFilter: ['style'] })

    const handleFocusIn = (event: FocusEvent) => {
      const target = event.target
      if (
        target instanceof HTMLElement &&
        target !== element &&
        target.getAttribute('role')?.startsWith('menuitem') === true
      ) {
        target.scrollIntoView({ block: 'nearest', inline: 'nearest' })
      }
    }
    element.addEventListener('focusin', handleFocusIn)

    const wrapper =
      element.closest('[data-radix-popper-content-wrapper]') ?? element.parentElement
    const observer =
      wrapper === null ? null : new MutationObserver(() => reposition())
    if (wrapper !== null) {
      observer?.observe(wrapper, { attributes: true, attributeFilter: ['style'] })
    }
    // Run the resize correction in the resize event itself, before the
    // browser paints the resized viewport. Radix wrapper updates arrive as
    // style mutations and are corrected in their microtask before paint too.
    const handleResize = () => reposition()
    window.addEventListener('resize', handleResize)
    window.addEventListener('scroll', schedule, true)
    scheduleRef.current = schedule
    // Radix's size middleware can reposition after the first frame.
    retry = setTimeout(schedule, 80)
    schedule()

    return () => {
      scheduleRef.current = null
      styleObserver.disconnect()
      element.removeEventListener('focusin', handleFocusIn)
      observer?.disconnect()
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('scroll', schedule, true)
      if (scheduled !== 0) cancelAnimationFrame(scheduled)
      if (retry !== undefined) clearTimeout(retry)
      restore()
    }
  }, [enabled, leftPadding, ref, rightPadding])
}
