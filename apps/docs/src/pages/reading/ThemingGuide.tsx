import type { CSSProperties } from 'react'
import { CodeBlock } from '../../components/CodeBlock'
import { manifest } from '../../docs'
import { STYLE_IMPORT_STEPS } from '../../site-facts'
import { siteHref } from '../../base'
import { ui } from '../../i18n'
import type { Lang } from '../../router'
import { DensitySample } from './DensitySample'
import { GuideNext } from './GuideNext'
import { guideCopy } from './guide-copy'
import { ThemeForm } from './ThemeForm'
import { ThemePreview } from './ThemePreview'
import { TokenTable } from './TokenTable'
import './guide.css'

const CUSTOM_THEME_TOKENS: Record<string, string> = {
  '--x-background': '#071a17',
  '--x-surface': '#0c2722',
  '--x-surface-raised': '#10322b',
  '--x-surface-sunken': '#051310',
  '--x-muted': '#153a31',
  '--x-foreground': '#eefcf7',
  '--x-muted-foreground': '#a8d5c8',
  '--x-border': '#2f6b5c',
  '--x-border-strong': '#4c9482',
  '--x-divider': '#1b463c',
  '--x-primary': '#20a895',
  '--x-primary-foreground': '#031512',
  '--x-focus-ring': '#5eead4',
  '--x-radius-control': '0.25rem',
  '--x-radius-surface': '0.375rem',
}

const CUSTOM_THEME_STYLE = CUSTOM_THEME_TOKENS as CSSProperties
const CUSTOM_THEME_SNIPPET = `[data-x-theme='x-guide-ocean'] {
${Object.entries(CUSTOM_THEME_TOKENS)
  .map(([name, value]) => `  ${name}: ${value};`)
  .join('\n')}
}`

export function ThemingGuide({ lang }: { lang: Lang }) {
  const strings = ui(lang)
  const guide = guideCopy[lang].theming
  const densities = [
    { key: 'compact', label: guide.compact },
    { key: 'default', label: guide.standard },
    { key: 'comfortable', label: guide.comfortable },
  ] as const
  const tailwindStep = STYLE_IMPORT_STEPS.find((step) => step.id === 'tailwind')
  const tailwindSpecifier = tailwindStep?.specifiers[0] ?? '@xunserver/xui/tailwind'
  const tailwindCode = `@import "${tailwindSpecifier}";`
  const companyHref = siteHref(lang === 'en' ? '/en/live-demo/' : '/live-demo/')

  return (
    <article className="docs-page docs-guide-page x-guide-page x-theming-guide">
      <header className="x-guide-header">
        <h1>{strings.theming}</h1>
        <p className="docs-guide-lede x-guide-lede">{guide.lede}</p>
      </header>

      <section className="docs-section x-guide-section" id="themes" data-testid="theming-themes">
        <h2>{guide.themesTitle}</h2>
        <p className="x-guide-copy">{guide.themesBody}</p>
        <div className="docs-theme-cards x-theme-compare" data-testid="theme-compare">
          <ThemePreview theme="trading-dark" lang={lang} />
          <ThemePreview theme="trading-light" lang={lang} />
        </div>
      </section>

      <section className="docs-section x-guide-section" id="density" data-testid="theming-density">
        <h2>{guide.densityTitle}</h2>
        <p className="x-guide-copy">{guide.densityBody}</p>
        <p className="x-guide-copy x-guide-copy--muted" data-testid="density-default-note">
          {guide.defaultDensityNote}
        </p>
        <div className="docs-density-grid x-density-grid">
          {densities.map((entry) => (
            <DensitySample key={entry.key} density={entry.key} label={entry.label} lang={lang} />
          ))}
        </div>
        <p className="x-guide-copy x-guide-copy--muted" data-testid="size-density-note">
          {guide.sizeDensityNote}
        </p>
      </section>

      <section className="docs-section x-guide-section" id="tokens" data-testid="theming-tokens">
        <h2>{guide.tokensTitle}</h2>
        <p className="x-guide-copy">{guide.tokensBody}</p>
        <TokenTable lang={lang} />
      </section>

      <section
        className="docs-section x-guide-section"
        id="custom-theme"
        data-testid="theming-custom"
      >
        <h2>{guide.customThemeTitle}</h2>
        <p className="x-guide-copy">{guide.customThemeBody}</p>
        <CodeBlock
          code={CUSTOM_THEME_SNIPPET}
          label={guide.customThemeSnippetLabel}
          copyLabel={strings.copyCode}
          copiedLabel={strings.copied}
          testId="docs-code-custom-theme"
          language="css"
        />
        <div className="x-custom-theme-grid">
          <article
            className="docs-theme-card x-theme-card"
            data-testid="custom-theme-baseline"
          >
            <header className="docs-theme-card-head x-theme-card-head">
              <strong>{guide.customThemeBaselineLabel}</strong>
              <span>{guide.inheritedScope}</span>
            </header>
            <div className="docs-theme-preview x-theme-preview">
              <ThemeForm lang={lang} />
            </div>
          </article>
          <article
            className="docs-theme-card x-theme-card x-custom-theme-card"
            data-x-theme="x-guide-ocean"
            style={CUSTOM_THEME_STYLE}
            data-testid="custom-theme-preview"
          >
            <header className="docs-theme-card-head x-theme-card-head">
              <strong>{guide.customThemeLocalLabel}</strong>
              <span>{guide.customThemeTag}</span>
            </header>
            <div className="docs-theme-preview x-theme-preview">
              <ThemeForm lang={lang} />
            </div>
          </article>
        </div>
        <p className="x-guide-copy">
          {guide.companyThemeNote}{' '}
          <a data-testid="company-theme-link" href={companyHref}>
            {guide.companyThemeLinkLabel}
          </a>
        </p>
      </section>

      <section
        className="docs-section x-guide-section"
        id="tailwind"
        data-testid="theming-tailwind"
      >
        <h2>{guide.tailwindTitle}</h2>
        <p className="x-guide-copy">{guide.tailwindBody}</p>
        <CodeBlock
          code={tailwindCode}
          label={guide.tailwindSnippetLabel}
          copyLabel={strings.copyCode}
          copiedLabel={strings.copied}
          testId="docs-code-tailwind"
          language="css"
        />
      </section>

      <GuideNext lang={lang} title={guide.nextTitle} links={guide.next} />
    </article>
  )
}
