import { useEffect, useState } from 'react'
import { Avatar, Badge, Button, Kbd, Separator, Toolbar } from '@xunserver/xui'
import type { Lang } from '../router'
import './P3DisplayShowcase.css'

const copy = {
  zh: {
    eyebrow: 'XUI 2.0 · P3',
    title: '数据展示',
    lede: 'Avatar、Badge、Kbd 与 Separator 的标准态、尺寸、方向和语义在同一展厅中真实渲染。',
    avatarTitle: '头像矩阵',
    avatarLede: '3 种尺寸 × 2 种形状 × 成功图片、无图片、错误图片三类；尺寸固定，不随密度变化。',
    image: '图片',
    fallback: '无图',
    error: '错误',
    fallbackTitle: '首字母回退',
    fallbackLede: '英文、中文、单字符和空名称；缩写来自现有契约。',
    fallbackName: '杨小明',
    badgeTitle: '徽标',
    badgeLede: '五种语气、计数和长文本；共享 20px 高度与 11px 字号。',
    draft: '草稿',
    running: '运行中',
    done: '已完成',
    pending: '待处理',
    failed: '失败',
    longZh: '等待交易所确认',
    longEn: 'Awaiting exchange confirmation',
    counts: '计数',
    kbdTitle: '键盘按键',
    kbdLede: '单键、组合键与长键名；等宽字体、细边界、20px 视觉高度。',
    singleKeys: '单键',
    combos: '组合键',
    macos: 'macOS',
    windows: 'Windows / Linux',
    longKeys: '长键名',
    separatorTitle: '分割线',
    separatorLede: '水平与垂直、装饰与非装饰；18px 垂直分隔线在 36/40/44px 工具栏内光学居中。',
    above: '上方内容块',
    below: '下方内容块',
    toolbarLabel: '带分隔线的工具栏',
    separatorRefresh: '刷新',
    separatorFilter: '筛选',
    separatorView: '视图',
    separatorDecorative: '装饰分隔线',
    separatorSemantic: '语义分隔线',
    recoveryTitle: '失败后更换图片源',
    changeSource: '更换图片源',
    errorCount: (count: number) => `onError ${count} 次`,
    recoveryNote: '与 ce807e4 一致：失败后更换 src 仍保留回退；尺寸不变，onError 不重复。',
  },
  en: {
    eyebrow: 'XUI 2.0 · P3',
    title: 'Data display',
    lede: 'Avatar, Badge, Kbd, and Separator render their standard states, sizes, orientations, and semantics in one gallery.',
    avatarTitle: 'Avatar matrix',
    avatarLede: '3 sizes × 2 shapes × successful image, no image, and failed image; sizes are fixed and independent of density.',
    image: 'Image',
    fallback: 'No image',
    error: 'Error',
    fallbackTitle: 'Initial fallback',
    fallbackLede: 'English, Chinese, single-character, and empty names; initials follow the existing contract.',
    fallbackName: 'Mei Chen',
    badgeTitle: 'Badges',
    badgeLede: 'Five tones, counts, and long text; a shared 20px height and 11px type size.',
    draft: 'Draft',
    running: 'Running',
    done: 'Done',
    pending: 'Pending',
    failed: 'Failed',
    longZh: '等待交易所确认',
    longEn: 'Awaiting exchange confirmation',
    counts: 'Counts',
    kbdTitle: 'Keyboard keys',
    kbdLede: 'Single keys, combinations, and long key names; mono type, hairline border, 20px visual height.',
    singleKeys: 'Single keys',
    combos: 'Combinations',
    macos: 'macOS',
    windows: 'Windows / Linux',
    longKeys: 'Long key names',
    separatorTitle: 'Separators',
    separatorLede: 'Horizontal and vertical, decorative and semantic; an 18px vertical rule is optically centered in the 36/40/44px toolbar.',
    above: 'Content block above',
    below: 'Content block below',
    toolbarLabel: 'Toolbar with separators',
    separatorRefresh: 'Refresh',
    separatorFilter: 'Filter',
    separatorView: 'View',
    separatorDecorative: 'Decorative divider',
    separatorSemantic: 'Semantic divider',
    recoveryTitle: 'Source change after a failure',
    changeSource: 'Change image source',
    errorCount: (count: number) => `onError × ${count}`,
    recoveryNote: 'Same as ce807e4: a failed source keeps the fallback after src changes; the box stays stable and onError does not repeat.',
  },
} as const

type Copy = (typeof copy)[Lang]

const avatarSizes = ['sm', 'md', 'lg'] as const
const avatarShapes = ['circle', 'square'] as const

function avatarSvg(fill: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="${fill}"/><circle cx="32" cy="24" r="11" fill="#ffffff" fill-opacity="0.92"/><path d="M12 58c3-13 11-19 20-19s17 6 20 19" fill="#ffffff" fill-opacity="0.92"/></svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

const avatarImages = {
  indigo: avatarSvg('#5E6AD2'),
  teal: avatarSvg('#0F766E'),
  amber: avatarSvg('#B45309'),
} as const

const brokenImage = 'data:image/png;base64,AAAA'
const recoveredImage =
  'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2232%22 height=%2232%22%3E%3Crect width=%2232%22 height=%2232%22 fill=%22%235e6ad2%22/%3E%3C/svg%3E'

function AvatarMatrix({ t }: { t: Copy }) {
  const [showBroken, setShowBroken] = useState(false)
  const [recovered, setRecovered] = useState(false)
  const [ready, setReady] = useState(false)
  const [errorCount, setErrorCount] = useState(0)
  useEffect(() => {
    setShowBroken(true)
    setReady(true)
  }, [])

  return (
    <div className="p3-display-block" data-testid="p3-avatar-block">
      <div className="p3-display-heading">
        <h3>{t.avatarTitle}</h3>
        <p>{t.avatarLede}</p>
      </div>
      <div className="p3-avatar-matrix" data-testid="p3-avatar-matrix">
        {avatarSizes.map((size) =>
          avatarShapes.map((shape) => (
            <div
              className="p3-avatar-cell"
              key={`${size}-${shape}`}
              data-testid={`p3-avatar-${size}-${shape}`}
            >
              <span className="p3-display-label">
                {size} · {shape}
              </span>
              <div className="p3-avatar-row">
                <span className="p3-avatar-sample">
                  <Avatar
                    size={size}
                    shape={shape}
                    src={avatarImages.indigo}
                    alt="Alex Chen"
                  />
                  <small>{t.image}</small>
                </span>
                <span className="p3-avatar-sample">
                  <Avatar size={size} shape={shape} name="Alex Chen" />
                  <small>{t.fallback}</small>
                </span>
                <span className="p3-avatar-sample">
                  <Avatar
                    size={size}
                    shape={shape}
                    src={showBroken ? brokenImage : undefined}
                    name="Alex Chen"
                  />
                  <small>{t.error}</small>
                </span>
              </div>
            </div>
          )),
        )}
      </div>
      <div className="p3-avatar-fallbacks" data-testid="p3-avatar-fallbacks">
        <span className="p3-display-label">{t.fallbackTitle}</span>
        <div className="p3-avatar-row">
          <span className="p3-avatar-sample">
            <Avatar name="Alex Chen" aria-hidden="true" />
            <small>Alex Chen</small>
          </span>
          <span className="p3-avatar-sample">
            <Avatar name={t.fallbackName} aria-hidden="true" />
            <small>{t.fallbackName}</small>
          </span>
          <span className="p3-avatar-sample">
            <Avatar name="A" aria-hidden="true" />
            <small>A</small>
          </span>
          <span className="p3-avatar-sample">
            <Avatar aria-hidden="true" />
            <small>{t.fallbackLede}</small>
          </span>
        </div>
      </div>
      <div className="p3-avatar-recovery" data-testid="p3-avatar-recovery">
        <span className="p3-display-label">{t.recoveryTitle}</span>
        <div className="p3-avatar-row">
          <Avatar
            name="Alex Chen"
            aria-hidden="true"
            src={ready ? (recovered ? recoveredImage : brokenImage) : undefined}
            onError={() => setErrorCount((count) => count + 1)}
            data-testid="p3-avatar-recovery-avatar"
          />
          <Button size="sm" variant="outline" onClick={() => setRecovered(true)}>
            {t.changeSource}
          </Button>
          <span data-testid="p3-avatar-recovery-errors">{t.errorCount(errorCount)}</span>
        </div>
        <p className="p3-display-note">{t.recoveryNote}</p>
      </div>
    </div>
  )
}

function BadgeSection({ t, lang }: { t: Copy; lang: Lang }) {
  return (
    <div className="p3-display-block" data-testid="p3-badge-block">
      <div className="p3-display-heading">
        <h3>{t.badgeTitle}</h3>
        <p>{t.badgeLede}</p>
      </div>
      <div className="p3-badge-groups">
        <div className="p3-badge-row" data-testid="p3-badges">
          <Badge tone="neutral">{t.draft}</Badge>
          <Badge tone="primary">
            <span aria-hidden="true" className="p3-badge-dot" />
            {t.running}
          </Badge>
          <Badge tone="success">{t.done}</Badge>
          <Badge tone="warning">{t.pending}</Badge>
          <Badge tone="danger">{t.failed}</Badge>
        </div>
        <div className="p3-badge-row" data-testid="p3-badge-long">
          <Badge tone="primary">{lang === 'zh' ? t.longZh : t.longEn}</Badge>
          <Badge tone="warning">{t.longEn}</Badge>
        </div>
        <div className="p3-badge-row" data-testid="p3-badge-counts">
          <span className="p3-display-label">{t.counts}</span>
          <Badge tone="neutral">1</Badge>
          <Badge tone="neutral">9</Badge>
          <Badge tone="neutral">99</Badge>
          <Badge tone="neutral">999+</Badge>
        </div>
      </div>
    </div>
  )
}

function KbdSection({ t }: { t: Copy }) {
  return (
    <div className="p3-display-block" data-testid="p3-kbd-block">
      <div className="p3-display-heading">
        <h3>{t.kbdTitle}</h3>
        <p>{t.kbdLede}</p>
      </div>
      <div className="p3-kbd-groups" data-testid="p3-kbd">
        <div className="p3-kbd-row">
          <span className="p3-display-label">{t.singleKeys}</span>
          <span className="p3-kbd-combo">
            <Kbd>K</Kbd>
            <Kbd>Esc</Kbd>
            <Kbd>Enter</Kbd>
            <Kbd>F2</Kbd>
            <Kbd>↑</Kbd>
            <Kbd>⌘</Kbd>
          </span>
        </div>
        <div className="p3-kbd-row">
          <span className="p3-display-label">{t.combos}</span>
          <span className="p3-kbd-combo">
            <Kbd>Ctrl</Kbd>
            <span aria-hidden="true">+</span>
            <Kbd>K</Kbd>
            <Kbd>Shift</Kbd>
            <span aria-hidden="true">+</span>
            <Kbd>Enter</Kbd>
            <Kbd>Cmd</Kbd>
            <span aria-hidden="true">+</span>
            <Kbd>K</Kbd>
          </span>
        </div>
        <div className="p3-kbd-row">
          <span className="p3-display-label">{t.macos}</span>
          <span className="p3-kbd-combo">
            <Kbd>⌘</Kbd>
            <span aria-hidden="true">+</span>
            <Kbd>K</Kbd>
          </span>
        </div>
        <div className="p3-kbd-row">
          <span className="p3-display-label">{t.windows}</span>
          <span className="p3-kbd-combo">
            <Kbd>Ctrl</Kbd>
            <span aria-hidden="true">+</span>
            <Kbd>K</Kbd>
          </span>
        </div>
        <div className="p3-kbd-row">
          <span className="p3-display-label">{t.longKeys}</span>
          <span className="p3-kbd-combo">
            <Kbd>PageDown</Kbd>
            <Kbd>Backspace</Kbd>
            <Kbd>Shift</Kbd>
            <span aria-hidden="true">+</span>
            <Kbd>Enter</Kbd>
          </span>
        </div>
      </div>
    </div>
  )
}

function SeparatorSection({ t }: { t: Copy }) {
  return (
    <div className="p3-display-block" data-testid="p3-separator-block">
      <div className="p3-display-heading">
        <h3>{t.separatorTitle}</h3>
        <p>{t.separatorLede}</p>
      </div>
      <div className="p3-separator-groups" data-testid="p3-separators">
        <div className="p3-separator-horizontal">
          <p>{t.above}</p>
          <Separator data-testid="p3-separator-horizontal" />
          <p>{t.below}</p>
        </div>
        <div className="p3-separator-toolbar">
          <Toolbar.Root aria-label={t.toolbarLabel} data-testid="p3-separator-toolbar">
            <Toolbar.Item size="md">{t.separatorRefresh}</Toolbar.Item>
            <Toolbar.Item size="md">{t.separatorFilter}</Toolbar.Item>
            <Separator orientation="vertical" data-testid="p3-separator-vertical" />
            <Toolbar.Item size="md">{t.separatorView}</Toolbar.Item>
            <Separator
              orientation="vertical"
              decorative
              data-testid="p3-separator-vertical-decorative"
            />
            <span className="p3-display-label">{t.separatorDecorative}</span>
          </Toolbar.Root>
        </div>
        <div className="p3-separator-horizontal">
          <p>{t.separatorSemantic}</p>
          <Separator data-testid="p3-separator-horizontal-semantic" />
          <p>{t.separatorDecorative}</p>
          <Separator decorative data-testid="p3-separator-horizontal-decorative" />
          <p>{t.below}</p>
        </div>
      </div>
    </div>
  )
}

export function P3DisplayShowcase({ lang }: { lang: Lang }) {
  const t = copy[lang]
  return (
    <section
      className="p3-display-showcase"
      id="display"
      data-testid="p3-display-showcase"
      aria-labelledby="display-title"
    >
      <header className="p3-display-showcase-intro">
        <p className="docs-eyebrow">{t.eyebrow}</p>
        <h2 id="display-title">{t.title}</h2>
        <p className="docs-lede">{t.lede}</p>
      </header>
      <AvatarMatrix t={t} />
      <BadgeSection t={t} lang={lang} />
      <KbdSection t={t} />
      <SeparatorSection t={t} />
    </section>
  )
}
