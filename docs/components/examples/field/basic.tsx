import { Field, Input } from '@xunserver/xui'

export default function FieldBasic() {
  return (
    <div data-testid="example-field-basic">
      <Field.Root invalid required>
        <Field.Label>Email</Field.Label>
        <Input type="email" defaultValue="not-an-email" />
        <Field.Description>We never share your address.</Field.Description>
        <Field.Error>Enter a valid email address.</Field.Error>
      </Field.Root>
    </div>
  )
}
