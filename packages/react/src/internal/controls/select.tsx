'use client'

import { forwardRef, useMemo, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import { mergeRefs } from '../composition/merge-refs.js'
import { usePortalContainer } from '../context/portal-container.js'
import {
  PortalScopeAnchor,
  PortalScopeProvider,
  portalScopeAttributes,
  usePortalScope,
  usePortalScopeCapture,
  usePortalScopeState,
} from '../context/portal-scope.js'
import { EngineSelect } from '../engine/adapter.js'

export type SelectSide = 'top' | 'right' | 'bottom' | 'left'
export type SelectAlign = 'start' | 'center' | 'end'

export interface SelectRootProps {
  value?: string | undefined
  defaultValue?: string | undefined
  onValueChange?: ((value: string) => void) | undefined
  open?: boolean | undefined
  defaultOpen?: boolean | undefined
  onOpenChange?: ((open: boolean) => void) | undefined
  disabled?: boolean | undefined
  required?: boolean | undefined
  name?: string | undefined
  form?: string | undefined
  children?: ReactNode
}

export function SelectRoot({
  value,
  defaultValue,
  onValueChange,
  open,
  defaultOpen,
  onOpenChange,
  disabled,
  required,
  name,
  form,
  children,
}: SelectRootProps) {
  const [scope, capture] = usePortalScopeState()
  return (
    <PortalScopeProvider scope={scope} capture={capture}>
      <PortalScopeAnchor />
      <EngineSelect.Root
        value={value}
        defaultValue={defaultValue}
        onValueChange={onValueChange}
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={onOpenChange}
        disabled={disabled}
        required={required}
        name={name}
        form={form}
      >
        {children}
      </EngineSelect.Root>
    </PortalScopeProvider>
  )
}

export const SelectTrigger = forwardRef<
  HTMLButtonElement,
  ComponentPropsWithoutRef<'button'>
>(function SelectTrigger(props, ref) {
  const capture = usePortalScopeCapture()
  const mergedRef = useMemo(() => mergeRefs(ref, capture), [ref, capture])
  return <EngineSelect.Trigger {...props} ref={mergedRef} />
})

export interface SelectValueProps extends Omit<ComponentPropsWithoutRef<'span'>, 'placeholder'> {
  placeholder?: ReactNode
}

export const SelectValue = forwardRef<HTMLSpanElement, SelectValueProps>(
  function SelectValue({ placeholder, ...props }, ref) {
    return <EngineSelect.Value {...props} ref={ref} placeholder={placeholder} />
  },
)

export interface SelectContentProps extends ComponentPropsWithoutRef<'div'> {
  side?: SelectSide | undefined
  sideOffset?: number | undefined
  align?: SelectAlign | undefined
  alignOffset?: number | undefined
  avoidCollisions?: boolean | undefined
  collisionPadding?: number | Partial<Record<SelectSide, number>> | undefined
}

export const SelectContent = forwardRef<HTMLDivElement, SelectContentProps>(
  function SelectContent(
    {
      className,
      side = 'bottom',
      sideOffset = 4,
      align = 'center',
      alignOffset,
      avoidCollisions,
      collisionPadding,
      children,
      ...props
    },
    ref,
  ) {
    const container = usePortalContainer()
    const scope = usePortalScope()
    return (
      <EngineSelect.Portal container={container === undefined ? undefined : container}>
        <EngineSelect.Content
          {...props}
          {...portalScopeAttributes(scope)}
          ref={ref}
          position="popper"
          side={side}
          sideOffset={sideOffset}
          align={align}
          alignOffset={alignOffset}
          avoidCollisions={avoidCollisions}
          collisionPadding={collisionPadding}
          className={className}
        >
          <EngineSelect.Viewport className="xui-select-viewport">{children}</EngineSelect.Viewport>
        </EngineSelect.Content>
      </EngineSelect.Portal>
    )
  },
)

export interface SelectItemProps extends Omit<ComponentPropsWithoutRef<'div'>, 'value'> {
  value: string
  textValue?: string | undefined
}

export const SelectItem = forwardRef<HTMLDivElement, SelectItemProps>(
  function SelectItem({ children, ...props }, ref) {
    return (
      <EngineSelect.Item {...props} ref={ref}>
        <EngineSelect.ItemText>{children}</EngineSelect.ItemText>
        <EngineSelect.ItemIndicator className="xui-select-item-indicator" aria-hidden="true">
          ✓
        </EngineSelect.ItemIndicator>
      </EngineSelect.Item>
    )
  },
)
