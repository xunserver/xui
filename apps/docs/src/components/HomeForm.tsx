import { useRef, useState, type FormEvent } from 'react'
import { Button, Field, Input } from '@xunserver/xui'
import { siteHref } from '../base'
import { routePath, type Lang } from '../router'

const copy = {
  zh: {
    group: '表单校验',
    title: '通知设置',
    email: '电子邮箱',
    description: '填写邮箱并提交，试用表单校验。',
    error: '请输入有效的电子邮箱。',
    save: '保存更改',
    saved: '已在此示例中保存。',
    docs: '查看表单域文档',
  },
  en: {
    group: 'Form validation',
    title: 'Notification settings',
    email: 'Email address',
    description: 'Enter an email and submit to try form validation.',
    error: 'Enter a valid email address.',
    save: 'Save changes',
    saved: 'Saved in this demo.',
    docs: 'Read the Field docs',
  },
}

export function HomeForm({ lang }: { lang: Lang }) {
  const strings = copy[lang]
  const input = useRef<HTMLInputElement>(null)
  const [status, setStatus] = useState<'idle' | 'invalid' | 'saved'>('idle')

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (input.current?.validity.valid) {
      setStatus('saved')
    } else {
      setStatus('invalid')
      input.current?.focus()
    }
  }

  return (
    <section
      className="x-home-form docs-home-demo"
      aria-labelledby="docs-home-demo-title"
      data-testid="home-form"
    >
      <header className="x-home-form-header">
        <p className="x-home-card-kicker">{strings.group}</p>
        <div className="x-home-form-heading">
          <h2 id="docs-home-demo-title">{strings.title}</h2>
          <span className="x-home-form-tags" aria-hidden="true">
            <code>Field</code>
            <code>Input</code>
            <code>Button</code>
          </span>
        </div>
      </header>
      <form noValidate onSubmit={submit}>
        <Field.Root required invalid={status === 'invalid'}>
          <Field.Label>{strings.email}</Field.Label>
          <Input
            ref={input}
            type="email"
            name="email"
            autoComplete="email"
            placeholder="dev@example.com"
            onChange={() => setStatus('idle')}
          />
          <Field.Description>{strings.description}</Field.Description>
          <Field.Error>{strings.error}</Field.Error>
        </Field.Root>
        <div className="x-home-form-actions">
          <Button type="submit" variant="primary" size="md">
            {strings.save}
          </Button>
          <p className="x-home-form-status" role="status">
            {status === 'saved' ? strings.saved : ''}
          </p>
          <span className="docs-visually-hidden" aria-live="polite">
            {status === 'invalid' ? strings.error : ''}
          </span>
        </div>
      </form>
      <footer className="x-home-form-footer">
        <a
          className="x-home-card-link"
          data-x-highlight-link
          href={siteHref(routePath({ lang, kind: 'component', slug: 'field' }))}
        >
          {strings.docs} <span aria-hidden="true">↗</span>
        </a>
      </footer>
    </section>
  )
}
