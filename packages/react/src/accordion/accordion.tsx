'use client'

import {
  createContext,
  forwardRef,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ComponentPropsWithoutRef,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react'
import { composeRender } from '../internal/composition/render.js'
import { isDevelopment } from '../internal/dev.js'
import {
  AccordionOverlayContent,
  AccordionOverlayHeader,
  AccordionOverlayItem,
  AccordionOverlayRoot,
  AccordionOverlayTrigger,
} from '../internal/overlay/disclosure.js'

function joinClassNames(...values: Array<string | undefined>): string {
  return values.filter((value): value is string => Boolean(value)).join(' ')
}

export type AccordionOrientation = 'horizontal' | 'vertical'

function ChevronDownIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
      <path
        d="M2.5 4.5 6 8l3.5-3.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

interface AccordionRegistry {
  register: (value: string) => () => void
}

const AccordionRegistryContext = createContext<AccordionRegistry | null>(null)

export interface AccordionSingleRootProps {
  selectionMode: 'single'
  allowCollapse?: boolean | undefined
  value?: string | undefined
  defaultValue?: string | undefined
  onValueChange?: ((value: string) => void) | undefined
  disabled?: boolean | undefined
  orientation?: AccordionOrientation | undefined
  className?: string | undefined
  children?: ReactNode
}

export interface AccordionMultipleRootProps {
  selectionMode: 'multiple'
  value?: string[] | undefined
  defaultValue?: string[] | undefined
  onValueChange?: ((value: string[]) => void) | undefined
  disabled?: boolean | undefined
  orientation?: AccordionOrientation | undefined
  className?: string | undefined
  children?: ReactNode
}

export type AccordionRootProps = AccordionSingleRootProps | AccordionMultipleRootProps

export function AccordionRoot(props: AccordionRootProps) {
  const counts = useRef(new Map<string, number>())
  const registry = useMemo<AccordionRegistry>(
    () => ({
      register(value) {
        const next = (counts.current.get(value) ?? 0) + 1
        counts.current.set(value, next)
        if (next > 1 && isDevelopment()) {
          console.error(`[xui] Accordion value "${value}" is duplicated within one Accordion.Root.`)
        }
        return () => {
          const current = (counts.current.get(value) ?? 1) - 1
          if (current <= 0) counts.current.delete(value)
          else counts.current.set(value, current)
        }
      },
    }),
    [],
  )

  const { className, children, selectionMode } = props
  const handleValueChange = (next: string | string[]) => {
    if (selectionMode === 'single') {
      if (typeof next === 'string') props.onValueChange?.(next)
      return
    }
    if (Array.isArray(next)) props.onValueChange?.(next)
  }

  return (
    <AccordionRegistryContext.Provider value={registry}>
      <AccordionOverlayRoot
        selectionMode={selectionMode}
        allowCollapse={selectionMode === 'single' ? props.allowCollapse : undefined}
        value={props.value}
        defaultValue={props.defaultValue}
        onValueChange={handleValueChange}
        disabled={props.disabled}
        orientation={props.orientation}
        className={joinClassNames('xui-accordion', className)}
      >
        {children}
      </AccordionOverlayRoot>
    </AccordionRegistryContext.Provider>
  )
}

export interface AccordionItemProps extends ComponentPropsWithoutRef<'div'> {
  value: string
  disabled?: boolean | undefined
}

export const AccordionItem = forwardRef<HTMLDivElement, AccordionItemProps>(function AccordionItem(
  { className, value, disabled, ...props },
  ref,
) {
  const registry = useContext(AccordionRegistryContext)
  useEffect(() => registry?.register(value), [registry, value])
  return (
    <AccordionOverlayItem
      {...props}
      ref={ref}
      value={value}
      disabled={disabled}
      className={joinClassNames('xui-accordion-item', className)}
    />
  )
})

export interface AccordionHeaderProps extends ComponentPropsWithoutRef<'h3'> {}

export const AccordionHeader = forwardRef<HTMLHeadingElement, AccordionHeaderProps>(
  function AccordionHeader({ className, ...props }, ref) {
    return (
      <AccordionOverlayHeader
        {...props}
        ref={ref}
        className={joinClassNames('xui-accordion-header', className)}
      />
    )
  },
)

export interface AccordionTriggerProps extends ComponentPropsWithoutRef<'button'> {
  render?: ReactElement<Record<string, unknown>> | undefined
}

export const AccordionTrigger = forwardRef<HTMLElement, AccordionTriggerProps>(
  function AccordionTrigger({ className, type = 'button', render, ...props }, ref) {
    const ownProps: Record<string, unknown> = {
      ...props,
      className: joinClassNames('xui-accordion-trigger', className),
    }
    if (render !== undefined) {
      const composed = composeRender(render, ownProps, ref)
      if (composed !== null) return <AccordionOverlayTrigger render={composed} />
    }
    ownProps.type = type
    return (
      <AccordionOverlayTrigger
        {...(ownProps as ComponentPropsWithoutRef<'button'>)}
        ref={ref as Ref<HTMLButtonElement>}
      />
    )
  },
)

export interface AccordionIndicatorProps extends ComponentPropsWithoutRef<'span'> {}

export const AccordionIndicator = forwardRef<HTMLSpanElement, AccordionIndicatorProps>(
  function AccordionIndicator({ className, children, ...props }, ref) {
    return (
      <span
        {...props}
        ref={ref}
        className={joinClassNames('xui-accordion-indicator', className)}
        aria-hidden="true"
      >
        {children ?? <ChevronDownIcon />}
      </span>
    )
  },
)

export interface AccordionContentProps extends ComponentPropsWithoutRef<'div'> {}

export const AccordionContent = forwardRef<HTMLDivElement, AccordionContentProps>(
  function AccordionContent({ className, ...props }, ref) {
    return (
      <AccordionOverlayContent
        {...props}
        ref={ref}
        className={joinClassNames('xui-accordion-content', className)}
      />
    )
  },
)
