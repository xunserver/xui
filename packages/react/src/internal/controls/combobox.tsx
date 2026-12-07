'use client'

import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ComponentProps,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from 'react'
import { mergeRefs } from '../composition/merge-refs.js'
import { claimEscape, useEscapeLayer } from '../escape-stack.js'
import { usePortalContainer } from '../context/portal-container.js'
import {
  PortalScopeAnchor,
  PortalScopeProvider,
  portalScopeAttributes,
  usePortalScope,
  usePortalScopeCapture,
  usePortalScopeState,
} from '../context/portal-scope.js'
import { EngineCombobox } from '../engine/adapter.js'
import { useControllableState } from '../state/use-controllable-state.js'
import { useOpenState } from '../state/use-open-state.js'
import { useValueState } from '../state/use-value-state.js'

type EngineInputProps = ComponentProps<typeof EngineCombobox.Combobox>
type EnginePopoverProps = ComponentProps<typeof EngineCombobox.ComboboxPopover>
type EngineItemProps = ComponentProps<typeof EngineCombobox.ComboboxItem>

export interface ComboboxRootProps {
  disabled?: boolean | undefined
  value?: string | undefined
  defaultValue?: string | undefined
  onValueChange?: ((value: string) => void) | undefined
  inputValue?: string | undefined
  defaultInputValue?: string | undefined
  onInputValueChange?: ((value: string) => void) | undefined
  open?: boolean | undefined
  defaultOpen?: boolean | undefined
  onOpenChange?: ((open: boolean) => void) | undefined
  name?: string | undefined
  form?: string | undefined
  children?: ReactNode
}

const ComboboxDisabledContext = createContext(false)
const ComboboxLayerContext = createContext<symbol | null>(null)
const ComboboxOpenContext = createContext(false)

export function ComboboxRoot({
  disabled = false,
  value,
  defaultValue,
  onValueChange,
  inputValue,
  defaultInputValue,
  onInputValueChange,
  open,
  defaultOpen,
  onOpenChange,
  name,
  form,
  children,
}: ComboboxRootProps) {
  const [selectedValue, setSelectedValue] = useValueState({
    value,
    defaultValue: defaultValue ?? '',
    onValueChange,
  })
  const [resolvedInputValue, setInputValue] = useControllableState({
    value: inputValue,
    defaultValue: defaultInputValue ?? '',
    onChange: onInputValueChange,
  })
  const [resolvedOpen, setOpen] = useOpenState({ open, defaultOpen, onOpenChange })
  const close = useCallback(() => setOpen(false), [setOpen])
  const layer = useEscapeLayer(close, resolvedOpen)
  const [scope, capture] = usePortalScopeState()

  return (
    <ComboboxDisabledContext.Provider value={disabled}>
    <ComboboxLayerContext.Provider value={layer}>
    <ComboboxOpenContext.Provider value={resolvedOpen}>
    <PortalScopeProvider scope={scope} capture={capture}>
      <PortalScopeAnchor />
      <EngineCombobox.ComboboxProvider
        selectedValue={selectedValue}
        setSelectedValue={setSelectedValue}
        inputValue={resolvedInputValue}
        setInputValue={setInputValue}
        open={resolvedOpen}
        setOpen={setOpen}
      >
        {children}
        {name === undefined ? null : (
          <input
            type="hidden"
            name={name}
            form={form}
            value={selectedValue}
            readOnly
            disabled={disabled || undefined}
          />
        )}
      </EngineCombobox.ComboboxProvider>
    </PortalScopeProvider>
    </ComboboxOpenContext.Provider>
    </ComboboxLayerContext.Provider>
    </ComboboxDisabledContext.Provider>
  )
}

export interface ComboboxInputProps
  extends Omit<ComponentPropsWithoutRef<'input'>, 'value' | 'defaultValue' | 'onChange'> {}

export const ComboboxInput = forwardRef<HTMLInputElement, ComboboxInputProps>(
  function ComboboxInput(props, ref) {
    const disabled = useContext(ComboboxDisabledContext)
    const layer = useContext(ComboboxLayerContext)
    const open = useContext(ComboboxOpenContext)
    const capture = usePortalScopeCapture()
    const mergedRef = useMemo(() => mergeRefs(ref, capture), [ref, capture])
    const { name: _name, onKeyDown, ...rest } = props
    void _name
    return (
      <EngineCombobox.Combobox
        {...(rest as unknown as EngineInputProps)}
        {...((disabled || rest.disabled) ? { disabled: true } : {})}
        ref={mergedRef}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          if (event.key === 'Escape' && open && layer !== null) {
            claimEscape(layer, event.nativeEvent)
          }
        }}
      />
    )
  },
)

export interface ComboboxContentProps extends ComponentPropsWithoutRef<'div'> {}

export const ComboboxContent = forwardRef<HTMLDivElement, ComboboxContentProps>(
  function ComboboxContent({ children, ...props }, ref) {
    const scope = usePortalScope()
    const container = usePortalContainer()
    const [scopeHost, setScopeHost] = useState<HTMLDivElement | null>(null)
    const modalContainer =
      container !== undefined && container !== null && container.nodeType === 1
        ? (container as HTMLElement)
        : null
    useEffect(() => {
      if (modalContainer !== null) return undefined
      const element = document.createElement('div')
      element.style.display = 'contents'
      for (const [name, value] of Object.entries(portalScopeAttributes(scope))) {
        if (value !== undefined) element.setAttribute(name, String(value))
      }
      document.body.append(element)
      setScopeHost(element)
      return () => {
        element.remove()
        setScopeHost(null)
      }
    }, [modalContainer, scope])
    const portalElement = modalContainer ?? scopeHost ?? undefined
    const keepsLocalScope = modalContainer === null && scopeHost === null
    return (
      <EngineCombobox.ComboboxPopover
        {...(props as unknown as EnginePopoverProps)}
        portal
        {...(portalElement !== undefined ? { portalElement } : {})}
        {...(modalContainer !== null ? { fixed: true } : {})}
        {...(keepsLocalScope ? portalScopeAttributes(scope) : {})}
        ref={ref}
      >
        {children}
      </EngineCombobox.ComboboxPopover>
    )
  },
)

export interface ComboboxItemProps extends Omit<ComponentPropsWithoutRef<'div'>, 'value'> {
  value: string
}

export const ComboboxItem = forwardRef<HTMLDivElement, ComboboxItemProps>(
  function ComboboxItem(props, ref) {
    return (
      <EngineCombobox.ComboboxItem {...(props as unknown as EngineItemProps)} ref={ref} />
    )
  },
)
