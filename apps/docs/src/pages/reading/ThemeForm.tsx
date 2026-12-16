import { Button, Checkbox, Field, Input, NativeSelect, Switch } from '@xunserver/xui'
import type { Lang } from '../../router'
import { guideCopy } from './guide-copy'

export function ThemeForm({ lang }: { lang: Lang }) {
  const theming = guideCopy[lang].theming
  return (
    <div className="x-theme-form">
      <div className="x-theme-form-row">
        <Button variant="primary" size="sm">
          {theming.samplePrimary}
        </Button>
        <Button variant="outline" size="sm">
          {theming.sampleSecondary}
        </Button>
      </div>
      <Field.Root>
        <Field.Label>{theming.sampleField}</Field.Label>
        <Input defaultValue={theming.sampleValue} />
      </Field.Root>
      <Field.Root>
        <Field.Label>{theming.sampleVenue}</Field.Label>
        <NativeSelect aria-label={theming.sampleVenue} defaultValue="nasdaq">
          <option value="nasdaq">{theming.sampleSelect}</option>
          <option value="nyse">NYSE</option>
        </NativeSelect>
      </Field.Root>
      <div className="x-theme-form-row x-theme-form-row--choices">
        <Checkbox aria-label={theming.sampleCheck} defaultChecked />
        <span>{theming.sampleCheck}</span>
        <Switch aria-label={theming.sampleSwitch} defaultChecked />
        <span>{theming.sampleSwitch}</span>
      </div>
    </div>
  )
}
