import type { Lang } from '../../router'

export interface ReadingStrings {
  viewSource: string
  resetExample: string
  copyFailed: string
  interactiveHint: string
  previewError: string
  rawSource: string
  examplePreview: string
  codeLabel: string
  copyFallbackHint: string
  tableLabel: string
}

const strings: Record<Lang, ReadingStrings> = {
  zh: {
    viewSource: '查看源码',
    resetExample: '重置示例',
    copyFailed: '无法访问剪贴板，请手动选择代码后复制。',
    interactiveHint: '交互预览需要 JavaScript；下方源码与原始文件仍可阅读。',
    previewError: '示例预览暂时无法显示，请查看源码或刷新页面重试。',
    rawSource: '原始源码',
    examplePreview: '示例预览',
    codeLabel: '代码',
    copyFallbackHint: '已为你选中代码，可按 Ctrl+C 或 ⌘C 手动复制。',
    tableLabel: '表格',
  },
  en: {
    viewSource: 'View source',
    resetExample: 'Reset example',
    copyFailed: 'Clipboard access was denied. Select the code and copy it manually.',
    interactiveHint:
      'Interactive previews require JavaScript; the source code and raw file remain available below.',
    previewError:
      'This example preview could not be rendered. Read the source below or reload the page.',
    rawSource: 'Raw source',
    examplePreview: 'Example preview',
    codeLabel: 'Code',
    copyFallbackHint: 'The code is selected; press Ctrl+C or ⌘C to copy it manually.',
    tableLabel: 'Table',
  },
}

export function readingStrings(lang: Lang): ReadingStrings {
  return strings[lang]
}

export function inferLangFromSource(source: string): Lang {
  return /[\u3400-\u9fff]/.test(source) ? 'zh' : 'en'
}
