'use client'

import {
  Children,
  forwardRef,
  isValidElement,
  useId,
  useMemo,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from 'react'
import { FieldContext, useFieldPart, type FieldContextValue } from './field-context.js'

function joinClassNames(...values: Array<string | undefined>): string {
  return values.filter((value): value is string => Boolean(value)).join(' ')
}

function containsType(children: ReactNode, type: unknown): boolean {
  return Children.toArray(children).some(
    (child) => isValidElement(child) && child.type === type,
  )
}

export interface FieldRootProps extends ComponentPropsWithoutRef<'div'> {
  invalid?: boolean | undefined
  required?: boolean | undefined
  disabled?: boolean | undefined
  group?: boolean | undefined
  controlId?: string | undefined
  hasDescription?: boolean | undefined
  hasError?: boolean | undefined
}

export const FieldRoot = forwardRef<HTMLDivElement, FieldRootProps>(function FieldRoot(
  {
    invalid = false,
    required = false,
    disabled = false,
    group = false,
    controlId,
    hasDescription: hasDescriptionProp,
    hasError: hasErrorProp,
    className,
    children,
    ...props
  },
  ref,
) {
  const reactId = useId()
  const resolvedControlId = controlId ?? `${reactId}-control`
  const labelId = `${reactId}-label`
  const descriptionId = `${reactId}-description`
  const errorId = `${reactId}-error`

  // Direct children are detected for Client Component composition. Server
  // Components receive their children as client references, so they pass
  // hasDescription/hasError explicitly.
  const detectedDescription = containsType(children, FieldDescription)
  const detectedError = containsType(children, FieldError)
  const hasDescription = hasDescriptionProp ?? detectedDescription
  const hasError = hasErrorProp ?? detectedError

  const value = useMemo<FieldContextValue>(
    () => ({
      controlId: resolvedControlId,
      labelId,
      descriptionId,
      errorId,
      invalid,
      required,
      disabled,
      group,
      hasDescription,
      hasError,
    }),
    [
      resolvedControlId,
      labelId,
      descriptionId,
      errorId,
      invalid,
      required,
      disabled,
      group,
      hasDescription,
      hasError,
    ],
  )

  return (
    <FieldContext.Provider value={value}>
      <div
        {...props}
        ref={ref}
        className={joinClassNames('x-field', className)}
        data-invalid={invalid ? '' : undefined}
        data-required={required ? '' : undefined}
        data-disabled={disabled ? '' : undefined}
        data-group={group ? '' : undefined}
      >
        {children}
      </div>
    </FieldContext.Provider>
  )
})

export interface FieldLabelProps extends ComponentPropsWithoutRef<'label'> {}

export const FieldLabel = forwardRef<HTMLLabelElement, FieldLabelProps>(function FieldLabel(
  { className, htmlFor, id, children, ...props },
  ref,
) {
  const field = useFieldPart('Field.Label')
  return (
    <label
      {...props}
      ref={ref}
      id={id ?? field.labelId}
      htmlFor={field.group ? undefined : (htmlFor ?? field.controlId)}
      className={joinClassNames('x-field-label', className)}
      data-disabled={field.disabled ? '' : undefined}
      data-required={field.required ? '' : undefined}
    >
      {children}
    </label>
  )
})

export interface FieldDescriptionProps extends ComponentPropsWithoutRef<'div'> {}

export const FieldDescription = forwardRef<HTMLDivElement, FieldDescriptionProps>(
  function FieldDescription({ className, id, children, ...props }, ref) {
    const field = useFieldPart('Field.Description')
    return (
      <div
        {...props}
        ref={ref}
        id={id ?? field.descriptionId}
        className={joinClassNames('x-field-description', className)}
      >
        {children}
      </div>
    )
  },
)

export interface FieldErrorProps extends ComponentPropsWithoutRef<'div'> {}

export const FieldError = forwardRef<HTMLDivElement, FieldErrorProps>(function FieldError(
  { className, id, children, ...props },
  ref,
) {
  const field = useFieldPart('Field.Error')
  if (!field.invalid) return null
  return (
    <div
      {...props}
      ref={ref}
      id={id ?? field.errorId}
      className={joinClassNames('x-field-error', className)}
      data-invalid=""
    >
      {children}
    </div>
  )
})
