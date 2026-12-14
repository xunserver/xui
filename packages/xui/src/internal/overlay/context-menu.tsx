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
import { EngineContextMenu } from '../engine/adapter.js'
import {
  claimEscape,
  isEscapeLayerActive,
  useEscapeLayer,
} from '../escape-stack.js'
import { ScopedPortalContent } from '../scoped-portal.js'
import { useControllableState } from '../state/use-controllable-state.js'
import { useOpenState } from '../state/use-open-state.js'
import { useReadableSubmenu } from './use-readable-submenu.js'

const ContextMenuLayerContext = createContext<symbol | null>(null)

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

export type ContextMenuDismissReason = 'escape' | 'outside-press'
export type ContextMenuSide = 'top' | 'right' | 'bottom' | 'left'
export type ContextMenuAlign = 'start' | 'center' | 'end'

type MenuItemBaseProps = Omit<ComponentPropsWithoutRef<'div'>, 'onSelect'>
type MenuCheckboxItemBaseProps = Omit<
  ComponentPropsWithoutRef<'div'>,
  'onSelect' | 'checked' | 'defaultChecked'
>

interface ContextMenuWrapFocusState {
  wrapFocus: boolean
  setWrapFocus: (value: boolean) => void
}

const ContextMenuWrapFocusContext = createContext<ContextMenuWrapFocusState | null>(null)

export interface ContextMenuOverlayRootProps {
  open?: boolean | undefined
  defaultOpen?: boolean | undefined
  onOpenChange?: ((open: boolean) => void) | undefined
  children?: ReactNode
}

export function ContextMenuOverlayRoot({
  open,
  defaultOpen,
  onOpenChange,
  children,
}: ContextMenuOverlayRootProps) {
  const [resolvedOpen, setOpen] = useOpenState({ open, defaultOpen, onOpenChange })
  const close = useCallback(() => setOpen(false), [setOpen])
  const layer = useEscapeLayer(close, resolvedOpen)
  const [wrapFocus, setWrapFocus] = useState(true)
  const [scope, capture] = usePortalScopeState()
  return (
    <ContextMenuLayerContext.Provider value={layer}>
      <PortalScopeProvider scope={scope} capture={capture}>
        <PortalScopeAnchor />
        <ContextMenuWrapFocusContext.Provider value={{ wrapFocus, setWrapFocus }}>
          <EngineContextMenu.Root open={resolvedOpen} onOpenChange={setOpen} modal>
            {children}
          </EngineContextMenu.Root>
        </ContextMenuWrapFocusContext.Provider>
      </PortalScopeProvider>
    </ContextMenuLayerContext.Provider>
  )
}

export interface ContextMenuOverlayTriggerProps extends ComponentPropsWithoutRef<'span'> {
  disabled?: boolean | undefined
}

export const ContextMenuOverlayTrigger = forwardRef<HTMLSpanElement, ContextMenuOverlayTriggerProps>(
  function ContextMenuOverlayTrigger({ disabled, ...props }, ref) {
    const capture = usePortalScopeCapture()
    const mergedRef = useMemo(() => mergeRefs(ref, capture), [ref, capture])
    return <EngineContextMenu.Trigger {...props} ref={mergedRef} disabled={disabled} />
  },
)

export interface ContextMenuOverlayPortalProps {
  container?: Element | DocumentFragment | null | undefined
  children?: ReactNode
}

export function ContextMenuOverlayPortal({ container, children }: ContextMenuOverlayPortalProps) {
  const contextContainer = usePortalContainer()
  return (
    <EngineContextMenu.Portal container={container === undefined ? contextContainer : container}>
      <ScopedPortalContent>{children}</ScopedPortalContent>
    </EngineContextMenu.Portal>
  )
}

export interface ContextMenuOverlayContentProps extends ComponentPropsWithoutRef<'div'> {
  onDismiss?: ((reason: ContextMenuDismissReason) => void) | undefined
}

export const ContextMenuOverlayContent = forwardRef<HTMLDivElement, ContextMenuOverlayContentProps>(
  function ContextMenuOverlayContent({ onDismiss, style, children, ...props }, ref) {
    const wrapFocusState = useContext(ContextMenuWrapFocusContext)
    const layer = useContext(ContextMenuLayerContext)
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
      <EngineContextMenu.Content
        {...props}
        ref={ref}
        style={
          {
            '--x-floating-available-width': 'var(--radix-popper-available-width, 100vw)',
            '--x-menu-available-height': 'var(--radix-popper-available-height, 100vh)',
            ...style,
          } as CSSProperties
        }
        collisionPadding={8}
        loop={wrapFocusState?.wrapFocus ?? true}
        onEscapeKeyDown={(event) => {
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
      </EngineContextMenu.Content>
    )
  },
)

export interface ContextMenuOverlaySubContentProps extends ComponentPropsWithoutRef<'div'> {
  alignment?: 'start' | 'end' | undefined
  offset?: number | undefined
  alignmentOffset?: number | undefined
  keepInView?: boolean | undefined
  viewportPadding?: number | Partial<Record<ContextMenuSide, number>> | undefined
  onDismiss?: ((reason: ContextMenuDismissReason) => void) | undefined
}

export const ContextMenuOverlaySubContent = forwardRef<
  HTMLDivElement,
  ContextMenuOverlaySubContentProps
>(function ContextMenuOverlaySubContent(
  {
    alignment = 'start',
    offset = 0,
    alignmentOffset = 0,
    keepInView = true,
    viewportPadding = 8,
    onDismiss,
    style,
    ...props
  },
  ref,
) {
  const sub = useContext(SubLayerContext)
  const layer = useContext(ContextMenuLayerContext)
  const contentRef = useRef<HTMLDivElement | null>(null)
  const mergedRef = useMemo(() => mergeRefs(ref, contentRef), [ref])
  useReadableSubmenu(contentRef, keepInView, viewportPadding)
  return (
    <EngineContextMenu.SubContent
      {...props}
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
          // The submenu is open but its escape layer has not committed yet.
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
})

export const ContextMenuOverlayGroup = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<'div'>>(
  function ContextMenuOverlayGroup(props, ref) {
    return <EngineContextMenu.Group {...props} ref={ref} />
  },
)

export const ContextMenuOverlayLabel = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<'div'>>(
  function ContextMenuOverlayLabel(props, ref) {
    return <EngineContextMenu.Label {...props} ref={ref} />
  },
)

export const ContextMenuOverlaySeparator = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<'div'>>(
  function ContextMenuOverlaySeparator(props, ref) {
    return <EngineContextMenu.Separator {...props} ref={ref} />
  },
)

export interface ContextMenuOverlaySubProps {
  open?: boolean | undefined
  defaultOpen?: boolean | undefined
  onOpenChange?: ((open: boolean) => void) | undefined
  children?: ReactNode
}

export function ContextMenuOverlaySub({
  open,
  defaultOpen,
  onOpenChange,
  children,
}: ContextMenuOverlaySubProps) {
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
      <EngineContextMenu.Sub open={resolvedOpen} onOpenChange={setOpen}>
        <SubTriggerRefContext.Provider value={triggerRef}>{children}</SubTriggerRefContext.Provider>
      </EngineContextMenu.Sub>
    </SubLayerContext.Provider>
  )
}

export interface ContextMenuOverlayItemProps extends MenuItemBaseProps {
  disabled?: boolean | undefined
  typeaheadText?: string | undefined
  closeOnSelect?: boolean | undefined
  onActivate?: (() => void) | undefined
  render?: ReactElement<Record<string, unknown>> | undefined
}

export const ContextMenuOverlayItem = forwardRef<HTMLDivElement, ContextMenuOverlayItemProps>(
  function ContextMenuOverlayItem(
    { render, disabled, typeaheadText, closeOnSelect, onActivate, children, ...props },
    ref,
  ) {
    if (render !== undefined) {
      return (
        <EngineContextMenu.Item
          asChild
          disabled={disabled}
          textValue={typeaheadText}
          onSelect={(event) => {
            if (closeOnSelect === false) event.preventDefault()
            onActivate?.()
          }}
        >
          {render}
        </EngineContextMenu.Item>
      )
    }
    return (
      <EngineContextMenu.Item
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
      </EngineContextMenu.Item>
    )
  },
)

export interface ContextMenuOverlayCheckboxItemProps extends MenuCheckboxItemBaseProps {
  checked?: boolean | 'indeterminate' | undefined
  defaultChecked?: boolean | 'indeterminate' | undefined
  onCheckedChange?: ((checked: boolean) => void) | undefined
  disabled?: boolean | undefined
  typeaheadText?: string | undefined
}

export const ContextMenuOverlayCheckboxItem = forwardRef<
  HTMLDivElement,
  ContextMenuOverlayCheckboxItemProps
>(function ContextMenuOverlayCheckboxItem(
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
    <EngineContextMenu.CheckboxItem
      {...props}
      ref={ref}
      checked={resolvedChecked}
      onCheckedChange={setChecked}
      onSelect={(event) => event.preventDefault()}
      disabled={disabled}
      textValue={typeaheadText}
    />
  )
})

export interface ContextMenuOverlayRadioGroupProps extends ComponentPropsWithoutRef<'div'> {
  value?: string | undefined
  defaultValue?: string | undefined
  onValueChange?: ((value: string) => void) | undefined
  wrapFocus?: boolean | undefined
}

export const ContextMenuOverlayRadioGroup = forwardRef<
  HTMLDivElement,
  ContextMenuOverlayRadioGroupProps
>(function ContextMenuOverlayRadioGroup(
  { value, defaultValue, onValueChange, wrapFocus, ...props },
  ref,
) {
  const [resolvedValue, setValue] = useControllableState<string>({
    value,
    defaultValue: defaultValue ?? '',
    onChange: onValueChange,
  })
  const wrapFocusState = useContext(ContextMenuWrapFocusContext)
  const setWrapFocus = wrapFocusState?.setWrapFocus
  useEffect(() => {
    if (wrapFocus === undefined || setWrapFocus === undefined) return
    setWrapFocus(wrapFocus)
  }, [wrapFocus, setWrapFocus])
  return (
    <EngineContextMenu.RadioGroup
      {...props}
      ref={ref}
      value={resolvedValue}
      onValueChange={setValue}
    />
  )
})

export interface ContextMenuOverlayRadioItemProps extends MenuItemBaseProps {
  value: string
  disabled?: boolean | undefined
  typeaheadText?: string | undefined
}

export const ContextMenuOverlayRadioItem = forwardRef<HTMLDivElement, ContextMenuOverlayRadioItemProps>(
  function ContextMenuOverlayRadioItem({ value, disabled, typeaheadText, ...props }, ref) {
    return (
      <EngineContextMenu.RadioItem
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

export interface ContextMenuOverlaySubTriggerProps extends MenuItemBaseProps {
  disabled?: boolean | undefined
  typeaheadText?: string | undefined
  render?: ReactElement<Record<string, unknown>> | undefined
}

export const ContextMenuOverlaySubTrigger = forwardRef<
  HTMLDivElement,
  ContextMenuOverlaySubTriggerProps
>(function ContextMenuOverlaySubTrigger({ render, disabled, typeaheadText, children, ...props }, ref) {
  const triggerRef = useContext(SubTriggerRefContext)
  const mergedRef = useMemo(() => mergeRefs(ref, triggerRef ?? undefined), [ref, triggerRef])
  if (render !== undefined) {
    return (
      <EngineContextMenu.SubTrigger asChild ref={mergedRef} disabled={disabled} textValue={typeaheadText}>
        {render}
      </EngineContextMenu.SubTrigger>
    )
  }
  return (
    <EngineContextMenu.SubTrigger
      {...props}
      ref={mergedRef}
      disabled={disabled}
      textValue={typeaheadText}
    >
      {children}
    </EngineContextMenu.SubTrigger>
  )
})

export const ContextMenuOverlayItemIndicator = forwardRef<
  HTMLSpanElement,
  ComponentPropsWithoutRef<'span'>
>(function ContextMenuOverlayItemIndicator(props, ref) {
  return <EngineContextMenu.ItemIndicator forceMount {...props} ref={ref} />
})
