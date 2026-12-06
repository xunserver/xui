'use client'

import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import {
  RadioGroupRoot as InternalRadioGroupRoot,
  RadioIndicator,
  RadioItem,
} from '../internal/controls/radio-group.js'
import { useFieldContext } from '../field/field-context.js'

export type RadioGroupOrientation = 'horizontal' | 'vertical'

export interface RadioGroupProps
  extends Omit<ComponentPropsWithoutRef<'div'>, 'defaultValue' | 'onChange' | 'dir'> {
  value?: string | undefined
  defaultValue?: string | undefined
  onValueChange?: ((value: string) => void) | undefined
  orientation?: RadioGroupOrientation | undefined
  dir?: 'ltr' | 'rtl' | undefined
  required?: boolean | undefined
  disabled?: boolean | undefined
}

function joinClassNames(...values: Array<string | undefined>): string {
  return values.filter((value): value is string => Boolean(value)).join(' ')
}

function isInvalidValue(value: RadioGroupProps['aria-invalid']): boolean {
  return value === true || value === 'true'
}

export const RadioGroup = forwardRef<HTMLDivElement, RadioGroupProps>(function RadioGroup(
  {
    className,
    id,
    required,
    disabled,
    orientation = 'horizontal',
    'aria-invalid': ariaInvalid,
    'aria-describedby': ariaDescribedBy,
    'aria-labelledby': ariaLabelledBy,
    ...rest
  },
  ref,
) {
  const field = useFieldContext()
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
    <InternalRadioGroupRoot
      {...rest}
      ref={ref}
      id={id}
      required={resolvedRequired}
      disabled={resolvedDisabled}
      orientation={orientation}
      aria-invalid={resolvedInvalid}
      aria-labelledby={ariaLabelledBy ?? field?.labelId}
      aria-describedby={describedBy === '' ? undefined : describedBy}
      className={joinClassNames('xui-radio-group', className)}
      data-orientation={orientation}
      data-invalid={invalid ? '' : undefined}
      data-disabled={resolvedDisabled ? '' : undefined}
    />
  )
})

export interface RadioProps extends Omit<ComponentPropsWithoutRef<'button'>, 'value'> {
  value: string
}

export const Radio = forwardRef<HTMLButtonElement, RadioProps>(function Radio(
  { className, children, ...props },
  ref,
) {
  return (
    <label className="xui-radio-field">
      <RadioItem
        {...props}
        ref={ref}
        className={joinClassNames('xui-radio', className)}
      >
        <RadioIndicator className="xui-radio-indicator" aria-hidden="true" />
      </RadioItem>
      {children === undefined ? null : <span className="xui-radio-label">{children}</span>}
    </label>
  )
})
