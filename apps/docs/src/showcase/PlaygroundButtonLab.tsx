import { useState } from 'react'
import { Button, Checkbox, type ButtonSize, type ButtonVariant } from '@xunserver/xui'

export interface PlaygroundButtonLabLabels {
  action: string
  variantsLabel: string
  sizesLabel: string
  disabled: string
  loading: string
  previewLabel: string
  codeLabel: string
}

const defaultLabels: PlaygroundButtonLabLabels = {
  action: 'Save changes',
  variantsLabel: 'Variant',
  sizesLabel: 'Size',
  disabled: 'Disabled',
  loading: 'Loading',
  previewLabel: 'Button preview',
  codeLabel: 'Current config code',
}

const VARIANTS: readonly ButtonVariant[] = ['primary', 'secondary', 'outline', 'ghost', 'danger']
const SIZES: readonly ButtonSize[] = ['xs', 'sm', 'md', 'lg']

export function PlaygroundButtonLab({
  labels = defaultLabels,
}: {
  labels?: PlaygroundButtonLabLabels
}) {
  const t = labels
  const [variant, setVariant] = useState<ButtonVariant>('primary')
  const [size, setSize] = useState<ButtonSize>('md')
  const [disabled, setDisabled] = useState(false)
  const [loading, setLoading] = useState(false)

  const props = [
    `variant="${variant}"`,
    `size="${size}"`,
    disabled ? 'disabled' : '',
    loading ? 'loading' : '',
  ]
    .filter((value) => value.length > 0)
    .join(' ')

  const code = `import { Button } from '@xunserver/xui'

export function Example() {
  return <Button ${props}>${t.action}</Button>
}`

  return (
    <div className="x-playground-button-lab">
      <div className="x-playground-controls">
        <div className="x-playground-control-group" role="group" aria-label={t.variantsLabel}>
          <span className="x-playground-control-label">{t.variantsLabel}</span>
          <div className="x-playground-control-options">
            {VARIANTS.map((value) => (
              <Button
                key={value}
                size="xs"
                variant={variant === value ? 'secondary' : 'outline'}
                aria-pressed={variant === value}
                data-testid={`b03-button-variant-${value}`}
                onClick={() => setVariant(value)}
              >
                {value}
              </Button>
            ))}
          </div>
        </div>
        <div className="x-playground-control-group" role="group" aria-label={t.sizesLabel}>
          <span className="x-playground-control-label">{t.sizesLabel}</span>
          <div className="x-playground-control-options">
            {SIZES.map((value) => (
              <Button
                key={value}
                size="xs"
                variant={size === value ? 'secondary' : 'outline'}
                aria-pressed={size === value}
                data-testid={`b03-button-size-${value}`}
                onClick={() => setSize(value)}
              >
                {value}
              </Button>
            ))}
          </div>
        </div>
        <div className="x-playground-control-group x-playground-control-group--inline">
          <label className="x-playground-check">
            <Checkbox
              checked={disabled}
              onCheckedChange={(checked) => setDisabled(checked === true)}
              data-testid="b03-button-disabled"
              aria-label={t.disabled}
            />
            <span>{t.disabled}</span>
          </label>
          <label className="x-playground-check">
            <Checkbox
              checked={loading}
              onCheckedChange={(checked) => setLoading(checked === true)}
              data-testid="b03-button-loading"
              aria-label={t.loading}
            />
            <span>{t.loading}</span>
          </label>
        </div>
      </div>
      <div className="x-playground-preview" aria-label={t.previewLabel}>
        <Button
          data-testid="b03-button-preview"
          variant={variant}
          size={size}
          disabled={disabled}
          loading={loading}
        >
          {t.action}
        </Button>
      </div>
      <pre
        className="x-playground-code"
        tabIndex={0}
        aria-label={t.codeLabel}
        data-testid="b03-button-code"
      >
        <code>{code}</code>
      </pre>
    </div>
  )
}
