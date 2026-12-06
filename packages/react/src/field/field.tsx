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
  controlId?: string | undefined
}

export const FieldRoot = forwardRef<HTMLDivElement, FieldRootProps>(function FieldRoot(
  {
    invalid = false,
    required = false,
    disabled = false,
    controlId,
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

  // Presence is part of the rendered tree, not client registration, so the
  // first SSR paint already carries the correct aria-describedby value.
  const hasDescription = containsType(children, FieldDescription)
  const hasError = containsType(children, FieldError)

  const value = useMemo<FieldContextValue>(
    () => ({
      controlId: resolvedControlId,
      labelId,
      descriptionId,
      errorId,
      invalid,
      required,
      disabled,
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
      hasDescription,
      hasError,
    ],
  )

  return (
    <FieldContext.Provider value={value}>
      <div
        {...props}
        ref={ref}
        className={joinClassNames('xui-field', className)}
        data-invalid={invalid ? '' : undefined}
        data-required={required ? '' : undefined}
        data-disabled={disabled ? '' : undefined}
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
      htmlFor={htmlFor ?? field.controlId}
      className={joinClassNames('xui-field-label', className)}
      data-disabled={field.disabled ? '' : undefined}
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
        className={joinClassNames('xui-field-description', className)}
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
      className={joinClassNames('xui-field-error', className)}
      data-invalid=""
    >
      {children}
    </div>
  )
})
