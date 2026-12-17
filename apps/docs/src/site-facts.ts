import { manifest } from './docs'
import type { Lang } from './router'

export const PACKAGE_NAME = manifest.core.package
export const INSTALL_COMMAND = `pnpm add ${PACKAGE_NAME}`
export const BUTTON_IMPORT = "import { Button } from '@xunserver/xui'"

export type OfficialTheme = 'trading-dark' | 'trading-light'

export interface StyleImportStep {
  id: 'theme' | 'core' | 'data-grid' | 'tailwind'
  specifiers: readonly string[]
  required: boolean
  title: Record<Lang, string>
  note: Record<Lang, string>
}

export const STYLE_IMPORT_STEPS: readonly StyleImportStep[] = [
  {
    id: 'theme',
    specifiers: [
      '@xunserver/xui/theme/trading-dark.css',
      '@xunserver/xui/theme/trading-light.css',
    ],
    required: true,
    title: { zh: '主题', en: 'Theme' },
    note: {
      zh: 'trading-dark 为默认，或选择 trading-light。',
      en: 'trading-dark is the default, or choose trading-light.',
    },
  },
  {
    id: 'core',
    specifiers: ['@xunserver/xui/styles.css'],
    required: true,
    title: { zh: '组件样式', en: 'Component styles' },
    note: {
      zh: '在主题之后引入包内核心样式。',
      en: 'Import the package core styles after the theme.',
    },
  },
  {
    id: 'data-grid',
    specifiers: ['@xunserver/xui/data-grid/styles.css'],
    required: false,
    title: { zh: 'DataGrid 样式（按需）', en: 'DataGrid styles (as needed)' },
    note: {
      zh: '使用 beta DataGrid 时追加，位于核心样式之后。',
      en: 'Append when using the beta DataGrid, after the core styles.',
    },
  },
  {
    id: 'tailwind',
    specifiers: ['@xunserver/xui/tailwind'],
    required: false,
    title: { zh: 'Tailwind 桥（可选）', en: 'Tailwind bridge (optional)' },
    note: {
      zh: '仅在使用 Tailwind 时最后引入，Core 不依赖它。',
      en: 'Import last only when using Tailwind; Core does not require it.',
    },
  },
]

const THEME_ALTERNATIVE: Record<Lang, Record<OfficialTheme, string>> = {
  zh: {
    'trading-dark': '@xunserver/xui/theme/trading-light.css',
    'trading-light': '@xunserver/xui/theme/trading-dark.css',
  },
  en: {
    'trading-dark': '@xunserver/xui/theme/trading-light.css',
    'trading-light': '@xunserver/xui/theme/trading-dark.css',
  },
}

const STYLE_COMMENTS: Record<Lang, { or: string; optional: string }> = {
  zh: { or: '或', optional: '可选' },
  en: { or: 'or', optional: 'optional' },
}

export function styleImportSnippet(
  lang: Lang,
  theme: OfficialTheme = 'trading-dark',
): string {
  const comments = STYLE_COMMENTS[lang]
  const alternative = THEME_ALTERNATIVE[lang][theme]
  return [
    `@import "@xunserver/xui/theme/${theme}.css"; /* ${comments.or} ${alternative} */`,
    '@import "@xunserver/xui/styles.css";',
    `@import "@xunserver/xui/data-grid/styles.css"; /* ${comments.optional} */`,
    `@import "@xunserver/xui/tailwind"; /* ${comments.optional} */`,
  ].join('\n')
}

export function buttonExampleSnippet(lang: Lang): string {
  const label = lang === 'zh' ? '保存更改' : 'Save changes'
  return `${BUTTON_IMPORT}

export function Example() {
  return <Button variant="primary">${label}</Button>
}`
}

export function quickStartSnippet(lang: Lang, theme: OfficialTheme = 'trading-dark'): string {
  return [INSTALL_COMMAND, styleImportSnippet(lang, theme), buttonExampleSnippet(lang)].join(
    '\n\n',
  )
}

const NPM_VERSIONS: readonly string[] = ['0.0.0-stage', '1.0.0-rc.0']

export const PACKAGE_VERSIONS = {
  repository: {
    name: PACKAGE_NAME,
    version: manifest.core.version,
    releaseStage: manifest.releaseStage,
  },
  npm: {
    registry: 'npm',
    latest: '1.0.0-rc.0',
    rc: '1.0.0-rc.0',
    versions: NPM_VERSIONS,
    verifiedAt: '2026-12-16',
    command: 'npm view @xunserver/xui dist-tags versions --json',
  },
  repositoryVersionPublished: NPM_VERSIONS.includes(manifest.core.version),
} as const
