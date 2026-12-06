'use client'

import { createContext, useContext } from 'react'

export interface FieldContextValue {
  controlId: string
  labelId: string
  descriptionId: string
  errorId: string
  invalid: boolean
  required: boolean
  disabled: boolean
  hasDescription: boolean
  registerDescription: () => () => void
}

export const FieldContext = createContext<FieldContextValue | null>(null)

export function useFieldContext(): FieldContextValue | null {
  return useContext(FieldContext)
}

export function useFieldPart(part: string): FieldContextValue {
  const field = useFieldContext()
  if (field === null) {
    throw new Error(`${part} must be rendered inside Field.Root`)
  }
  return field
}
