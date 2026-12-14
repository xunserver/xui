'use client'

import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
} from 'react'
import { mergeRefs } from '../composition/merge-refs.js'
import { usePortalContainer } from '../context/portal-container.js'
import {
  PortalScopeAnchor,
  PortalScopeProvider,
  usePortalScopeCapture,
  usePortalScopeState,
} from '../context/portal-scope.js'
import { EngineDropdownMenu } from '../engine/adapter.js'
import {
  claimEscape,
  isEscapeLayerActive,
  useEscapeLayer,
} from '../escape-stack.js'
import { ScopedPortalContent } from '../scoped-portal.js'
import { useControllableState } from '../state/use-controllable-state.js'
import { useOpenState } from '../state/use-open-state.js'
import { useReadableSubmenu } from './use-readable-submenu.js'

const MenuLayerContext = createContext<symbol | null>(null)

interface SubLayerState {
  readonly id: symbol
  readonly close: () => void
  readonly open: boolean
}

const SubLayerContext = createContext<SubLayerState | null>(null)

const SubTriggerRefContext = createContext<{ current: HTMLDivElement | null } | null>(null)

interface SubRegistration {
  readonly id: symbol
  readonly close: () => void
  readonly triggerRef: { current: HTMLDivElement | null }
}

interface SubRegistry {
  registerSub(entry: SubRegistration): void
  unregisterSub(id: symbol): void
  closeOpenSub(): boolean
}

const SubRegistryContext = createContext<SubRegistry | null>(null)

export type MenuDismissReason = 'escape' | 'outside-press'
export type MenuSide = 'top' | 'right' | 'bottom' | 'left'
export type MenuAlign = 'start' | 'center' | 'end'

type MenuItemBaseProps = Omit<ComponentPropsWithoutRef<'div'>, 'onSelect'>
type MenuCheckboxItemBaseProps = Omit<
  ComponentPropsWithoutRef<'div'>,
  'onSelect' | 'checked' | 'defaultChecked'
>

interface MenuWrapFocusState {
  wrapFocus: boolean
  setWrapFocus: (value: boolean) => void
}

const MenuWrapFocusContext = createContext<MenuWrapFocusState | null>(null)

export interface MenuOverlayContentProps extends ComponentPropsWithoutRef<'div'> {
  placement?: MenuSide | undefined
  alignment?: MenuAlign | undefined
  offset?: number | undefined
  alignmentOffset?: number | undefined
  keepInView?: boolean | undefined
  viewportPadding?: number | Partial<Record<MenuSide, number>> | undefined
  onDismiss?: ((reason: MenuDismissReason) => void) | undefined
}

export interface MenuOverlayItemProps extends MenuItemBaseProps {
  disabled?: boolean | undefined
  typeaheadText?: string | undefined
  closeOnSelect?: boolean | undefined
  onActivate?: (() => void) | undefined
  render?: ReactElement<Record<string, unknown>> | undefined
}

export interface MenuOverlayTriggerProps extends Omit<ComponentPropsWithoutRef<'button'>, 'type'> {
  type?: 'button' | 'submit' | 'reset' | undefined
  render?: ReactElement<Record<string, unknown>> | undefined
}

export interface MenuOverlaySubTriggerProps extends MenuItemBaseProps {
  disabled?: boolean | undefined
  typeaheadText?: string | undefined
  render?: ReactElement<Record<string, unknown>> | undefined
}

export interface MenuOverlayCheckboxItemProps extends MenuCheckboxItemBaseProps {
  checked?: boolean | 'indeterminate' | undefined
  defaultChecked?: boolean | 'indeterminate' | undefined
  onCheckedChange?: ((checked: boolean) => void) | undefined
  disabled?: boolean | undefined
  typeaheadText?: string | undefined
}

export interface MenuOverlayRadioGroupProps extends ComponentPropsWithoutRef<'div'> {
  value?: string | undefined
  defaultValue?: string | undefined
  onValueChange?: ((value: string) => void) | undefined
  wrapFocus?: boolean | undefined
}

export interface MenuOverlayRadioItemProps extends MenuItemBaseProps {
  value: string
  disabled?: boolean | undefined
  typeaheadText?: string | undefined
}

export interface MenuOverlayRootProps {
  open?: boolean | undefined
  defaultOpen?: boolean | undefined
  onOpenChange?: ((open: boolean) => void) | undefined
  children?: ReactNode
}

export function MenuOverlayRoot({ open, defaultOpen, onOpenChange, children }: MenuOverlayRootProps) {
  const [resolvedOpen, setOpen] = useOpenState({ open, defaultOpen, onOpenChange })
  const close = useCallback(() => setOpen(false), [setOpen])
  const layer = useEscapeLayer(close, resolvedOpen)
  const [wrapFocus, setWrapFocus] = useState(true)
  const [scope, capture] = usePortalScopeState()
  return (
    <MenuLayerContext.Provider value={layer}>
      <PortalScopeProvider scope={scope} capture={capture}>
        <PortalScopeAnchor />
        <MenuWrapFocusContext.Provider value={{ wrapFocus, setWrapFocus }}>
          <EngineDropdownMenu.Root open={resolvedOpen} onOpenChange={setOpen} modal>
            {children}
          </EngineDropdownMenu.Root>
        </MenuWrapFocusContext.Provider>
      </PortalScopeProvider>
    </MenuLayerContext.Provider>
  )
}

export const MenuOverlayTrigger = forwardRef<HTMLButtonElement, MenuOverlayTriggerProps>(
  function MenuOverlayTrigger({ render, ...props }, ref) {
    const capture = usePortalScopeCapture()
    const mergedRef = useMemo(() => mergeRefs(ref, capture), [ref, capture])
    if (render !== undefined) {
      return (
        <EngineDropdownMenu.Trigger asChild ref={capture}>
          {render}
        </EngineDropdownMenu.Trigger>
      )
    }
    return <EngineDropdownMenu.Trigger {...props} ref={mergedRef} />
  },
)

export interface MenuOverlayPortalProps {
  container?: Element | DocumentFragment | null | undefined
  children?: ReactNode
}

export function MenuOverlayPortal({ container, children }: MenuOverlayPortalProps) {
  const contextContainer = usePortalContainer()
  return (
    <EngineDropdownMenu.Portal container={container === undefined ? contextContainer : container}>
      <ScopedPortalContent>{children}</ScopedPortalContent>
    </EngineDropdownMenu.Portal>
  )
}

function menuPositioning({
  placement = 'bottom',
  alignment = 'start',
  offset = 4,
  alignmentOffset = 0,
  keepInView = true,
  viewportPadding = 8,
}: MenuOverlayContentProps) {
  return {
    side: placement,
    align: alignment,
    sideOffset: offset,
    alignOffset: alignmentOffset,
    avoidCollisions: keepInView,
    collisionPadding: viewportPadding,
  }
}

export const MenuOverlayContent = forwardRef<HTMLDivElement, MenuOverlayContentProps>(
  function MenuOverlayContent(props, ref) {
    const {
      placement,
      alignment,
      offset,
      alignmentOffset,
      keepInView,
      viewportPadding,
      onDismiss,
      style,
      children,
      ...rest
    } = props
    const wrapFocusState = useContext(MenuWrapFocusContext)
    const layer = useContext(MenuLayerContext)
    const subEntries = useRef<SubRegistration[]>([])
    const registry = useMemo<SubRegistry>(
      () => ({
        registerSub(entry) {
          subEntries.current = [...subEntries.current, entry]
        },
        unregisterSub(id) {
          subEntries.current = subEntries.current.filter((entry) => entry.id !== id)
        },
        closeOpenSub() {
          const entry = subEntries.current[subEntries.current.length - 1]
          if (entry === undefined) return false
          entry.close()
          return true
        },
      }),
      [],
    )
    return (
      <EngineDropdownMenu.Content
        {...rest}
        ref={ref}
        style={
          {
            '--x-floating-available-width': 'var(--radix-popper-available-width, 100vw)',
            '--x-menu-available-height': 'var(--radix-popper-available-height, 100vh)',
            ...style,
          } as CSSProperties
        }
        loop={wrapFocusState?.wrapFocus ?? true}
        {...menuPositioning({ placement, alignment, offset, alignmentOffset, keepInView, viewportPadding })}
        onEscapeKeyDown={(event) => {
          // The root layer must handle Escape even while the submenu's own
          // Radix listener is not attached yet.
          if (registry.closeOpenSub()) {
            event.preventDefault()
            event.stopImmediatePropagation()
            return
          }
          const claimed = layer !== null && claimEscape(layer, event)
          if (!claimed) onDismiss?.('escape')
        }}
        onPointerDownOutside={() => onDismiss?.('outside-press')}
      >
        <SubRegistryContext.Provider value={registry}>{children}</SubRegistryContext.Provider>
      </EngineDropdownMenu.Content>
    )
  },
)

export interface MenuOverlaySubContentProps extends ComponentPropsWithoutRef<'div'> {
  alignment?: 'start' | 'end' | undefined
  offset?: number | undefined
  alignmentOffset?: number | undefined
  keepInView?: boolean | undefined
  viewportPadding?: number | Partial<Record<MenuSide, number>> | undefined
  onDismiss?: ((reason: MenuDismissReason) => void) | undefined
}

export const MenuOverlaySubContent = forwardRef<HTMLDivElement, MenuOverlaySubContentProps>(
  function MenuOverlaySubContent(
    {
      alignment = 'start',
      offset = 0,
      alignmentOffset = 0,
      keepInView = true,
      viewportPadding = 8,
      onDismiss,
      style,
      ...rest
    },
    ref,
  ) {
    const sub = useContext(SubLayerContext)
    const layer = useContext(MenuLayerContext)
    const contentRef = useRef<HTMLDivElement | null>(null)
    const mergedRef = useMemo(() => mergeRefs(ref, contentRef), [ref])
    useReadableSubmenu(contentRef, keepInView, viewportPadding)
    return (
      <EngineDropdownMenu.SubContent
        {...rest}
        ref={mergedRef}
        style={
          {
            '--x-floating-available-width': 'var(--radix-popper-available-width, 100vw)',
            '--x-menu-available-height': 'var(--radix-popper-available-height, 100vh)',
            ...style,
          } as CSSProperties
        }
        align={alignment}
        sideOffset={offset}
        alignOffset={alignmentOffset}
        avoidCollisions={keepInView}
        collisionPadding={viewportPadding}
        onEscapeKeyDown={(event) => {
          if (sub !== null) {
            if (isEscapeLayerActive(sub.id)) {
              if (claimEscape(sub.id, event)) return
              event.preventDefault()
              event.stopImmediatePropagation()
              sub.close()
              return
            }
            // Open but not yet registered in the escape stack.
            if (sub.open) {
              event.preventDefault()
              event.stopImmediatePropagation()
              sub.close()
              return
            }
          }
          const claimed = layer !== null && claimEscape(layer, event)
          if (!claimed) onDismiss?.('escape')
        }}
        onPointerDownOutside={() => onDismiss?.('outside-press')}
      />
    )
  },
)

export const MenuOverlayGroup = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<'div'>>(
  function MenuOverlayGroup(props, ref) {
    return <EngineDropdownMenu.Group {...props} ref={ref} />
  },
)

export const MenuOverlayLabel = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<'div'>>(
  function MenuOverlayLabel(props, ref) {
    return <EngineDropdownMenu.Label {...props} ref={ref} />
  },
)

export const MenuOverlaySeparator = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<'div'>>(
  function MenuOverlaySeparator(props, ref) {
    return <EngineDropdownMenu.Separator {...props} ref={ref} />
  },
)

export interface MenuOverlaySubProps {
  open?: boolean | undefined
  defaultOpen?: boolean | undefined
  onOpenChange?: ((open: boolean) => void) | undefined
  children?: ReactNode
}

export function MenuOverlaySub({ open, defaultOpen, onOpenChange, children }: MenuOverlaySubProps) {
  const [resolvedOpen, setOpen] = useOpenState({ open, defaultOpen, onOpenChange })
  const triggerRef = useRef<HTMLDivElement | null>(null)
  const close = useCallback(() => {
    setOpen(false)
    triggerRef.current?.focus()
  }, [setOpen])
  const id = useEscapeLayer(close, resolvedOpen)
  const registry = useContext(SubRegistryContext)
  useLayoutEffect(() => {
    if (!resolvedOpen || registry === null) return
    registry.registerSub({ id, close, triggerRef })
    return () => registry.unregisterSub(id)
  }, [registry, id, close, resolvedOpen])
  return (
    <SubLayerContext.Provider value={{ id, close, open: resolvedOpen }}>
      <EngineDropdownMenu.Sub open={resolvedOpen} onOpenChange={setOpen}>
        <SubTriggerRefContext.Provider value={triggerRef}>{children}</SubTriggerRefContext.Provider>
      </EngineDropdownMenu.Sub>
    </SubLayerContext.Provider>
  )
}

export const MenuOverlayItem = forwardRef<HTMLDivElement, MenuOverlayItemProps>(
  function MenuOverlayItem(
    { render, disabled, typeaheadText, closeOnSelect, onActivate, children, ...props },
    ref,
  ) {
    if (render !== undefined) {
      return (
        <EngineDropdownMenu.Item
          asChild
          disabled={disabled}
          textValue={typeaheadText}
          onSelect={(event) => {
            if (closeOnSelect === false) event.preventDefault()
            onActivate?.()
          }}
        >
          {render}
        </EngineDropdownMenu.Item>
      )
    }
    return (
      <EngineDropdownMenu.Item
        {...props}
        ref={ref}
        disabled={disabled}
        textValue={typeaheadText}
        onSelect={(event) => {
          if (closeOnSelect === false) event.preventDefault()
          onActivate?.()
        }}
      >
        {children}
      </EngineDropdownMenu.Item>
    )
  },
)

export const MenuOverlayCheckboxItem = forwardRef<HTMLDivElement, MenuOverlayCheckboxItemProps>(
  function MenuOverlayCheckboxItem(
    { checked, defaultChecked, onCheckedChange, disabled, typeaheadText, ...props },
    ref,
  ) {
    const [resolvedChecked, setChecked] = useControllableState<boolean | 'indeterminate'>({
      value: checked,
      defaultValue: defaultChecked ?? false,
      onChange: (value) => {
        if (typeof value === 'boolean') onCheckedChange?.(value)
      },
    })
    return (
      <EngineDropdownMenu.CheckboxItem
        {...props}
        ref={ref}
        checked={resolvedChecked}
        onCheckedChange={setChecked}
        onSelect={(event) => event.preventDefault()}
        disabled={disabled}
        textValue={typeaheadText}
      />
    )
  },
)

export const MenuOverlayRadioGroup = forwardRef<HTMLDivElement, MenuOverlayRadioGroupProps>(
  function MenuOverlayRadioGroup(
    { value, defaultValue, onValueChange, wrapFocus, ...props },
    ref,
  ) {
    const [resolvedValue, setValue] = useControllableState<string>({
      value,
      defaultValue: defaultValue ?? '',
      onChange: onValueChange,
    })
    const wrapFocusState = useContext(MenuWrapFocusContext)
    const setWrapFocus = wrapFocusState?.setWrapFocus
    useEffect(() => {
      if (wrapFocus === undefined || setWrapFocus === undefined) return
      setWrapFocus(wrapFocus)
    }, [wrapFocus, setWrapFocus])
    return (
      <EngineDropdownMenu.RadioGroup
        {...props}
        ref={ref}
        value={resolvedValue}
        onValueChange={setValue}
      />
    )
  },
)

export const MenuOverlayRadioItem = forwardRef<HTMLDivElement, MenuOverlayRadioItemProps>(
  function MenuOverlayRadioItem({ value, disabled, typeaheadText, ...props }, ref) {
    return (
      <EngineDropdownMenu.RadioItem
        {...props}
        ref={ref}
        value={value}
        disabled={disabled}
        textValue={typeaheadText}
        onSelect={(event) => event.preventDefault()}
      />
    )
  },
)

export const MenuOverlaySubTrigger = forwardRef<HTMLDivElement, MenuOverlaySubTriggerProps>(
  function MenuOverlaySubTrigger({ render, disabled, typeaheadText, children, ...props }, ref) {
    const triggerRef = useContext(SubTriggerRefContext)
    const mergedRef = useMemo(() => mergeRefs(ref, triggerRef ?? undefined), [ref, triggerRef])
    if (render !== undefined) {
      return (
        <EngineDropdownMenu.SubTrigger asChild ref={mergedRef} disabled={disabled} textValue={typeaheadText}>
          {render}
        </EngineDropdownMenu.SubTrigger>
      )
    }
    return (
      <EngineDropdownMenu.SubTrigger
        {...props}
        ref={mergedRef}
        disabled={disabled}
        textValue={typeaheadText}
      >
        {children}
      </EngineDropdownMenu.SubTrigger>
    )
  },
)

export const MenuOverlayItemIndicator = forwardRef<
  HTMLSpanElement,
  ComponentPropsWithoutRef<'span'>
>(function MenuOverlayItemIndicator(props, ref) {
  return <EngineDropdownMenu.ItemIndicator forceMount {...props} ref={ref} />
})
