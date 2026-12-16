import { Badge, Button, Field, Input, Panel, Progress, Switch } from '@xunserver/xui'
import { siteHref } from '../../base'
import type { Lang } from '../../router'
import { homeCopy } from './home-copy'

type OfficialTheme = 'trading-dark' | 'trading-light'
type DensityName = 'compact' | 'default' | 'comfortable'

const THEMES: ReadonlyArray<{ id: OfficialTheme; label: 'darkLabel' | 'lightLabel' }> = [
  { id: 'trading-dark', label: 'darkLabel' },
  { id: 'trading-light', label: 'lightLabel' },
]

const DENSITIES: ReadonlyArray<{ id: DensityName; label: 'compact' | 'default' | 'comfortable' }> = [
  { id: 'compact', label: 'compact' },
  { id: 'default', label: 'default' },
  { id: 'comfortable', label: 'comfortable' },
]

function ThemeScope({
  lang,
  theme,
  label,
}: {
  lang: Lang
  theme: OfficialTheme
  label: string
}) {
  const copy = homeCopy[lang]
  const t = copy.theming
  return (
    <div
      className="x-home-theme-scope"
      data-x-theme={theme}
      data-testid={theme === 'trading-dark' ? 'home-theme-dark' : 'home-theme-light'}
    >
      <div className="x-home-theme-head">
        <span className="x-home-theme-name">
          <code>{theme}</code> <span>{label}</span>
        </span>
        <Badge tone="neutral">{t.previewBadge}</Badge>
      </div>
      <Panel.Root className="x-home-theme-panel">
        <Panel.Header>
          <span>{t.previewTitle}</span>
          <span className="x-home-theme-panel-meta">{t.symbolValue}</span>
        </Panel.Header>
        <Panel.Body className="x-home-theme-body">
          <div className="x-home-theme-fields">
            <Field.Root>
              <Field.Label>{t.symbolLabel}</Field.Label>
              <Input defaultValue={t.symbolValue} readOnly style={{ width: '100%' }} />
            </Field.Root>
            <Field.Root>
              <Field.Label>{t.quantityLabel}</Field.Label>
              <Input defaultValue={t.quantityValue} readOnly style={{ width: '100%' }} />
            </Field.Root>
          </div>
          <label className="x-home-switch-row">
            <Switch defaultChecked aria-label={t.triggerLabel} />
            <span>{t.triggerLabel}</span>
          </label>
          <Progress value={64} max={100} label={t.progressLabel} />
          <div className="x-home-theme-actions">
            <Button type="button" variant="primary" size="sm">
              {t.submit}
            </Button>
            <Button type="button" variant="outline" size="sm">
              {t.reset}
            </Button>
          </div>
        </Panel.Body>
      </Panel.Root>
    </div>
  )
}

export function HomeThemePreview({ lang }: { lang: Lang }) {
  const copy = homeCopy[lang]
  const t = copy.theming
  return (
    <section className="x-home-section x-home-theming" data-testid="home-theming">
      <header className="x-home-section-head">
        <div>
          <h2>{t.heading}</h2>
          <p className="x-home-section-lede">{t.lede}</p>
        </div>
        <div className="x-home-section-links">
          <a data-testid="home-theming-link" href={siteHref(lang === 'en' ? '/en/guides/theming/' : '/guides/theming/')}>
            {t.link} <span aria-hidden="true">↗</span>
          </a>
        </div>
      </header>

      <div className="x-home-theme-grid">
        {THEMES.map((entry) => (
          <ThemeScope
            key={entry.id}
            lang={lang}
            theme={entry.id}
            label={t[entry.label]}
          />
        ))}
      </div>
      <p className="x-home-scope-note">{t.scopeNote}</p>

      <div className="x-home-density-block">
        <div className="x-home-density-head">
          <h3>{t.densityTitle}</h3>
          <p>{t.densityBody}</p>
        </div>
        <div className="x-home-density-grid">
          {DENSITIES.map((entry) => (
            <div
              key={entry.id}
              className="x-home-density-card"
              data-x-density={entry.id}
              data-testid={`home-density-${entry.id}`}
            >
              <div className="x-home-density-label">
                <code>{entry.id}</code>
                <span>{t.densityLabels[entry.label]}</span>
              </div>
              <div className="x-home-density-controls">
                <Button type="button" variant="outline" size="md">
                  {t.densityAction}
                </Button>
                <Input
                  aria-label={`${t.densityInputLabel} ${entry.id}`}
                  defaultValue={t.quantityValue}
                  style={{ width: '5.5rem' }}
                />
                <Badge tone="neutral">{t.densityBadge}</Badge>
                <Switch
                  defaultChecked
                  aria-label={`${t.densitySwitchLabel} ${entry.id}`}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
