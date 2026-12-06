'use client'

import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { SwitchRoot, SwitchThumb } from '../internal/controls/switch.js'
import { useFieldContext } from '../field/field-context.js'

export interface SwitchProps
  extends Omit<
    ComponentPropsWithoutRef<'button'>,
    'checked' | 'defaultChecked' | 'onChange' | 'children'
  > {
  checked?: boolean | undefined
  defaultChecked?: boolean | undefined
  onCheckedChange?: ((checked: boolean) => void) | undefined
  required?: boolean | undefined
  name?: string | undefined
  form?: string | undefined
  value?: string | undefined
}

function joinClassNames(...values: Array<string | undefined>): string {
  return values.filter((value): value is string => Boolean(value)).join(' ')
}

function isInvalidValue(value: SwitchProps['aria-invalid']): boolean {
  return value === true || value === 'true'
}

export const Switch = forwardRef<HTMLButtonElement, SwitchProps>(function Switch(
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
    <SwitchRoot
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
      className={joinClassNames('xui-switch', className)}
      data-invalid={invalid ? '' : undefined}
      data-disabled={resolvedDisabled ? '' : undefined}
    >
      <SwitchThumb className="xui-switch-thumb" />
    </SwitchRoot>
  )
})
