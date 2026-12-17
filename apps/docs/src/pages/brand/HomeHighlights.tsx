import { useEffect, useState } from 'react'
import {
  Badge,
  Button,
  DropdownMenu,
  Progress,
  Resizable,
  Select,
  Switch,
  Table,
  Toast,
  useToast,
} from '@xunserver/xui'
import { siteHref } from '../../base'
import type { Lang } from '../../router'
import { HomeForm } from '../../components/HomeForm'
import { homeCopy } from './home-copy'

function componentLink(lang: Lang, slug: string): string {
  return siteHref(lang === 'en' ? `/en/components/${slug}/` : `/components/${slug}/`)
}

function CardLinks({
  lang,
  items,
}: {
  lang: Lang
  items: ReadonlyArray<{ label: string; slug: string }>
}) {
  return (
    <footer className="x-home-card-links">
      {items.map((item) => (
        <a
          key={item.slug}
          data-x-highlight-link
          href={componentLink(lang, item.slug)}
        >
          {item.label} <span aria-hidden="true">↗</span>
        </a>
      ))}
    </footer>
  )
}

function ControlsPreview({ lang }: { lang: Lang }) {
  const copy = homeCopy[lang]
  const t = copy.highlights.controls
  const [symbol, setSymbol] = useState('aapl')
  const labels: Record<string, string> = {
    aapl: t.selectOptions[0] ?? '',
    msft: t.selectOptions[1] ?? '',
    nvda: t.selectOptions[2] ?? '',
  }
  const selectedLabel = labels[symbol] ?? t.selectPlaceholder
  return (
    <div className="x-home-card-preview x-home-controls-preview">
      <Button type="button" size="sm" variant="primary">
        {t.button}
      </Button>
      <Select.Root value={symbol} onValueChange={setSymbol}>
        <Select.Trigger aria-label={t.selectLabel}>
          <Select.Value placeholder={t.selectPlaceholder}>{selectedLabel}</Select.Value>
        </Select.Trigger>
        <Select.Content>
          <Select.Item value="aapl" textValue={labels.aapl}>
            {labels.aapl}
          </Select.Item>
          <Select.Item value="msft" textValue={labels.msft}>
            {labels.msft}
          </Select.Item>
          <Select.Item value="nvda" textValue={labels.nvda}>
            {labels.nvda}
          </Select.Item>
        </Select.Content>
      </Select.Root>
      <label className="x-home-switch-row">
        <Switch defaultChecked aria-label={t.switchLabel} />
        <span>{t.switchLabel}</span>
      </label>
    </div>
  )
}

function OverlayPreview({ lang }: { lang: Lang }) {
  const t = homeCopy[lang].highlights.overlays
  return (
    <div className="x-home-card-preview x-home-overlay-preview">
      <DropdownMenu.Root>
        <DropdownMenu.Trigger
          render={
            <Button size="sm" variant="outline">
              {t.trigger}
            </Button>
          }
        />
        <DropdownMenu.Content data-testid="home-highlight-menu">
          <DropdownMenu.Label>{t.label}</DropdownMenu.Label>
          <DropdownMenu.Item typeaheadText={t.duplicate}>{t.duplicate}</DropdownMenu.Item>
          <DropdownMenu.Item typeaheadText={t.export}>{t.export}</DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Root>
    </div>
  )
}

const dataTones = {
  running: 'primary',
  draft: 'neutral',
  failed: 'danger',
} as const

function DataPreview({ lang }: { lang: Lang }) {
  const copy = homeCopy[lang]
  const t = copy.highlights.data
  const statuses = copy.workbench.statuses
  return (
    <div className="x-home-card-preview x-home-data-preview">
      <Table.Root>
        <Table.Caption className="docs-visually-hidden">{t.caption}</Table.Caption>
        <Table.Header>
          <Table.Row>
            <Table.Head scope="col">{t.columns.symbol}</Table.Head>
            <Table.Head scope="col" className="x-home-num">
              {t.columns.price}
            </Table.Head>
            <Table.Head scope="col">{t.columns.status}</Table.Head>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {t.rows.map((row) => (
            <Table.Row key={row.symbol}>
              <Table.Head scope="row" className="x-home-mono">
                {row.symbol}
              </Table.Head>
              <Table.Cell className="x-home-num x-home-mono">{row.price}</Table.Cell>
              <Table.Cell>
                <Badge tone={dataTones[row.status]}>{statuses[row.status]}</Badge>
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table.Root>
    </div>
  )
}

function DesktopPreview({ lang }: { lang: Lang }) {
  const t = homeCopy[lang].highlights.desktop
  return (
    <div className="x-home-card-preview x-home-desktop-preview">
      <Resizable.Root className="x-home-resizable">
        <Resizable.Panel id="nav" initialSize="38%" minimum="28%" className="x-home-resizable-pane">
          <strong>{t.left}</strong>
          <span>{t.title}</span>
        </Resizable.Panel>
        <Resizable.Handle aria-label={t.handle} />
        <Resizable.Panel id="content" className="x-home-resizable-pane">
          <strong>{t.right}</strong>
          <span className="x-home-mini-line" aria-hidden="true" />
          <span className="x-home-mini-line x-home-mini-line--short" aria-hidden="true" />
        </Resizable.Panel>
      </Resizable.Root>
    </div>
  )
}

function ToastViewportGate() {
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    setMounted(true)
  }, [])
  return mounted ? <Toast.Viewport /> : null
}

function FeedbackPreview({ lang }: { lang: Lang }) {
  const copy = homeCopy[lang]
  const t = copy.highlights.feedback
  const toast = useToast()
  return (
    <div className="x-home-card-preview x-home-feedback-preview" data-testid="home-toast-demo">
      <Progress value={62} max={100} label={t.progressLabel} />
      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={() =>
          toast.show({
            title: t.toastTitle,
            description: t.toastBody,
            tone: 'success',
          })
        }
      >
        {t.toastTrigger}
      </Button>
    </div>
  )
}

export function HomeHighlights({ lang }: { lang: Lang }) {
  const copy = homeCopy[lang]
  const t = copy.highlights
  return (
    <section className="x-home-section x-home-highlights" data-testid="home-highlights">
      <header className="x-home-section-head">
        <div>
          <h2>{t.heading}</h2>
          <p className="x-home-section-lede">{t.lede}</p>
        </div>
      </header>
      <div className="x-home-highlight-grid">
        <article className="x-home-highlight" data-testid="home-highlight-controls">
          <header className="x-home-card-head">
            <p className="x-home-card-kicker">{t.groups.controls.title}</p>
            <p className="x-home-card-note">{t.groups.controls.note}</p>
          </header>
          <ControlsPreview lang={lang} />
          <CardLinks
            lang={lang}
            items={[
              { label: 'Button', slug: 'button' },
              { label: 'Select', slug: 'select' },
              { label: 'Switch', slug: 'switch' },
            ]}
          />
        </article>

        <HomeForm lang={lang} />

        <article className="x-home-highlight" data-testid="home-highlight-overlays">
          <header className="x-home-card-head">
            <p className="x-home-card-kicker">{t.groups.overlays.title}</p>
            <p className="x-home-card-note">{t.groups.overlays.note}</p>
          </header>
          <OverlayPreview lang={lang} />
          <CardLinks
            lang={lang}
            items={[
              { label: 'DropdownMenu', slug: 'dropdown-menu' },
              { label: 'Dialog', slug: 'dialog' },
            ]}
          />
        </article>

        <article className="x-home-highlight" data-testid="home-highlight-data">
          <header className="x-home-card-head">
            <p className="x-home-card-kicker">{t.groups.data.title}</p>
            <p className="x-home-card-note">{t.groups.data.note}</p>
          </header>
          <DataPreview lang={lang} />
          <CardLinks
            lang={lang}
            items={[
              { label: 'Table', slug: 'table' },
              { label: 'Badge', slug: 'badge' },
            ]}
          />
        </article>

        <article className="x-home-highlight" data-testid="home-highlight-desktop">
          <header className="x-home-card-head">
            <p className="x-home-card-kicker">{t.groups.desktop.title}</p>
            <p className="x-home-card-note">{t.groups.desktop.note}</p>
          </header>
          <DesktopPreview lang={lang} />
          <CardLinks
            lang={lang}
            items={[
              { label: 'Panel', slug: 'panel' },
              { label: 'Resizable', slug: 'resizable' },
            ]}
          />
        </article>

        <article className="x-home-highlight" data-testid="home-highlight-feedback">
          <header className="x-home-card-head">
            <p className="x-home-card-kicker">{t.groups.feedback.title}</p>
            <p className="x-home-card-note">{t.groups.feedback.note}</p>
          </header>
          <Toast.Provider
            max={1}
            duration={4000}
            label={lang === 'zh' ? '通知（首页反馈）' : 'Notifications (home feedback)'}
          >
            <FeedbackPreview lang={lang} />
            <ToastViewportGate />
          </Toast.Provider>
          <CardLinks
            lang={lang}
            items={[
              { label: 'Progress', slug: 'progress' },
              { label: 'Toast', slug: 'toast' },
            ]}
          />
        </article>
      </div>
    </section>
  )
}
