import { Button, LocaleProvider, useLocale } from '@xui/react'

function LocaleReadout() {
  return <span data-testid="locale-example-value">{useLocale()}</span>
}

export default function LocaleBasic() {
  return (
    <div data-testid="example-locale-basic">
      <LocaleProvider locale="de-DE">
        <Button>
          Locale: <LocaleReadout />
        </Button>
      </LocaleProvider>
    </div>
  )
}
