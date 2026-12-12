import { Field, Textarea } from '@xunserver/xui'

export default function TextareaStates() {
  return (
    <div data-testid="example-textarea-states" style={{ display: 'grid', gap: 12, maxWidth: 340 }}>
      <Textarea aria-label="Disabled note" disabled defaultValue="Disabled" rows={2} />
      <Textarea aria-label="Read-only note" readOnly defaultValue="Read only" rows={2} />
      <Field.Root invalid hasError>
        <Field.Label>Invalid note</Field.Label>
        <Textarea defaultValue="Short" rows={2} required />
        <Field.Error>Use at least twenty characters.</Field.Error>
      </Field.Root>
    </div>
  )
}
