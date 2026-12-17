import { siteHref } from '../../base'
import type { Lang } from '../../router'
import { homeCopy } from './home-copy'
import { HomeCodeFrame } from './HomeCodeFrame'

export function HomeAi({ lang }: { lang: Lang }) {
  const copy = homeCopy[lang]
  const t = copy.ai
  const llmsFile = lang === 'en' ? 'llms-en.txt' : 'llms.txt'
  const markdownPath =
    lang === 'en' ? '/docs/components/en/button.md' : '/docs/components/button.md'
  const examplePath = '/docs/examples/button/basic.tsx'
  const artifacts = [
    {
      testId: 'home-ai-manifest',
      href: siteHref('/components.json'),
      label: t.manifestLabel,
      note: t.manifestNote,
      path: 'components.json',
    },
    {
      testId: 'home-ai-llms',
      href: siteHref(lang === 'en' ? '/llms-en.txt' : '/llms.txt'),
      label: llmsFile,
      note: t.llmsNote,
      path: llmsFile,
    },
    {
      testId: 'home-ai-markdown',
      href: siteHref(markdownPath),
      label: t.markdownLabel,
      note: t.markdownNote,
      path: markdownPath.slice(1),
    },
    {
      testId: 'home-ai-example',
      href: siteHref(examplePath),
      label: t.exampleLabel,
      note: t.exampleNote,
      path: examplePath.slice(1),
    },
  ] as const

  return (
    <section className="x-home-section x-home-ai" data-testid="home-ai">
      <header className="x-home-section-head">
        <div>
          <h2>{t.heading}</h2>
          <p className="x-home-section-lede">{t.lede}</p>
        </div>
      </header>
      <div className="x-home-ai-grid">
        <ul className="x-home-artifacts">
          {artifacts.map((artifact) => (
            <li key={artifact.testId}>
              <a
                className="x-home-artifact"
                data-testid={artifact.testId}
                href={artifact.href}
              >
                <span className="x-home-artifact-label">{artifact.label}</span>
                <span className="x-home-artifact-note">{artifact.note}</span>
                {artifact.path !== artifact.label ? (
                  <code className="x-home-artifact-path">{artifact.path}</code>
                ) : null}
              </a>
            </li>
          ))}
        </ul>
        <div className="x-home-ai-prompt">
          <HomeCodeFrame
            code={t.prompt}
            label={t.promptLabel}
            copyLabel={copy.copyPrompt}
            copiedLabel={copy.copied}
            failedLabel={copy.copyFailed}
            testId="home-ai-prompt"
          />
          <p className="x-home-hint">{t.note}</p>
        </div>
      </div>
    </section>
  )
}
