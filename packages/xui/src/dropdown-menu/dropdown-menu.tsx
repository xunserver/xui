'use client'

import {
  forwardRef,
  type ComponentPropsWithoutRef,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react'
import { composeRender } from '../internal/composition/render.js'
import {
  MenuOverlayCheckboxItem,
  MenuOverlayContent,
  MenuOverlayGroup,
  MenuOverlayItem,
  MenuOverlayItemIndicator,
  MenuOverlayLabel,
  MenuOverlayPortal,
  MenuOverlayRadioGroup,
  MenuOverlayRadioItem,
  MenuOverlayRoot,
  MenuOverlaySeparator,
  MenuOverlaySub,
  MenuOverlaySubContent,
  MenuOverlaySubTrigger,
  MenuOverlayTrigger,
} from '../internal/overlay/dropdown-menu.js'

function joinClassNames(...values: Array<string | undefined>): string {
  return values.filter((value): value is string => Boolean(value)).join(' ')
}

export type DropdownMenuDismissReason = 'escape' | 'outside-press'
export type DropdownMenuSide = 'top' | 'right' | 'bottom' | 'left'
export type DropdownMenuAlign = 'start' | 'center' | 'end'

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

export interface DropdownMenuRootProps {
  open?: boolean | undefined
  defaultOpen?: boolean | undefined
  onOpenChange?: ((open: boolean) => void) | undefined
  children?: ReactNode
}

export function DropdownMenuRoot({ open, defaultOpen, onOpenChange, children }: DropdownMenuRootProps) {
  return (
    <MenuOverlayRoot open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      {children}
    </MenuOverlayRoot>
  )
}

export interface DropdownMenuTriggerProps extends ComponentPropsWithoutRef<'button'> {
  render?: ReactElement<Record<string, unknown>> | undefined
}

export const DropdownMenuTrigger = forwardRef<HTMLElement, DropdownMenuTriggerProps>(
  function DropdownMenuTrigger({ className, type = 'button', render, ...props }, ref) {
    const ownProps: Record<string, unknown> = {
      ...props,
      className: joinClassNames('x-menu-trigger', className),
    }
    if (render !== undefined) {
      const composed = composeRender(render, ownProps, ref)
      if (composed !== null) return <MenuOverlayTrigger render={composed} />
    }
    ownProps.type = type
    return <MenuOverlayTrigger {...(ownProps as ComponentPropsWithoutRef<'button'>)} ref={ref as Ref<HTMLButtonElement>} />
  },
)

export interface DropdownMenuContentProps extends ComponentPropsWithoutRef<'div'> {
  side?: DropdownMenuSide | undefined
  distance?: number | undefined
  align?: DropdownMenuAlign | undefined
  alignmentOffset?: number | undefined
  keepInView?: boolean | undefined
  viewportPadding?: number | Partial<Record<DropdownMenuSide, number>> | undefined
  onDismiss?: ((reason: DropdownMenuDismissReason) => void) | undefined
}

export const DropdownMenuContent = forwardRef<HTMLDivElement, DropdownMenuContentProps>(
  function DropdownMenuContent(
    {
      className,
      side = 'bottom',
      distance = 4,
      align = 'start',
      alignmentOffset = 0,
      keepInView = true,
      viewportPadding = 8,
      onDismiss,
      children,
      ...props
    },
    ref,
  ) {
    return (
      <MenuOverlayPortal>
        <MenuOverlayContent
          {...props}
          ref={ref}
          placement={side}
          alignment={align}
          offset={distance}
          alignmentOffset={alignmentOffset}
          keepInView={keepInView}
          viewportPadding={viewportPadding}
          onDismiss={onDismiss}
          className={joinClassNames('x-menu-content', className)}
        >
          {children}
        </MenuOverlayContent>
      </MenuOverlayPortal>
    )
  },
)

export interface DropdownMenuGroupProps extends ComponentPropsWithoutRef<'div'> {}

export const DropdownMenuGroup = forwardRef<HTMLDivElement, DropdownMenuGroupProps>(
  function DropdownMenuGroup({ className, ...props }, ref) {
    return (
      <MenuOverlayGroup {...props} ref={ref} className={joinClassNames('x-menu-group', className)} />
    )
  },
)

export interface DropdownMenuLabelProps extends ComponentPropsWithoutRef<'div'> {}

export const DropdownMenuLabel = forwardRef<HTMLDivElement, DropdownMenuLabelProps>(
  function DropdownMenuLabel({ className, ...props }, ref) {
    return (
      <MenuOverlayLabel {...props} ref={ref} className={joinClassNames('x-menu-label', className)} />
    )
  },
)

export interface DropdownMenuSeparatorProps extends ComponentPropsWithoutRef<'div'> {}

export const DropdownMenuSeparator = forwardRef<HTMLDivElement, DropdownMenuSeparatorProps>(
  function DropdownMenuSeparator({ className, ...props }, ref) {
    return (
      <MenuOverlaySeparator
        {...props}
        ref={ref}
        className={joinClassNames('x-menu-separator', className)}
      />
    )
  },
)

export interface DropdownMenuSubProps {
  children?: ReactNode
}

export function DropdownMenuSub({ children }: DropdownMenuSubProps) {
  return <MenuOverlaySub>{children}</MenuOverlaySub>
}

export interface DropdownMenuItemProps extends ComponentPropsWithoutRef<'div'> {
  disabled?: boolean | undefined
  typeaheadText?: string | undefined
  closeOnSelect?: boolean | undefined
  onActivate?: (() => void) | undefined
  render?: ReactElement<Record<string, unknown>> | undefined
}

export const DropdownMenuItem = forwardRef<HTMLDivElement, DropdownMenuItemProps>(
  function DropdownMenuItem(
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
          <MenuOverlayItem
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
      <MenuOverlayItem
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

export interface DropdownMenuCheckboxItemProps
  extends Omit<ComponentPropsWithoutRef<'div'>, 'defaultChecked'> {
  checked?: boolean | 'indeterminate' | undefined
  defaultChecked?: boolean | 'indeterminate' | undefined
  onCheckedChange?: ((checked: boolean) => void) | undefined
  disabled?: boolean | undefined
  typeaheadText?: string | undefined
}

export const DropdownMenuCheckboxItem = forwardRef<HTMLDivElement, DropdownMenuCheckboxItemProps>(
  function DropdownMenuCheckboxItem({ className, children, ...props }, ref) {
    return (
      <MenuOverlayCheckboxItem
        {...props}
        ref={ref}
        className={joinClassNames('x-menu-checkbox-item', className)}
      >
        <MenuOverlayItemIndicator className="x-menu-item-indicator">
          <CheckIcon />
        </MenuOverlayItemIndicator>
        {children}
      </MenuOverlayCheckboxItem>
    )
  },
)

export interface DropdownMenuRadioGroupProps extends ComponentPropsWithoutRef<'div'> {
  value?: string | undefined
  defaultValue?: string | undefined
  onValueChange?: ((value: string) => void) | undefined
  wrapFocus?: boolean | undefined
}

export const DropdownMenuRadioGroup = forwardRef<HTMLDivElement, DropdownMenuRadioGroupProps>(
  function DropdownMenuRadioGroup(
    { className, value, defaultValue, onValueChange, wrapFocus, ...props },
    ref,
  ) {
    return (
      <MenuOverlayRadioGroup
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

export interface DropdownMenuRadioItemProps extends ComponentPropsWithoutRef<'div'> {
  value: string
  disabled?: boolean | undefined
  typeaheadText?: string | undefined
}

export const DropdownMenuRadioItem = forwardRef<HTMLDivElement, DropdownMenuRadioItemProps>(
  function DropdownMenuRadioItem({ className, children, ...props }, ref) {
    return (
      <MenuOverlayRadioItem
        {...props}
        ref={ref}
        className={joinClassNames('x-menu-radio-item', className)}
      >
        <MenuOverlayItemIndicator className="x-menu-item-indicator">
          <CheckIcon />
        </MenuOverlayItemIndicator>
        {children}
      </MenuOverlayRadioItem>
    )
  },
)

export interface DropdownMenuSubTriggerProps extends ComponentPropsWithoutRef<'div'> {
  disabled?: boolean | undefined
  typeaheadText?: string | undefined
  render?: ReactElement<Record<string, unknown>> | undefined
}

export const DropdownMenuSubTrigger = forwardRef<HTMLDivElement, DropdownMenuSubTriggerProps>(
  function DropdownMenuSubTrigger(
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
          <MenuOverlaySubTrigger
            render={composed}
            disabled={disabled}
            typeaheadText={typeaheadText}
          />
        )
      }
    }
    return (
      <MenuOverlaySubTrigger
        {...(ownProps as ComponentPropsWithoutRef<'div'>)}
        ref={ref}
        disabled={disabled}
        typeaheadText={typeaheadText}
      />
    )
  },
)

export interface DropdownMenuSubContentProps extends ComponentPropsWithoutRef<'div'> {
  align?: 'start' | 'end' | undefined
  distance?: number | undefined
  alignmentOffset?: number | undefined
  keepInView?: boolean | undefined
  viewportPadding?: number | Partial<Record<DropdownMenuSide, number>> | undefined
  onDismiss?: ((reason: DropdownMenuDismissReason) => void) | undefined
}

export const DropdownMenuSubContent = forwardRef<HTMLDivElement, DropdownMenuSubContentProps>(
  function DropdownMenuSubContent(
    {
      className,
      align = 'start',
      distance = 0,
      alignmentOffset = 0,
      keepInView = true,
      viewportPadding = 8,
      onDismiss,
      children,
      ...props
    },
    ref,
  ) {
    return (
      <MenuOverlayPortal>
        <MenuOverlaySubContent
          {...props}
          ref={ref}
          alignment={align}
          offset={distance}
          alignmentOffset={alignmentOffset}
          keepInView={keepInView}
          viewportPadding={viewportPadding}
          onDismiss={onDismiss}
          className={joinClassNames('x-menu-sub-content', className)}
        >
          {children}
        </MenuOverlaySubContent>
      </MenuOverlayPortal>
    )
  },
)
