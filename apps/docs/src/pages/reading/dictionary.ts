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
  breadcrumbLabel: string
  pageBreadcrumbLabel: string
  quickLinksLabel: string
  sourceLinksLabel: string
  sourceMarkdown: string
  importExample: string
  required: string
  apiPropsTable: string
  nativePropsTable: string
  keyboardTable: string
  typeDeclaration: string
  notificationsLabel: string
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
    breadcrumbLabel: '面包屑导航',
    pageBreadcrumbLabel: '页面面包屑',
    quickLinksLabel: '本页快速定位',
    sourceLinksLabel: '源文件与机器产物',
    sourceMarkdown: '源 Markdown',
    importExample: '导入示例',
    required: '必填',
    apiPropsTable: '属性表',
    nativePropsTable: '原生属性表',
    keyboardTable: '键盘操作表',
    typeDeclaration: '类型声明',
    notificationsLabel: '通知',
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
    breadcrumbLabel: 'Breadcrumb',
    pageBreadcrumbLabel: 'Page breadcrumb',
    quickLinksLabel: 'Jump to section',
    sourceLinksLabel: 'Source and machine artifacts',
    sourceMarkdown: 'Source Markdown',
    importExample: 'Import example',
    required: 'Required',
    apiPropsTable: 'Props table',
    nativePropsTable: 'Native props table',
    keyboardTable: 'Keyboard table',
    typeDeclaration: 'Type declaration',
    notificationsLabel: 'Notifications',
  },
}

export function readingStrings(lang: Lang): ReadingStrings {
  return strings[lang]
}

export function inferLangFromSource(source: string): Lang {
  return /[\u3400-\u9fff]/.test(source) ? 'zh' : 'en'
}
