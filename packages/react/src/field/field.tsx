'use client'

import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useState,
  type ComponentPropsWithoutRef,
} from 'react'
import { FieldContext, useFieldPart, type FieldContextValue } from './field-context.js'

function joinClassNames(...values: Array<string | undefined>): string {
  return values.filter((value): value is string => Boolean(value)).join(' ')
}

export interface FieldRootProps extends ComponentPropsWithoutRef<'div'> {
  invalid?: boolean | undefined
  required?: boolean | undefined
  disabled?: boolean | undefined
  id?: string | undefined
}

export const FieldRoot = forwardRef<HTMLDivElement, FieldRootProps>(function FieldRoot(
  {
    invalid = false,
    required = false,
    disabled = false,
    id,
    className,
    children,
    ...props
  },
  ref,
) {
  const reactId = useId()
  const controlId = id ?? `${reactId}-control`
  const labelId = `${reactId}-label`
  const descriptionId = `${reactId}-description`
  const errorId = `${reactId}-error`

  const [hasDescription, setHasDescription] = useState(false)
  const registerDescription = useCallback(() => {
    setHasDescription(true)
    return () => setHasDescription(false)
  }, [])

  const value = useMemo<FieldContextValue>(
    () => ({
      controlId,
      labelId,
      descriptionId,
      errorId,
      invalid,
      required,
      disabled,
      hasDescription,
      registerDescription,
    }),
    [
      controlId,
      labelId,
      descriptionId,
      errorId,
      invalid,
      required,
      disabled,
      hasDescription,
      registerDescription,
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
    useEffect(() => field.registerDescription(), [field.registerDescription])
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

export const Field = {
  Root: FieldRoot,
  Label: FieldLabel,
  Description: FieldDescription,
  Error: FieldError,
}
