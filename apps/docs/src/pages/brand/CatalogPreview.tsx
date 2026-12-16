import type { ReactNode } from 'react'
import {
  Alert,
  Avatar,
  Badge,
  Button,
  Card,
  DescriptionList,
  EmptyState,
  IconButton,
  Kbd,
  Panel,
  Progress,
  Separator,
  Skeleton,
  Spinner,
  Table,
} from '@xunserver/xui'
import type { DocComponent } from '../../docs'
import type { Lang } from '../../router'
import { catalogCopy, type CatalogPreviewCopy } from './catalog-copy'

function StaticButton({
  children,
  variant = 'outline',
  size = 'sm',
}: {
  children: string
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
  size?: 'xs' | 'sm' | 'md'
}) {
  return <Button variant={variant} size={size} render={<span>{children}</span>} />
}

function Control({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <span className={className ? `x-catalog-control ${className}` : 'x-catalog-control'}>
      {children}
    </span>
  )
}

function Caret() {
  return <span className="x-catalog-caret" aria-hidden="true" />
}

function CheckRow({ state, label }: { state: 'checked' | 'indeterminate' | 'unchecked'; label: string }) {
  return (
    <span className="x-catalog-check-row">
      <span className="x-catalog-checkbox" data-state={state}>
        {state === 'checked' ? '✓' : state === 'indeterminate' ? '−' : ''}
      </span>
      <span>{label}</span>
    </span>
  )
}

function SwitchRow({ on, label }: { on: boolean; label: string }) {
  return (
    <span className="x-catalog-switch-row">
      <span className="x-catalog-switch" data-state={on ? 'checked' : 'unchecked'}>
        <span className="x-catalog-switch-thumb" />
      </span>
      <span>{label}</span>
    </span>
  )
}

function RadioRow({ selected, label }: { selected: boolean; label: string }) {
  return (
    <span className="x-catalog-radio-row">
      <span className="x-catalog-radio" data-state={selected ? 'checked' : 'unchecked'} />
      <span>{label}</span>
    </span>
  )
}

function MenuSurface({ items, className }: { items: readonly string[]; className?: string }) {
  return (
    <span className={className ? `x-catalog-menu ${className}` : 'x-catalog-menu'}>
      {items.map((item, index) => (
        <span key={`${item}-${index}`} className="x-catalog-menu-item">
          {item}
        </span>
      ))}
    </span>
  )
}

function CalendarPreview({ t }: { t: CatalogPreviewCopy }) {
  return (
    <div className="x-catalog-calendar">
      <span className="x-catalog-calendar-title">{t.month}</span>
      <div className="x-catalog-calendar-grid">
        {t.weekdays.map((day, index) => (
          <span key={`weekday-${index}`} className="x-catalog-calendar-weekday">
            {day}
          </span>
        ))}
        {t.days.map((day) => (
          <span
            key={day}
            className="x-catalog-calendar-day"
            data-x-selected={day === t.selectedDay ? '' : undefined}
          >
            {day}
          </span>
        ))}
      </div>
    </div>
  )
}

function ActionsPreview({ slug, t }: { slug: string; t: CatalogPreviewCopy }) {
  switch (slug) {
    case 'button':
      return (
        <div className="x-catalog-demo-row">
          <StaticButton variant="primary">{t.save}</StaticButton>
          <StaticButton variant="outline">{t.cancel}</StaticButton>
        </div>
      )
    case 'button-group':
      return (
        <div className="x-catalog-demo-row x-catalog-demo-row--joined">
          <StaticButton variant="outline">{t.save}</StaticButton>
          <StaticButton variant="outline">{t.apply}</StaticButton>
        </div>
      )
    case 'icon-button':
      return (
        <div className="x-catalog-demo-row">
          <IconButton
            label={t.refresh}
            variant="outline"
            size="md"
            render={<span>↻</span>}
          />
          <IconButton label={t.more} variant="ghost" size="md" render={<span>+</span>} />
        </div>
      )
    case 'toggle':
      return (
        <div className="x-catalog-demo-row">
          <StaticButton variant="secondary">{`✓ ${t.pins.pinned}`}</StaticButton>
        </div>
      )
    case 'toggle-group':
      return (
        <div className="x-catalog-demo-row x-catalog-demo-row--joined">
          <StaticButton variant="primary">{t.pins.day}</StaticButton>
          <StaticButton variant="outline">{t.pins.week}</StaticButton>
          <StaticButton variant="outline">{t.pins.month}</StaticButton>
        </div>
      )
    default:
      return <span className="x-catalog-generic-dot" />
  }
}

function FormsPreview({ slug, t }: { slug: string; t: CatalogPreviewCopy }) {
  switch (slug) {
    case 'calendar':
      return <CalendarPreview t={t} />
    case 'checkbox':
      return (
        <div className="x-catalog-stack">
          <CheckRow state="checked" label={t.remember} />
          <CheckRow state="indeterminate" label={t.partial} />
        </div>
      )
    case 'combobox':
      return (
        <div className="x-catalog-stack x-catalog-stack--tight">
          <Control className="x-catalog-control--field">
            <span>{t.symbolValue}</span>
            <Caret />
          </Control>
          <div className="x-catalog-option-list">
            <span className="x-catalog-option" data-x-selected="">
              {t.symbolValue}
            </span>
            <span className="x-catalog-option">{t.moreSymbols[0] ?? ''}</span>
          </div>
        </div>
      )
    case 'date-picker':
      return (
        <div className="x-catalog-stack x-catalog-stack--tight">
          <Control className="x-catalog-control--field">
            <span>{t.dateValue}</span>
            <span className="x-catalog-calendar-icon" />
          </Control>
          <div className="x-catalog-mini-days">
            {t.days.slice(3, 10).map((day) => (
              <span
                key={day}
                className="x-catalog-mini-day"
                data-x-selected={day === t.days[5] ? '' : undefined}
              >
                {day}
              </span>
            ))}
          </div>
        </div>
      )
    case 'field':
      return (
        <div className="x-catalog-stack">
          <span className="x-catalog-field-label">{t.emailLabel}</span>
          <Control className="x-catalog-control--field">
            <span>{t.emailValue}</span>
          </Control>
          <span className="x-catalog-field-help">{t.emailHelp}</span>
        </div>
      )
    case 'input':
      return <Control className="x-catalog-control--field x-catalog-control--empty">{t.searchInstrument}</Control>
    case 'input-group':
      return (
        <span className="x-catalog-input-group">
          <span className="x-catalog-input-addon">@</span>
          <Control className="x-catalog-control--field">xunserver</Control>
          <span className="x-catalog-input-addon">+</span>
        </span>
      )
    case 'native-select':
      return (
        <Control className="x-catalog-control--field">
          <span>{t.venueNasdaq}</span>
          <Caret />
        </Control>
      )
    case 'number-field':
      return (
        <Control className="x-catalog-control--field">
          <span>{t.quantityValue}</span>
          <span className="x-catalog-stepper">
            <span>−</span>
            <span>+</span>
          </span>
        </Control>
      )
    case 'radio-group':
      return (
        <div className="x-catalog-stack">
          <RadioRow selected label={t.daily} />
          <RadioRow selected={false} label={t.weekly} />
        </div>
      )
    case 'select':
      return (
        <div className="x-catalog-stack x-catalog-stack--tight">
          <Control className="x-catalog-control--field">
            <span>{t.symbolValue}</span>
            <Caret />
          </Control>
          <div className="x-catalog-option-list">
            <span className="x-catalog-option" data-x-selected="">
              <span>{t.symbolValue}</span>
              <span>✓</span>
            </span>
            <span className="x-catalog-option">{t.moreSymbols[0] ?? ''}</span>
          </div>
        </div>
      )
    case 'switch':
      return (
        <div className="x-catalog-stack">
          <SwitchRow on label={t.liveUpdates} />
          <SwitchRow on={false} label={t.autoRestart} />
        </div>
      )
    case 'textarea':
      return (
        <div className="x-catalog-control x-catalog-textarea">
          <span>{t.notesPlaceholder}</span>
        </div>
      )
    default:
      return <span className="x-catalog-generic-dot" />
  }
}

function OverlayPreview({ slug, t }: { slug: string; t: CatalogPreviewCopy }) {
  switch (slug) {
    case 'alert-dialog':
      return (
        <div className="x-catalog-dialog">
          <strong>{t.confirmDeleteTitle}</strong>
          <span>{t.confirmDeleteBody}</span>
          <div className="x-catalog-dialog-actions">
            <StaticButton variant="ghost" size="xs">
              {t.cancel}
            </StaticButton>
            <StaticButton variant="danger" size="xs">
              {t.remove}
            </StaticButton>
          </div>
        </div>
      )
    case 'dialog':
      return (
        <div className="x-catalog-dialog">
          <strong>{t.dialogTitle}</strong>
          <span>{t.dialogBody}</span>
          <div className="x-catalog-dialog-actions">
            <StaticButton variant="ghost" size="xs">
              {t.cancel}
            </StaticButton>
            <StaticButton variant="primary" size="xs">
              {t.save}
            </StaticButton>
          </div>
        </div>
      )
    case 'drawer':
      return (
        <div className="x-catalog-drawer-scene">
          <span className="x-catalog-scrim" />
          <div className="x-catalog-drawer">
            <strong>{t.drawerTitle}</strong>
            <span>{t.drawerBody}</span>
            <span className="x-catalog-line" />
            <span className="x-catalog-line x-catalog-line--short" />
          </div>
        </div>
      )
    case 'dropdown-menu':
      return (
        <div className="x-catalog-menu-scene">
          <MenuSurface items={[t.duplicate, t.export]} />
        </div>
      )
    case 'context-menu':
      return (
        <div className="x-catalog-menu-scene x-catalog-menu-scene--context">
          <span className="x-catalog-cursor" />
          <MenuSurface items={[t.rename, t.remove]} />
        </div>
      )
    case 'popover':
      return (
        <div className="x-catalog-popover-scene">
          <div className="x-catalog-popover">
            <strong>{t.popoverTitle}</strong>
            <span>{t.popoverBody}</span>
          </div>
        </div>
      )
    case 'tooltip':
      return (
        <div className="x-catalog-tooltip-scene">
          <span className="x-catalog-pill">{t.tooltipTrigger}</span>
          <span className="x-catalog-tooltip">{t.tooltipText}</span>
        </div>
      )
    default:
      return <span className="x-catalog-generic-dot" />
  }
}

function NavigationPreview({ slug, t }: { slug: string; t: CatalogPreviewCopy }) {
  switch (slug) {
    case 'accordion':
      return (
        <div className="x-catalog-list">
          <span className="x-catalog-list-row x-catalog-list-row--open">
            <span>{t.execution}</span>
            <span className="x-catalog-chevron" />
          </span>
          <span className="x-catalog-list-body">{t.executionBody}</span>
          <span className="x-catalog-list-row">
            <span>{t.risk}</span>
            <span className="x-catalog-chevron" />
          </span>
        </div>
      )
    case 'breadcrumb':
      return (
        <div className="x-catalog-breadcrumb">
          <span>{t.breadcrumbHome}</span>
          <span aria-hidden="true">›</span>
          <span>{t.breadcrumbCatalog}</span>
          <span aria-hidden="true">›</span>
          <strong>{t.breadcrumbCurrent}</strong>
        </div>
      )
    case 'collapsible':
      return (
        <div className="x-catalog-list">
          <span className="x-catalog-list-row x-catalog-list-row--open">
            <span>{t.advanced}</span>
            <span className="x-catalog-chevron" />
          </span>
          <span className="x-catalog-list-body">{t.advancedBody}</span>
        </div>
      )
    case 'pagination':
      return (
        <div className="x-catalog-pagination">
          <span className="x-catalog-page x-catalog-page--nav">‹</span>
          <span className="x-catalog-page x-catalog-page--current">1</span>
          <span className="x-catalog-page">2</span>
          <span className="x-catalog-page">3</span>
          <span className="x-catalog-page x-catalog-page--gap">...</span>
          <span className="x-catalog-page">8</span>
          <span className="x-catalog-page x-catalog-page--nav">›</span>
        </div>
      )
    case 'tabs':
      return (
        <div className="x-catalog-tabs">
          <div className="x-catalog-tab-list">
            <span className="x-catalog-tab" data-x-active="">
              {t.overview}
            </span>
            <span className="x-catalog-tab">{t.runs}</span>
            <span className="x-catalog-tab">{t.settings}</span>
          </div>
          <span className="x-catalog-tab-panel">{t.positions}</span>
        </div>
      )
    default:
      return <span className="x-catalog-generic-dot" />
  }
}

function FeedbackPreview({ slug, t }: { slug: string; t: CatalogPreviewCopy }) {
  switch (slug) {
    case 'alert':
      return (
        <Alert.Root tone="info" className="x-catalog-alert">
          <Alert.Title>{t.alertTitle}</Alert.Title>
          <Alert.Description>{t.alertBody}</Alert.Description>
        </Alert.Root>
      )
    case 'empty-state':
      return (
        <EmptyState.Root className="x-catalog-empty-preview">
          <EmptyState.Title>{t.emptyTitle}</EmptyState.Title>
          <EmptyState.Description>{t.emptyBody}</EmptyState.Description>
        </EmptyState.Root>
      )
    case 'progress':
      return (
        <div className="x-catalog-stack">
          <span className="x-catalog-field-label">{t.syncLabel}</span>
          <Progress value={64} max={100} label={t.syncLabel} />
        </div>
      )
    case 'skeleton':
      return (
        <div className="x-catalog-skeleton">
          <Skeleton shape="circle" style={{ width: 28, height: 28 }} />
          <div className="x-catalog-skeleton-lines">
            <Skeleton style={{ width: '82%', height: 10 }} />
            <Skeleton style={{ width: '58%', height: 10 }} />
          </div>
        </div>
      )
    case 'spinner':
      return (
        <div className="x-catalog-spinner">
          <Spinner size="md" label={t.loadingLabel} />
          <span>{t.loadingLabel}</span>
        </div>
      )
    case 'toast':
      return (
        <div className="x-catalog-toast-card">
          <Badge tone="success">✓</Badge>
          <span className="x-catalog-toast-text">
            <strong>{t.toastTitle}</strong>
            <span>{t.toastBody}</span>
          </span>
        </div>
      )
    default:
      return <span className="x-catalog-generic-dot" />
  }
}

function DisplayPreview({ slug, t }: { slug: string; t: CatalogPreviewCopy }) {
  switch (slug) {
    case 'avatar':
      return (
        <div className="x-catalog-demo-row">
          <Avatar name="Alex Chen" size="lg" />
          <Avatar name="Lin Xiao" size="sm" />
        </div>
      )
    case 'badge': {
      const tones = ['neutral', 'primary', 'success', 'warning', 'danger'] as const
      return (
        <div className="x-catalog-badge-row">
          {tones.map((tone, index) => (
            <Badge key={tone} tone={tone}>
              {t.badgeLabels[index] ?? ''}
            </Badge>
          ))}
        </div>
      )
    }
    case 'card':
      return (
        <Card.Root className="x-catalog-mini-card">
          <Card.Header>
            <Card.Title>{t.cardTitle}</Card.Title>
            <Card.Description>{t.cardBody}</Card.Description>
          </Card.Header>
        </Card.Root>
      )
    case 'description-list':
      return (
        <DescriptionList.Root className="x-catalog-description-list">
          <DescriptionList.Term>{t.descStatus}</DescriptionList.Term>
          <DescriptionList.Description>{t.descReady}</DescriptionList.Description>
          <DescriptionList.Term>{t.descId}</DescriptionList.Term>
          <DescriptionList.Description>STR-01</DescriptionList.Description>
        </DescriptionList.Root>
      )
    case 'kbd':
      return (
        <div className="x-catalog-kbd-row">
          <span>
            <Kbd>Ctrl</Kbd> <span>+</span> <Kbd>K</Kbd>
          </span>
          <Kbd>Esc</Kbd>
        </div>
      )
    case 'separator':
      return (
        <div className="x-catalog-separator-demo">
          <span>{t.execution}</span>
          <Separator orientation="horizontal" decorative />
          <span>{t.risk}</span>
        </div>
      )
    default:
      return <span className="x-catalog-generic-dot" />
  }
}

function DesktopPreview({ slug, t }: { slug: string; t: CatalogPreviewCopy }) {
  switch (slug) {
    case 'panel':
      return (
        <div className="x-catalog-panel-frame">
          <Panel.Root className="x-catalog-mini-panel">
            <Panel.Header>
              <span>{t.panelTitle}</span>
              <Badge tone="neutral">6</Badge>
            </Panel.Header>
            <Panel.Body>
              <div className="x-catalog-panel-rows">
                <span>{t.panelItem1}</span>
                <span>{t.panelItem2}</span>
              </div>
            </Panel.Body>
          </Panel.Root>
        </div>
      )
    case 'resizable':
      return (
        <div className="x-catalog-split">
          <div className="x-catalog-pane">
            <span>{t.navLabel}</span>
          </div>
          <div className="x-catalog-split-handle" />
          <div className="x-catalog-pane">
            <span>{t.contentLabel}</span>
            <span className="x-catalog-line" />
            <span className="x-catalog-line x-catalog-line--short" />
          </div>
        </div>
      )
    case 'toolbar':
      return (
        <div className="x-catalog-toolbar">
          <StaticButton variant="ghost">{t.refresh}</StaticButton>
          <StaticButton variant="ghost">{t.filter}</StaticButton>
          <StaticButton variant="outline">{t.columns}</StaticButton>
        </div>
      )
    default:
      return <span className="x-catalog-generic-dot" />
  }
}

function TablePreview({ t }: { t: CatalogPreviewCopy }) {
  const head = t.tableColumns
  return (
    <Table.Root className="x-catalog-mini-table">
      <Table.Header>
        <Table.Row>
          <Table.Head scope="col">{head[0] ?? ''}</Table.Head>
          <Table.Head scope="col">{head[1] ?? ''}</Table.Head>
          <Table.Head scope="col">{head[2] ?? ''}</Table.Head>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        <Table.Row>
          <Table.Cell>AAPL</Table.Cell>
          <Table.Cell>101.25</Table.Cell>
          <Table.Cell>
            <Badge tone="primary">{t.statusRunning}</Badge>
          </Table.Cell>
        </Table.Row>
        <Table.Row>
          <Table.Cell>MSFT</Table.Cell>
          <Table.Cell>402.10</Table.Cell>
          <Table.Cell>
            <Badge tone="neutral">{t.statusDraft}</Badge>
          </Table.Cell>
        </Table.Row>
      </Table.Body>
    </Table.Root>
  )
}

function DataGridPreview({ t }: { t: CatalogPreviewCopy }) {
  const rows = [
    ['EX-001', 'AAPL', '101.25'],
    ['EX-002', 'MSFT', '402.10'],
    ['EX-003', 'NVDA', '121.40'],
    ['EX-004', 'AMZN', '178.05'],
  ] as const
  return (
    <div className="x-catalog-mini-grid">
      <div className="x-catalog-mini-grid-row x-catalog-mini-grid-row--head">
        {t.gridColumns.map((column) => (
          <span key={column}>{column}</span>
        ))}
      </div>
      {rows.map((row, rowIndex) => (
        <div
          key={row[0]}
          className="x-catalog-mini-grid-row"
          data-x-selected={rowIndex === 1 ? '' : undefined}
        >
          {row.map((cell) => (
            <span key={cell}>{cell}</span>
          ))}
        </div>
      ))}
    </div>
  )
}

function UtilityPreview({ slug, t }: { slug: string; t: CatalogPreviewCopy }) {
  return (
    <div className="x-catalog-utility">
      <code className="x-catalog-utility-code">
        {slug === 'locale' ? 'LocaleProvider' : 'VisuallyHidden'}
      </code>
      <span>{slug === 'locale' ? t.localeNote : t.hiddenNote}</span>
    </div>
  )
}

export function CatalogPreview({
  component,
  lang,
}: {
  component: DocComponent
  lang: Lang
}) {
  const copy = catalogCopy[lang]
  const t = copy.preview
  switch (component.category) {
    case 'actions':
      return <ActionsPreview slug={component.slug} t={t} />
    case 'forms':
      return <FormsPreview slug={component.slug} t={t} />
    case 'overlay':
      return <OverlayPreview slug={component.slug} t={t} />
    case 'navigation':
      return <NavigationPreview slug={component.slug} t={t} />
    case 'feedback':
      return <FeedbackPreview slug={component.slug} t={t} />
    case 'display':
      return <DisplayPreview slug={component.slug} t={t} />
    case 'desktop':
      return <DesktopPreview slug={component.slug} t={t} />
    case 'data':
      return <TablePreview t={t} />
    case 'utility':
      return <UtilityPreview slug={component.slug} t={t} />
    case 'data-grid':
      return <DataGridPreview t={t} />
    default:
      return <span className="x-catalog-generic-dot" />
  }
}
