'use client'

import {
  forwardRef,
  type ComponentPropsWithoutRef,
  type ReactElement,
  type ReactNode,
} from 'react'
import { composeRender } from '../internal/composition/render.js'
import {
  ContextMenuOverlayCheckboxItem,
  ContextMenuOverlayContent,
  ContextMenuOverlayGroup,
  ContextMenuOverlayItem,
  ContextMenuOverlayItemIndicator,
  ContextMenuOverlayLabel,
  ContextMenuOverlayPortal,
  ContextMenuOverlayRadioGroup,
  ContextMenuOverlayRadioItem,
  ContextMenuOverlayRoot,
  ContextMenuOverlaySeparator,
  ContextMenuOverlaySub,
  ContextMenuOverlaySubContent,
  ContextMenuOverlaySubTrigger,
  ContextMenuOverlayTrigger,
} from '../internal/overlay/context-menu.js'

function joinClassNames(...values: Array<string | undefined>): string {
  return values.filter((value): value is string => Boolean(value)).join(' ')
}

export type ContextMenuDismissReason = 'escape' | 'outside-press'
export type ContextMenuSide = 'top' | 'right' | 'bottom' | 'left'
export type ContextMenuAlign = 'start' | 'center' | 'end'

function CheckIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
      <path
        d="M2.5 6.2 4.8 8.5 9.5 3.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ChevronRightIcon() {
  return (
    <svg
      className="x-menu-sub-chevron"
      width="16"
      height="16"
      viewBox="0 0 12 12"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M4.5 2.5 8 6l-3.5 3.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export interface ContextMenuRootProps {
  open?: boolean | undefined
  defaultOpen?: boolean | undefined
  onOpenChange?: ((open: boolean) => void) | undefined
  children?: ReactNode
}

export function ContextMenuRoot({ open, defaultOpen, onOpenChange, children }: ContextMenuRootProps) {
  return (
    <ContextMenuOverlayRoot open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      {children}
    </ContextMenuOverlayRoot>
  )
}

export interface ContextMenuTriggerProps extends ComponentPropsWithoutRef<'span'> {
  disabled?: boolean | undefined
}

export const ContextMenuTrigger = forwardRef<HTMLSpanElement, ContextMenuTriggerProps>(
  function ContextMenuTrigger({ className, disabled, ...props }, ref) {
    return (
      <ContextMenuOverlayTrigger
        {...props}
        ref={ref}
        disabled={disabled}
        className={joinClassNames('x-context-menu-trigger', className)}
      />
    )
  },
)

export interface ContextMenuContentProps extends ComponentPropsWithoutRef<'div'> {
  onDismiss?: ((reason: ContextMenuDismissReason) => void) | undefined
}

export const ContextMenuContent = forwardRef<HTMLDivElement, ContextMenuContentProps>(
  function ContextMenuContent({ className, onDismiss, children, ...props }, ref) {
    return (
      <ContextMenuOverlayPortal>
        <ContextMenuOverlayContent
          {...props}
          ref={ref}
          onDismiss={onDismiss}
          className={joinClassNames('x-menu-content', className)}
        >
          {children}
        </ContextMenuOverlayContent>
      </ContextMenuOverlayPortal>
    )
  },
)

export interface ContextMenuGroupProps extends ComponentPropsWithoutRef<'div'> {}

export const ContextMenuGroup = forwardRef<HTMLDivElement, ContextMenuGroupProps>(
  function ContextMenuGroup({ className, ...props }, ref) {
    return (
      <ContextMenuOverlayGroup
        {...props}
        ref={ref}
        className={joinClassNames('x-menu-group', className)}
      />
    )
  },
)

export interface ContextMenuLabelProps extends ComponentPropsWithoutRef<'div'> {}

export const ContextMenuLabel = forwardRef<HTMLDivElement, ContextMenuLabelProps>(
  function ContextMenuLabel({ className, ...props }, ref) {
    return (
      <ContextMenuOverlayLabel
        {...props}
        ref={ref}
        className={joinClassNames('x-menu-label', className)}
      />
    )
  },
)

export interface ContextMenuSeparatorProps extends ComponentPropsWithoutRef<'div'> {}

export const ContextMenuSeparator = forwardRef<HTMLDivElement, ContextMenuSeparatorProps>(
  function ContextMenuSeparator({ className, ...props }, ref) {
    return (
      <ContextMenuOverlaySeparator
        {...props}
        ref={ref}
        className={joinClassNames('x-menu-separator', className)}
      />
    )
  },
)

export interface ContextMenuSubProps {
  children?: ReactNode
}

export function ContextMenuSub({ children }: ContextMenuSubProps) {
  return <ContextMenuOverlaySub>{children}</ContextMenuOverlaySub>
}

export interface ContextMenuItemProps extends ComponentPropsWithoutRef<'div'> {
  disabled?: boolean | undefined
  typeaheadText?: string | undefined
  closeOnSelect?: boolean | undefined
  onActivate?: (() => void) | undefined
  render?: ReactElement<Record<string, unknown>> | undefined
}

export const ContextMenuItem = forwardRef<HTMLDivElement, ContextMenuItemProps>(
  function ContextMenuItem(
    { className, children, disabled, typeaheadText, closeOnSelect, onActivate, render, ...props },
    ref,
  ) {
    const ownProps: Record<string, unknown> = {
      ...props,
      className: joinClassNames('x-menu-item', className),
      children,
    }
    if (render !== undefined) {
      const composed = composeRender(render, ownProps, ref)
      if (composed !== null) {
        return (
          <ContextMenuOverlayItem
            render={composed}
            disabled={disabled}
            typeaheadText={typeaheadText}
            closeOnSelect={closeOnSelect}
            onActivate={onActivate}
          />
        )
      }
    }
    return (
      <ContextMenuOverlayItem
        {...(ownProps as ComponentPropsWithoutRef<'div'>)}
        ref={ref}
        disabled={disabled}
        typeaheadText={typeaheadText}
        closeOnSelect={closeOnSelect}
        onActivate={onActivate}
      />
    )
  },
)

export interface ContextMenuCheckboxItemProps
  extends Omit<ComponentPropsWithoutRef<'div'>, 'defaultChecked'> {
  checked?: boolean | 'indeterminate' | undefined
  defaultChecked?: boolean | 'indeterminate' | undefined
  onCheckedChange?: ((checked: boolean) => void) | undefined
  disabled?: boolean | undefined
  typeaheadText?: string | undefined
}

export const ContextMenuCheckboxItem = forwardRef<HTMLDivElement, ContextMenuCheckboxItemProps>(
  function ContextMenuCheckboxItem({ className, children, ...props }, ref) {
    return (
      <ContextMenuOverlayCheckboxItem
        {...props}
        ref={ref}
        className={joinClassNames('x-menu-checkbox-item', className)}
      >
        <ContextMenuOverlayItemIndicator className="x-menu-item-indicator">
          <CheckIcon />
        </ContextMenuOverlayItemIndicator>
        {children}
      </ContextMenuOverlayCheckboxItem>
    )
  },
)

export interface ContextMenuRadioGroupProps extends ComponentPropsWithoutRef<'div'> {
  value?: string | undefined
  defaultValue?: string | undefined
  onValueChange?: ((value: string) => void) | undefined
  wrapFocus?: boolean | undefined
}

export const ContextMenuRadioGroup = forwardRef<HTMLDivElement, ContextMenuRadioGroupProps>(
  function ContextMenuRadioGroup(
    { className, value, defaultValue, onValueChange, wrapFocus, ...props },
    ref,
  ) {
    return (
      <ContextMenuOverlayRadioGroup
        {...props}
        ref={ref}
        value={value}
        defaultValue={defaultValue}
        onValueChange={onValueChange}
        wrapFocus={wrapFocus}
        className={joinClassNames('x-menu-radio-group', className)}
      />
    )
  },
)

export interface ContextMenuRadioItemProps extends ComponentPropsWithoutRef<'div'> {
  value: string
  disabled?: boolean | undefined
  typeaheadText?: string | undefined
}

export const ContextMenuRadioItem = forwardRef<HTMLDivElement, ContextMenuRadioItemProps>(
  function ContextMenuRadioItem({ className, children, ...props }, ref) {
    return (
      <ContextMenuOverlayRadioItem
        {...props}
        ref={ref}
        className={joinClassNames('x-menu-radio-item', className)}
      >
        <ContextMenuOverlayItemIndicator className="x-menu-item-indicator">
          <CheckIcon />
        </ContextMenuOverlayItemIndicator>
        {children}
      </ContextMenuOverlayRadioItem>
    )
  },
)

export interface ContextMenuSubTriggerProps extends ComponentPropsWithoutRef<'div'> {
  disabled?: boolean | undefined
  typeaheadText?: string | undefined
  render?: ReactElement<Record<string, unknown>> | undefined
}

export const ContextMenuSubTrigger = forwardRef<HTMLDivElement, ContextMenuSubTriggerProps>(
  function ContextMenuSubTrigger(
    { className, children, disabled, typeaheadText, render, ...props },
    ref,
  ) {
    const content = (
      <>
        <span className="x-menu-sub-trigger-label">{children}</span>
        <ChevronRightIcon />
      </>
    )
    const ownProps: Record<string, unknown> = {
      ...props,
      className: joinClassNames('x-menu-sub-trigger', className),
      children: content,
    }
    if (render !== undefined) {
      const composed = composeRender(render, ownProps, ref)
      if (composed !== null) {
        return (
          <ContextMenuOverlaySubTrigger
            render={composed}
            disabled={disabled}
            typeaheadText={typeaheadText}
          />
        )
      }
    }
    return (
      <ContextMenuOverlaySubTrigger
        {...(ownProps as ComponentPropsWithoutRef<'div'>)}
        ref={ref}
        disabled={disabled}
        typeaheadText={typeaheadText}
      />
    )
  },
)

export interface ContextMenuSubContentProps extends ComponentPropsWithoutRef<'div'> {
  align?: 'start' | 'end' | undefined
  distance?: number | undefined
  alignmentOffset?: number | undefined
  keepInView?: boolean | undefined
  viewportPadding?: number | Partial<Record<ContextMenuSide, number>> | undefined
}

export const ContextMenuSubContent = forwardRef<HTMLDivElement, ContextMenuSubContentProps>(
  function ContextMenuSubContent(
    {
      className,
      align = 'start',
      distance = 0,
      alignmentOffset = 0,
      keepInView = true,
      viewportPadding = 8,
      children,
      ...props
    },
    ref,
  ) {
    return (
      <ContextMenuOverlayPortal>
        <ContextMenuOverlaySubContent
          {...props}
          ref={ref}
          alignment={align}
          offset={distance}
          alignmentOffset={alignmentOffset}
          keepInView={keepInView}
          viewportPadding={viewportPadding}
          className={joinClassNames('x-menu-sub-content', className)}
        >
          {children}
        </ContextMenuOverlaySubContent>
      </ContextMenuOverlayPortal>
    )
  },
)
