import { Button } from '@xunserver/xui'
import { showcaseAnchorForCategory } from '../../docs'
import { siteHref } from '../../base'
import type { Lang } from '../../router'
import { playgroundCopy } from './playground-copy'

export type PlaygroundTheme = 'trading-dark' | 'trading-light'
export type PlaygroundDensity = 'compact' | 'default' | 'comfortable'
export type PlaygroundWidth = '320' | '480' | '768' | 'full'

export const PLAYGROUND_CATEGORIES = [
  'actions',
  'forms',
  'overlay',
  'feedback',
  'navigation',
  'desktop',
  'display',
  'data',
  'data-grid',
] as const

const AUXILIARY_LINKS = [
  { id: 'foundations', key: 'foundations' },
  { id: 'workbench', key: 'workbench' },
  { id: 'tools', key: 'tools' },
  { id: 'grid-stress', key: 'stress' },
] as const

export function PlaygroundControls({
  lang,
  localTheme,
  localDensity,
  width,
  globalTheme,
  globalDensity,
  onTheme,
  onDensity,
  onWidth,
  onReset,
}: {
  lang: Lang
  localTheme: PlaygroundTheme | null
  localDensity: PlaygroundDensity | null
  width: PlaygroundWidth
  globalTheme: PlaygroundTheme
  globalDensity: PlaygroundDensity
  onTheme: (theme: PlaygroundTheme) => void
  onDensity: (density: PlaygroundDensity) => void
  onWidth: (width: PlaygroundWidth) => void
  onReset: () => void
}) {
  const copy = playgroundCopy[lang]
  const effectiveTheme = localTheme ?? globalTheme
  const effectiveDensity = localDensity ?? globalDensity
  const localMode = localTheme !== null || localDensity !== null

  const themeOptions: ReadonlyArray<[PlaygroundTheme, string]> = [
    ['trading-dark', copy.themeDark],
    ['trading-light', copy.themeLight],
  ]
  const densityOptions: ReadonlyArray<[PlaygroundDensity, string]> = [
    ['compact', copy.densityCompact],
    ['default', copy.densityDefault],
    ['comfortable', copy.densityComfortable],
  ]
  const widthOptions: ReadonlyArray<[PlaygroundWidth, string]> = [
    ['320', copy.width320],
    ['480', copy.width480],
    ['768', copy.width768],
    ['full', copy.widthFull],
  ]

  return (
    <section
      className="x-playground-console"
      data-testid="playground-controls"
      aria-label={copy.consoleTitle}
    >
      <div className="x-playground-console-head">
        <div className="x-playground-console-title">
          <p className="x-playground-console-kicker">{copy.consoleTitle}</p>
          <p className="x-playground-console-note">{copy.consoleNote}</p>
          <p
            className="x-playground-scope-status"
            data-testid="playground-scope-status"
            data-x-scope={localMode ? 'local' : 'site'}
            aria-live="polite"
          >
            {copy.scopeStatus(effectiveTheme, effectiveDensity, localMode ? 'local' : 'site')}
          </p>
        </div>
        <div className="x-playground-console-actions">
          <Button
            type="button"
            size="sm"
            variant="outline"
            data-testid="b03-reset"
            onClick={onReset}
          >
            {copy.reset}
          </Button>
          <a
            className="x-playground-console-link"
            data-testid="b03-terminal-link"
            href={siteHref(lang === 'en' ? '/en/live-demo/' : '/live-demo/')}
          >
            {copy.terminalLink} <span aria-hidden="true">↗</span>
          </a>
          <a
            className="x-playground-console-link"
            data-testid="b03-full-terminal-link"
            href={siteHref('/demo/')}
            target="_blank"
            rel="noreferrer"
          >
            {copy.fullTerminal} <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>

      <div className="x-playground-console-rows">
        <div className="x-playground-console-row">
          <div className="x-playground-field" role="group" aria-label={copy.themeLabel}>
            <span className="x-playground-field-label">{copy.themeLabel}</span>
            <div className="x-playground-field-options">
              {themeOptions.map(([value, label]) => (
                <Button
                  key={value}
                  type="button"
                  size="sm"
                  variant={effectiveTheme === value ? 'secondary' : 'outline'}
                  aria-pressed={effectiveTheme === value}
                  data-testid={`b03-theme-${value === 'trading-dark' ? 'dark' : 'light'}`}
                  onClick={() => onTheme(value)}
                >
                  {label}
                </Button>
              ))}
            </div>
          </div>

          <div className="x-playground-field" role="group" aria-label={copy.densityLabel}>
            <span className="x-playground-field-label">{copy.densityLabel}</span>
            <div className="x-playground-field-options">
              {densityOptions.map(([value, label]) => (
                <Button
                  key={value}
                  type="button"
                  size="sm"
                  variant={effectiveDensity === value ? 'secondary' : 'outline'}
                  aria-pressed={effectiveDensity === value}
                  data-testid={`b03-density-${value}`}
                  onClick={() => onDensity(value)}
                >
                  {label}
                </Button>
              ))}
            </div>
          </div>

          <div className="x-playground-field" role="group" aria-label={copy.widthLabel}>
            <span className="x-playground-field-label">{copy.widthLabel}</span>
            <div className="x-playground-field-options">
              {widthOptions.map(([value, label]) => (
                <Button
                  key={value}
                  type="button"
                  size="sm"
                  variant={width === value ? 'secondary' : 'outline'}
                  aria-pressed={width === value}
                  data-testid={`b03-width-${value}`}
                  onClick={() => onWidth(value)}
                >
                  {label}
                </Button>
              ))}
            </div>
          </div>
        </div>
        <p className="x-playground-width-note" data-testid="b03-width-note">
          {copy.widthNote}
        </p>
      </div>

      <nav className="x-playground-jumps" data-testid="p3-section-nav" aria-label={copy.sectionNav}>
        <span className="x-playground-jumps-label">{copy.sectionNav}</span>
        {PLAYGROUND_CATEGORIES.map((category) => {
          const anchor = showcaseAnchorForCategory(category)
          if (anchor === undefined) return null
          return (
            <a
              key={category}
              className="x-playground-jump"
              data-x-category={category}
              data-testid={`playground-category-${category}`}
              href={`#${anchor}`}
            >
              {copy.categories[category]}
            </a>
          )
        })}
        <span className="x-playground-jumps-separator" aria-hidden="true" />
        {AUXILIARY_LINKS.map((entry) => (
          <a
            key={entry.id}
            className="x-playground-jump x-playground-jump--aux"
            href={`#${entry.id}`}
          >
            {copy.auxiliary[entry.key]}
          </a>
        ))}
      </nav>
    </section>
  )
}
