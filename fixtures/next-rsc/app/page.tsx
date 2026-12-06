import { Button, Field, Input, VisuallyHidden } from '@xui/react'
import { ComponentProbe } from './ComponentProbe'

export default function Page() {
  return (
    <>
      <h1>XUI next-rsc fixture</h1>
      <VisuallyHidden>Server-rendered screen reader text</VisuallyHidden>
      <Button data-testid="server-button">Server button</Button>
      <Field.Root invalid required hasDescription hasError data-testid="server-field">
        <Field.Label>Server field</Field.Label>
        <Input data-testid="server-field-input" name="server-field" />
        <Field.Description>Server-rendered description</Field.Description>
        <Field.Error>Server-rendered error</Field.Error>
      </Field.Root>
      <ComponentProbe />
    </>
  )
}
