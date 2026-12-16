import { manifest, type DocToken } from '../../docs'
import type { Lang } from '../../router'
import { contrastRatio } from './contrast'
import { CopyTokenButton } from './CopyTokenButton'
import { guideCopy } from './guide-copy'
import { TableScroll } from './TableScroll'

const TOKEN_GROUPS: ReadonlyArray<{ key: string; names: readonly string[] }> = [
  {
    key: 'surface',
    names: ['--x-background', '--x-surface', '--x-surface-raised', '--x-surface-sunken', '--x-muted'],
  },
  { key: 'text', names: ['--x-foreground', '--x-muted-foreground'] },
  { key: 'border', names: ['--x-border', '--x-border-strong', '--x-divider'] },
  {
    key: 'status',
    names: [
      '--x-primary',
      '--x-primary-foreground',
      '--x-focus-ring',
      '--x-info',
      '--x-success',
      '--x-warning',
      '--x-danger',
    ],
  },
  { key: 'radius', names: ['--x-radius-control', '--x-radius-surface', '--x-radius-overlay'] },
  { key: 'shadow', names: ['--x-shadow-floating', '--x-shadow-modal'] },
  {
    key: 'trading',
    names: [
      '--x-market-up',
      '--x-market-down',
      '--x-profit',
      '--x-loss',
      '--x-buy',
      '--x-sell',
      '--x-bid',
      '--x-ask',
    ],
  },
]

const THEMES = ['trading-dark', 'trading-light'] as const

const CONTRAST_PAIRS: ReadonlyArray<{ key: string; fg: string; bg: string; min: number }> = [
  { key: 'foreground-background', fg: '--x-foreground', bg: '--x-background', min: 4.5 },
  { key: 'muted-surface', fg: '--x-muted-foreground', bg: '--x-surface', min: 4.5 },
  { key: 'primary-button', fg: '--x-primary-foreground', bg: '--x-primary', min: 4.5 },
  { key: 'focus-background', fg: '--x-focus-ring', bg: '--x-background', min: 3 },
]

export function isTokenColor(value: string | undefined): boolean {
  return value !== undefined && /^(#|rgb\(|rgba\(|hsl\(|hsla\(|color\()/.test(value)
}

function tokenCopyText(token: DocToken): string {
  return [
    `${token.name}: ${token.values['trading-dark'] ?? '—'}; /* trading-dark */`,
    `${token.name}: ${token.values['trading-light'] ?? '—'}; /* trading-light */`,
  ].join('\n')
}

function TokenValue({ token, theme }: { token: DocToken; theme: (typeof THEMES)[number] }) {
  const value = token.values[theme] ?? '—'
  if (isTokenColor(value)) {
    const safe = token.name.replace(/^--x-/, '')
    return (
      <>
        <span
          className="docs-token-swatch x-token-swatch"
          data-testid={`token-swatch-${safe}-${theme}`}
          style={{ backgroundColor: value }}
          aria-hidden="true"
        />
        <code>{value}</code>
      </>
    )
  }
  if (token.name.startsWith('--x-radius-')) {
    return (
      <>
        <span
          className="x-token-sample x-token-sample--radius"
          style={{ borderRadius: value }}
          aria-hidden="true"
        />
        <code>{value}</code>
      </>
    )
  }
  if (token.name.startsWith('--x-shadow-')) {
    return (
      <>
        <span
          className="x-token-sample x-token-sample--shadow"
          style={{ boxShadow: value }}
          aria-hidden="true"
        />
        <code>{value}</code>
      </>
    )
  }
  return <code>{value}</code>
}

export function TokenTable({ lang }: { lang: Lang }) {
  const copy = guideCopy[lang].theming
  const tokensByName = new Map(manifest.tokens.map((token) => [token.name, token]))
  const assigned = new Set(TOKEN_GROUPS.flatMap((group) => [...group.names]))
  const extra = manifest.tokens.filter((token) => !assigned.has(token.name))
  const groups = TOKEN_GROUPS.map((group) => ({
    key: group.key,
    tokens: manifest.tokens.filter((token) => group.names.includes(token.name)),
  })).filter((group) => group.tokens.length > 0)
  if (extra.length > 0) groups.push({ key: 'other', tokens: extra })

  return (
    <>
      <p className="x-guide-copy x-guide-copy--muted x-token-count" data-testid="token-count">
        {copy.tokenCount(manifest.tokens.length)}
      </p>
      <div className="docs-token-groups x-token-groups" data-testid="docs-token-table">
        {groups.map((group) => (
          <div
            key={group.key}
            className="docs-token-group x-token-group"
            data-x-token-group={group.key}
            data-testid={`token-group-${group.key}`}
          >
            <h3>
              {copy.tokenGroups[group.key] ?? group.key}
              <span className="x-token-group-count">{group.tokens.length}</span>
            </h3>
            <TableScroll label={copy.tokenGroups[group.key] ?? group.key}>
              <table>
                <thead>
                  <tr>
                    <th scope="col">Token</th>
                    <th scope="col">trading-dark</th>
                    <th scope="col">trading-light</th>
                  </tr>
                </thead>
                <tbody>
                  {group.tokens.map((token) => {
                    const safe = token.name.replace(/^--x-/, '')
                    return (
                      <tr key={token.name} data-x-token={token.name}>
                        <th scope="row">
                          <span className="x-token-name">
                            <code>{token.name}</code>
                            <CopyTokenButton
                              value={tokenCopyText(token)}
                              token={token.name}
                              testId={`token-copy-${safe}`}
                              lang={lang}
                            />
                          </span>
                        </th>
                        {THEMES.map((theme) => (
                          <td key={theme} data-x-token-theme={theme}>
                            <TokenValue token={token} theme={theme} />
                          </td>
                        ))}
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </TableScroll>
          </div>
        ))}
      </div>

      <div className="x-contrast-notes" data-testid="token-contrast-notes">
        <h3>{copy.contrastTitle}</h3>
        <p className="x-guide-copy x-guide-copy--muted">{copy.contrastBody}</p>
        <div className="x-contrast-grid">
          {CONTRAST_PAIRS.map((pair) => (
            <div key={pair.key} className="x-contrast-row" data-x-pair={pair.key}>
              <span className="x-contrast-label">{copy.contrastPairs[pair.key] ?? pair.key}</span>
              <span className="x-contrast-min">
                {copy.contrastMinLabel} {pair.min}:1
              </span>
              {THEMES.map((theme) => {
                const fg = tokensByName.get(pair.fg)?.values[theme] ?? ''
                const bg = tokensByName.get(pair.bg)?.values[theme] ?? ''
                const ratio = contrastRatio(fg, bg)
                return (
                  <span
                    key={theme}
                    className="x-contrast-value"
                    data-testid={`contrast-${pair.key}-${theme}`}
                  >
                    <code>{theme}</code>{' '}
                    <strong>{ratio === null ? '—' : `${ratio.toFixed(2)}:1`}</strong>
                  </span>
                )
              })}
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
