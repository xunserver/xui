import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { LocaleProvider, useLocale } from '../../packages/react/src/locale/index.ts'

function Readout() {
  return <output data-testid="locale-readout">{useLocale()}</output>
}

describe('LocaleProvider', () => {
  it('defaults to en and reads the nearest provider', () => {
    const defaultRender = renderToString(<Readout />)
    expect(defaultRender).toContain('>en<')
    expect(
      renderToString(
        <LocaleProvider locale="de-DE">
          <Readout />
        </LocaleProvider>,
      ),
    ).toContain('>de-DE<')
    expect(
      renderToString(
        <LocaleProvider locale="de-DE">
          <LocaleProvider locale="fr-FR">
            <Readout />
          </LocaleProvider>
        </LocaleProvider>,
      ),
    ).toContain('>fr-FR<')
  })

  it('renders on the server without browser globals', () => {
    const html = renderToString(
      <LocaleProvider locale="ja-JP">
        <Readout />
      </LocaleProvider>,
    )
    expect(html).toContain('ja-JP')
    expect(html).not.toContain('navigator')
  })
})
