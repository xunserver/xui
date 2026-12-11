import { useState, type FormEvent } from 'react'
import { Button, Field, Input } from '@xunserver/xui'

export default function FieldValidation() {
  const [email, setEmail] = useState('not-an-email')
  const [invalid, setInvalid] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const valid = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)
    setInvalid(!valid)
    setSubmitted(valid)
  }

  return (
    <div data-testid="example-field-validation">
      <form noValidate onSubmit={handleSubmit} style={{ display: 'grid', gap: 'var(--xui-space-3)', justifyItems: 'start' }}>
        <Field.Root invalid={invalid} hasError>
          <Field.Label>Email</Field.Label>
          <Input
            type="email"
            name="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
          <Field.Description>Used for confirmations.</Field.Description>
          <Field.Error>Enter a valid email address.</Field.Error>
        </Field.Root>
        <Button type="submit" variant="primary">Save</Button>
        {submitted ? <p role="status">Saved.</p> : null}
      </form>
    </div>
  )
}
