import type { GuideSlug, Lang } from '../router'
import { AiGuide } from './reading/AiGuide'
import { DataGridGuide } from './reading/DataGridGuide'
import { InstallationGuide } from './reading/InstallationGuide'
import { ThemingGuide } from './reading/ThemingGuide'

const dataGridStylesMarkdown: Record<Lang, string> = {
  zh: `\`\`\`css
@import "@xunserver/xui/theme/trading-dark.css"; /* 主题令牌 */
@import "@xunserver/xui/styles.css";
@import "@xunserver/xui/data-grid/styles.css";
@import "@xunserver/xui/tailwind"; /* 可选 */
\`\`\``,
  en: `\`\`\`css
@import "@xunserver/xui/theme/trading-dark.css"; /* theme tokens */
@import "@xunserver/xui/styles.css";
@import "@xunserver/xui/data-grid/styles.css";
@import "@xunserver/xui/tailwind"; /* optional */
\`\`\``,
}

export function GuidePage({ slug, lang }: { slug: GuideSlug; lang: Lang }) {
  if (slug === 'ai') return <AiGuide lang={lang} />
  if (slug === 'installation') return <InstallationGuide lang={lang} />
  if (slug === 'theming') return <ThemingGuide lang={lang} />
  return <DataGridGuide lang={lang} stylesMarkdown={dataGridStylesMarkdown[lang]} />
}
