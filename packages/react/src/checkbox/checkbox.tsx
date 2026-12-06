'use client'

import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import {
  CheckboxIndicator,
  CheckboxRoot,
} from '../internal/controls/checkbox.js'
import { useFieldContext } from '../field/field-context.js'

export type CheckboxState = boolean | 'indeterminate'

export interface CheckboxProps
  extends Omit<
    ComponentPropsWithoutRef<'button'>,
    'checked' | 'defaultChecked' | 'onChange' | 'children'
  > {
  checked?: CheckboxState | undefined
  defaultChecked?: CheckboxState | undefined
  onCheckedChange?: ((checked: CheckboxState) => void) | undefined
  required?: boolean | undefined
  name?: string | undefined
  form?: string | undefined
  value?: string | undefined
}

function joinClassNames(...values: Array<string | undefined>): string {
  return values.filter((value): value is string => Boolean(value)).join(' ')
}

function isInvalidValue(value: CheckboxProps['aria-invalid']): boolean {
  return value === true || value === 'true'
}

export const Checkbox = forwardRef<HTMLButtonElement, CheckboxProps>(function Checkbox(
  {
    className,
    id,
    required,
    disabled,
    'aria-invalid': ariaInvalid,
    'aria-describedby': ariaDescribedBy,
    checked,
    defaultChecked,
    onCheckedChange,
    ...rest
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
    <CheckboxRoot
      {...rest}
      ref={ref}
      id={resolvedId}
      required={resolvedRequired}
      disabled={resolvedDisabled}
      aria-required={resolvedRequired ? true : undefined}
      aria-invalid={resolvedInvalid}
      aria-describedby={describedBy === '' ? undefined : describedBy}
      checked={checked}
      defaultChecked={defaultChecked}
      onCheckedChange={onCheckedChange}
      className={joinClassNames('xui-checkbox', className)}
      data-invalid={invalid ? '' : undefined}
      data-disabled={resolvedDisabled ? '' : undefined}
    >
      <CheckboxIndicator className="xui-checkbox-indicator" aria-hidden="true" />
    </CheckboxRoot>
  )
})
