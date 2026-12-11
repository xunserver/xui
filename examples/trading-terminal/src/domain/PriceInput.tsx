import { Field, NumberField } from '@xunserver/xui'

export interface PriceInputProps {
  label: string
  value: string
  onChange: (value: string) => void
  invalid?: boolean | undefined
  disabled?: boolean | undefined
  error?: string | undefined
  testId?: string | undefined
}

export function PriceInput({
  label,
  value,
  onChange,
  invalid = false,
  disabled = false,
  error,
  testId,
}: PriceInputProps) {
  return (
    <Field.Root invalid={invalid} disabled={disabled} hasError={invalid}>
      <Field.Label>{label}</Field.Label>
      <NumberField
        data-testid={testId}
        value={value}
        min="0"
        step="0.01"
        disabled={disabled}
        onChange={(event) => onChange(event.currentTarget.value)}
        aria-invalid={invalid || undefined}
      />
      {invalid ? <Field.Error>{error ?? `${label} is invalid`}</Field.Error> : null}
    </Field.Root>
  )
}
