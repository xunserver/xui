'use client'

import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import {
  SelectContent as InternalSelectContent,
  SelectItem as InternalSelectItem,
  SelectRoot as InternalSelectRoot,
  SelectTrigger as InternalSelectTrigger,
  SelectValue as InternalSelectValue,
  type SelectAlign,
  type SelectSide,
} from '../internal/controls/select.js'
import { useFieldContext } from '../field/field-context.js'

export type { SelectAlign, SelectSide }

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
  disabled,
  required,
  ...props
}: SelectRootProps) {
  const field = useFieldContext()
  return (
    <InternalSelectRoot
      {...props}
      disabled={disabled ?? field?.disabled}
      required={required ?? field?.required}
    />
  )
}

function joinClassNames(...values: Array<string | undefined>): string {
  return values.filter((value): value is string => Boolean(value)).join(' ')
}

function isInvalidValue(value: SelectTriggerProps['aria-invalid']): boolean {
  return value === true || value === 'true'
}

export interface SelectTriggerProps extends ComponentPropsWithoutRef<'button'> {}

export const SelectTrigger = forwardRef<HTMLButtonElement, SelectTriggerProps>(
  function SelectTrigger(
    {
      className,
      id,
      'aria-invalid': ariaInvalid,
      'aria-describedby': ariaDescribedBy,
      type = 'button',
      ...props
    },
    ref,
  ) {
    const field = useFieldContext()
    const resolvedId = field ? field.controlId : id
    const resolvedInvalid = ariaInvalid ?? (field?.invalid ? true : undefined)
    const invalid = isInvalidValue(resolvedInvalid)

    const describedBy = [
      field?.hasDescription ? field.descriptionId : undefined,
      invalid && field?.hasError ? field.errorId : undefined,
      ariaDescribedBy,
    ]
      .filter((value): value is string => Boolean(value))
      .join(' ')

    return (
      <InternalSelectTrigger
        {...props}
        ref={ref}
        id={resolvedId}
        type={type}
        aria-invalid={resolvedInvalid}
        aria-describedby={describedBy === '' ? undefined : describedBy}
        className={joinClassNames('xui-select-trigger', className)}
        data-invalid={invalid ? '' : undefined}
      />
    )
  },
)

export interface SelectValueProps extends Omit<ComponentPropsWithoutRef<'span'>, 'placeholder'> {
  placeholder?: ReactNode
}

export const SelectValue = forwardRef<HTMLSpanElement, SelectValueProps>(
  function SelectValue({ className, ...props }, ref) {
    return (
      <span className={joinClassNames('xui-select-value', className)}>
        <InternalSelectValue {...props} ref={ref} />
      </span>
    )
  },
)

export interface SelectContentProps extends ComponentPropsWithoutRef<'div'> {
  side?: SelectSide | undefined
  distance?: number | undefined
  align?: SelectAlign | undefined
  alignmentOffset?: number | undefined
  keepInView?: boolean | undefined
  viewportPadding?: number | Partial<Record<SelectSide, number>> | undefined
}

export const SelectContent = forwardRef<HTMLDivElement, SelectContentProps>(
  function SelectContent(
    {
      className,
      distance,
      alignmentOffset,
      keepInView = true,
      viewportPadding = 8,
      ...props
    },
    ref,
  ) {
    return (
      <InternalSelectContent
        {...props}
        ref={ref}
        sideOffset={distance}
        alignOffset={alignmentOffset}
        avoidCollisions={keepInView}
        collisionPadding={viewportPadding}
        className={joinClassNames('xui-select-content', className)}
      />
    )
  },
)

export interface SelectItemProps extends Omit<ComponentPropsWithoutRef<'div'>, 'value'> {
  value: string
  textValue?: string | undefined
}

export const SelectItem = forwardRef<HTMLDivElement, SelectItemProps>(
  function SelectItem({ className, ...props }, ref) {
    return (
      <InternalSelectItem
        {...props}
        ref={ref}
        className={joinClassNames('xui-select-item', className)}
      />
    )
  },
)
