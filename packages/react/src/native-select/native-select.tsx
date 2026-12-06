'use client'

import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { useFieldContext } from '../field/field-context.js'

export interface NativeSelectProps extends Omit<ComponentPropsWithoutRef<'select'>, 'multiple'> {}

function joinClassNames(...values: Array<string | undefined>): string {
  return values.filter((value): value is string => Boolean(value)).join(' ')
}

function isInvalidValue(value: NativeSelectProps['aria-invalid']): boolean {
  return value === true || value === 'true'
}

export const NativeSelect = forwardRef<HTMLSelectElement, NativeSelectProps>(
  function NativeSelect(
    {
      className,
      id,
      required,
      disabled,
      'aria-invalid': ariaInvalid,
      'aria-describedby': ariaDescribedBy,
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
      <select
        {...rest}
        ref={ref}
        id={resolvedId}
        required={resolvedRequired}
        disabled={resolvedDisabled}
        aria-invalid={resolvedInvalid}
        aria-describedby={describedBy === '' ? undefined : describedBy}
        className={joinClassNames('xui-native-select', className)}
        data-invalid={invalid ? '' : undefined}
        data-disabled={resolvedDisabled ? '' : undefined}
      />
    )
  },
)
