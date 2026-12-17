import { useEffect, useRef, useState } from 'react'
import { Button, Checkbox, Input, Switch } from '@xunserver/xui'
import type { Lang } from '../../router'
import { guideCopy } from './guide-copy'

export type Density = 'compact' | 'default' | 'comfortable'

export function DensitySample({
  density,
  label,
  lang,
}: {
  density: Density
  label: string
  lang: Lang
}) {
  const theming = guideCopy[lang].theming
  const buttonRef = useRef<HTMLButtonElement>(null)
  const [measure, setMeasure] = useState<{ height: string; token: string } | null>(null)

  useEffect(() => {
    const button = buttonRef.current
    if (button === null) return
    const update = () => {
      const height = button.getBoundingClientRect().height
      const token = getComputedStyle(button).getPropertyValue('--x-control-height-sm').trim()
      setMeasure({
        height: `${Math.round(height * 100) / 100}px`,
        token,
      })
    }
    update()
    const frame = window.requestAnimationFrame(update)
    return () => window.cancelAnimationFrame(frame)
  }, [])

  return (
    <div
      className="docs-density-sample x-density-sample"
      data-x-density={density}
      data-testid={`density-${density}`}
      data-x-default={density === 'default' ? 'true' : 'false'}
    >
      <div className="x-density-sample-head">
        <span className="docs-preview-label x-preview-label">{label}</span>
        {density === 'default' ? (
          <span className="x-density-default-tag">{theming.defaultDensityTag}</span>
        ) : null}
      </div>
      <p
        className="x-density-measure"
        data-testid={`density-height-${density}`}
        data-x-measured={measure === null ? 'false' : 'true'}
      >
        {measure === null
          ? '…'
          : `${measure.height} · ${theming.measuredLabel} · --x-control-height-sm: ${measure.token}`}
      </p>
      <div className="docs-preview-row x-preview-row">
        <Button ref={buttonRef} variant="primary" size="sm">
          {theming.samplePrimary}
        </Button>
        <Input aria-label={`${label} ${theming.sampleField}`} defaultValue={theming.sampleValue} />
      </div>
      <div className="x-theme-form-row x-theme-form-row--choices">
        <Checkbox aria-label={`${label} ${theming.sampleCheck}`} defaultChecked />
        <span>{theming.sampleCheck}</span>
        <Switch aria-label={`${label} ${theming.sampleSwitch}`} defaultChecked />
        <span>{theming.sampleSwitch}</span>
      </div>
    </div>
  )
}
