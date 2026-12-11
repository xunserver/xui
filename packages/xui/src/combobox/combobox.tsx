'use client'

import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import {
  ComboboxContent as InternalComboboxContent,
  ComboboxInput as InternalComboboxInput,
  ComboboxItem as InternalComboboxItem,
  ComboboxRoot as InternalComboboxRoot,
} from '../internal/controls/combobox.js'
import { useFieldContext } from '../field/field-context.js'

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

export function ComboboxRoot(props: ComboboxRootProps) {
  return <InternalComboboxRoot {...props} />
}

function joinClassNames(...values: Array<string | undefined>): string {
  return values.filter((value): value is string => Boolean(value)).join(' ')
}

function isInvalidValue(value: ComboboxInputProps['aria-invalid']): boolean {
  return value === true || value === 'true'
}

export interface ComboboxInputProps
  extends Omit<
    ComponentPropsWithoutRef<'input'>,
    'value' | 'defaultValue' | 'onChange' | 'name'
  > {}

export const ComboboxInput = forwardRef<HTMLInputElement, ComboboxInputProps>(
  function ComboboxInput(
    {
      className,
      id,
      required,
      disabled,
      'aria-invalid': ariaInvalid,
      'aria-describedby': ariaDescribedBy,
      ...props
    },
    ref,
  ) {
    const field = useFieldContext()
    const resolvedId = field ? field.controlId : id
    const resolvedRequired = required ?? field?.required
    const resolvedDisabled = disabled ?? field?.disabled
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
      <span className="xui-combobox-field">
        <span className="xui-combobox-icon" aria-hidden="true" />
        <InternalComboboxInput
          {...props}
          ref={ref}
          id={resolvedId}
          required={resolvedRequired}
          disabled={resolvedDisabled}
          aria-invalid={resolvedInvalid}
          aria-describedby={describedBy === '' ? undefined : describedBy}
          className={joinClassNames('xui-combobox-input', className)}
          data-invalid={invalid ? '' : undefined}
          data-disabled={resolvedDisabled ? '' : undefined}
        />
      </span>
    )
  },
)

export interface ComboboxContentProps extends ComponentPropsWithoutRef<'div'> {}

export const ComboboxContent = forwardRef<HTMLDivElement, ComboboxContentProps>(
  function ComboboxContent({ className, ...props }, ref) {
    return (
      <InternalComboboxContent
        {...props}
        ref={ref}
        className={joinClassNames('xui-combobox-content', className)}
      />
    )
  },
)

export interface ComboboxItemProps extends Omit<ComponentPropsWithoutRef<'div'>, 'value'> {
  value: string
}

export const ComboboxItem = forwardRef<HTMLDivElement, ComboboxItemProps>(
  function ComboboxItem({ className, ...props }, ref) {
    return (
      <InternalComboboxItem
        {...props}
        ref={ref}
        className={joinClassNames('xui-combobox-item', className)}
      />
    )
  },
)
