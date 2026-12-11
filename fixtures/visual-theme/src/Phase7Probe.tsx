'use client'

import { useEffect, useState, type ReactNode } from 'react'
import {
  Alert,
  Avatar,
  Calendar,
  DatePicker,
  Badge,
  Breadcrumb,
  Button,
  Card,
  DescriptionList,
  EmptyState,
  Kbd,
  LocaleProvider,
  Pagination,
  Progress,
  Separator,
  Skeleton,
  Spinner,
  Toast,
  useLocale,
  useToast,
} from '@xunserver/xui'

const COMPONENTS = [
  'date-picker',
  'calendar',
  'locale',
  'alert',
  'toast',
  'progress',
  'spinner',
  'skeleton',
  'empty-state',
  'badge',
  'avatar',
  'card',
  'kbd',
  'separator',
  'description-list',
  'breadcrumb',
  'pagination',
] as const
type Phase7Component = (typeof COMPONENTS)[number]

interface ProbeQuery {
  enabled: boolean
  component: Phase7Component | 'all'
  theme: string | undefined
  density: string | undefined
  state: string
  portal: boolean
}

function useProbeQuery(): ProbeQuery {
  const [query, setQuery] = useState<ProbeQuery>({
    enabled: false,
    component: 'all',
    theme: undefined,
    density: undefined,
    state: 'default',
    portal: false,
  })
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const component = params.get('component') as Phase7Component | null
    const isPhase7 = component !== null && (COMPONENTS as readonly string[]).includes(component)
    setQuery({
      enabled: params.has('probe') || isPhase7,
      component: component ?? 'all',
      theme: params.get('theme') ?? undefined,
      density: params.get('density') ?? undefined,
      state: params.get('state') ?? 'default',
      portal: params.has('portal'),
    })
  }, [])
  return query
}

function ToastDemo({ open, tone }: { open: boolean; tone: 'success' | 'danger' }) {
  const { show } = useToast()
  useEffect(() => {
    if (open) {
      show({
        title: 'Order filled',
        description: 'AAPL 10 @ 190.20',
        tone,
        duration: 60000,
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, tone])
  return <p>Toast queue demo</p>
}

function ToastTrigger({ tone }: { tone: 'success' | 'danger' }) {
  const { show } = useToast()
  return (
    <button
      type="button"
      data-testid="toast-trigger"
      onClick={() => show({ title: 'Saved', tone, duration: 60000 })}
    >
      Show toast
    </button>
  )
}

function usePortalHost(enabled: boolean): HTMLElement | null {
  const [host, setHost] = useState<HTMLElement | null>(null)
  useEffect(() => {
    if (!enabled) {
      setHost(null)
      return undefined
    }
    const element = document.createElement('div')
    document.body.append(element)
    setHost(element)
    return () => element.remove()
  }, [enabled])
  return host
}

function AlertSection({ tone }: { tone: 'neutral' | 'info' | 'success' | 'warning' | 'danger' }) {
  return (
    <section aria-label="alert gallery" data-testid="p7-alert">
      <Alert.Root tone={tone}>
        <Alert.Title>Session expiring</Alert.Title>
        <Alert.Description>Your session ends in 5 minutes.</Alert.Description>
        <Alert.Action>
          <Button size="sm">Extend</Button>
        </Alert.Action>
      </Alert.Root>
    </section>
  )
}

function ToastSection({
  open,
  tone,
  portal,
}: {
  open: boolean
  tone: 'success' | 'danger'
  portal: boolean
}) {
  const host = usePortalHost(portal)
  return (
    <section aria-label="toast gallery" data-testid="p7-toast">
      <Toast.Provider>
        <ToastDemo open={open} tone={tone} />
        <ToastTrigger tone={tone} />
        <Toast.Viewport container={portal ? host : undefined} />
      </Toast.Provider>
    </section>
  )
}

function ProgressSection({ indeterminate }: { indeterminate: boolean }) {
  return (
    <section aria-label="progress gallery" data-testid="p7-progress">
      {indeterminate ? <Progress label="Loading" /> : <Progress value={60} max={100} label="Progress" />}
    </section>
  )
}

function PaginationDemo({ initialPage }: { initialPage: number }) {
  const [page, setPage] = useState(initialPage)
  return (
    <div>
      <Pagination page={page} pageCount={10} onPageChange={setPage} />
      <output data-testid="pagination-page">{page}</output>
    </div>
  )
}

function Gallery() {
  return (
    <>
      <AlertSection tone="danger" />
      <ProgressSection indeterminate={false} />
      <section aria-label="spinner gallery" data-testid="p7-spinner">
        <Spinner size="md" label="Loading" />
      </section>
      <section aria-label="skeleton gallery" data-testid="p7-skeleton">
        <Skeleton shape="text" />
        <Skeleton shape="circle" />
        <Skeleton shape="rect" />
      </section>
      <section aria-label="empty state gallery" data-testid="p7-empty-state">
        <EmptyState.Root>
          <EmptyState.Title>No positions</EmptyState.Title>
          <EmptyState.Description>Open a position to begin.</EmptyState.Description>
          <EmptyState.Actions>
            <Button size="sm">Refresh</Button>
          </EmptyState.Actions>
        </EmptyState.Root>
      </section>
      <section aria-label="badge gallery" data-testid="p7-badge">
        <Badge tone="neutral">Neutral</Badge> <Badge tone="primary">Primary</Badge>{' '}
        <Badge tone="success">Success</Badge> <Badge tone="warning">Warning</Badge>{' '}
        <Badge tone="danger">Danger</Badge>
      </section>
      <section aria-label="avatar gallery" data-testid="p7-avatar">
        <Avatar name="Ada Lovelace" size="md" />
        <Avatar name="Grace Hopper" size="lg" shape="square" />
      </section>
      <section aria-label="card gallery" data-testid="p7-card">
        <Card.Root>
          <Card.Header>
            <Card.Title>Account summary</Card.Title>
            <Card.Description>Today</Card.Description>
          </Card.Header>
          <Card.Content>Balance and exposure.</Card.Content>
          <Card.Footer>
            <Button size="sm">View</Button>
          </Card.Footer>
        </Card.Root>
      </section>
      <section aria-label="kbd gallery" data-testid="p7-kbd">
        <Kbd>Ctrl</Kbd> + <Kbd>K</Kbd>
      </section>
      <section aria-label="separator gallery" data-testid="p7-separator">
        <Separator />
        <div style={{ display: 'flex', height: 40 }}>
          <span>Left</span>
          <Separator orientation="vertical" />
          <span>Right</span>
        </div>
      </section>
      <section aria-label="description list gallery" data-testid="p7-description-list">
        <DescriptionList.Root>
          <DescriptionList.Term>Symbol</DescriptionList.Term>
          <DescriptionList.Description>AAPL</DescriptionList.Description>
          <DescriptionList.Term>Quantity</DescriptionList.Term>
          <DescriptionList.Description>10</DescriptionList.Description>
        </DescriptionList.Root>
      </section>
      <section aria-label="breadcrumb gallery" data-testid="p7-breadcrumb" style={{ padding: 8 }}>
        <Breadcrumb.Root>
          <Breadcrumb.List>
            <Breadcrumb.Item>
              <Breadcrumb.Link href="#home">Home</Breadcrumb.Link>
            </Breadcrumb.Item>
            <Breadcrumb.Separator />
            <Breadcrumb.Item>
              <Breadcrumb.Link href="#positions">Positions</Breadcrumb.Link>
            </Breadcrumb.Item>
            <Breadcrumb.Separator />
            <Breadcrumb.Item>
              <Breadcrumb.Page>Details</Breadcrumb.Page>
            </Breadcrumb.Item>
          </Breadcrumb.List>
        </Breadcrumb.Root>
      </section>
      <section aria-label="pagination gallery" data-testid="p7-pagination" style={{ padding: 8 }}>
        <PaginationDemo initialPage={5} />
      </section>
    </>
  )
}


function LocaleButton() {
  return <Button size="sm">Locale {useLocale()}</Button>
}

function LocaleSection() {
  return (
    <section aria-label="locale gallery" data-testid="p7-locale">
      <LocaleProvider locale="de-DE">
        <LocaleButton />
      </LocaleProvider>
      <LocaleProvider locale="en">
        <LocaleButton />
      </LocaleProvider>
    </section>
  )
}


function CalendarSection({ state }: { state: string }) {
  return (
    <section aria-label="calendar gallery" data-testid="p7-calendar">
      <Calendar.Root
        today="2026-03-05"
        defaultValue={state === 'today' ? undefined : '2026-03-10'}
        min={state === 'minmax' ? '2026-03-03' : undefined}
        max={state === 'minmax' ? '2026-03-20' : undefined}
        disabled={state === 'disabled'}
        readOnly={state === 'readonly'}
      >
        <Calendar.Header />
        <Calendar.Grid />
      </Calendar.Root>
    </section>
  )
}


function DatePickerSection({ state }: { state: string }) {
  return (
    <section aria-label="date picker gallery" data-testid="p7-date-picker">
      <DatePicker.Root
        today="2026-03-05"
        defaultValue={state === 'empty' ? undefined : '2026-03-05'}
        defaultOpen={state === 'open'}
        disabled={state === 'disabled'}
        invalid={state === 'invalid'}
      >
        <DatePicker.Input />
        <DatePicker.Trigger />
        <DatePicker.Content />
        <DatePicker.Clear />
      </DatePicker.Root>
    </section>
  )
}

function renderSection(query: ProbeQuery): ReactNode {
  switch (query.component) {
    case 'date-picker':
      return <DatePickerSection state={query.state} />
    case 'calendar':
      return <CalendarSection state={query.state} />
    case 'locale':
      return <LocaleSection />
    case 'alert':
      return <AlertSection tone={query.state === 'info' ? 'info' : 'danger'} />
    case 'toast':
      return (
        <ToastSection
          open={query.state === 'open' || query.state === 'danger'}
          tone={query.state === 'danger' ? 'danger' : 'success'}
          portal={query.portal}
        />
      )
    case 'progress':
      return <ProgressSection indeterminate={query.state === 'indeterminate'} />
    case 'spinner':
      return (
        <section aria-label="spinner gallery" data-testid="p7-spinner">
          <Spinner size="md" label="Loading" />
        </section>
      )
    case 'skeleton':
      return (
        <section aria-label="skeleton gallery" data-testid="p7-skeleton">
          <Skeleton shape="text" />
          <Skeleton shape="circle" />
          <Skeleton shape="rect" />
        </section>
      )
    case 'empty-state':
      return (
        <section aria-label="empty state gallery" data-testid="p7-empty-state">
          <EmptyState.Root>
            <EmptyState.Title>No positions</EmptyState.Title>
            <EmptyState.Description>Open a position to begin.</EmptyState.Description>
            <EmptyState.Actions>
              <Button size="sm">Refresh</Button>
            </EmptyState.Actions>
          </EmptyState.Root>
        </section>
      )
    case 'badge':
      return (
        <section aria-label="badge gallery" data-testid="p7-badge">
          <Badge tone="neutral">Neutral</Badge> <Badge tone="primary">Primary</Badge>{' '}
          <Badge tone="success">Success</Badge> <Badge tone="warning">Warning</Badge>{' '}
          <Badge tone="danger">Danger</Badge>
        </section>
      )
    case 'avatar':
      return (
        <section aria-label="avatar gallery" data-testid="p7-avatar">
          <Avatar name="Ada Lovelace" size="md" />
          <Avatar name="Grace Hopper" size="lg" shape="square" />
        </section>
      )
    case 'card':
      return (
        <section aria-label="card gallery" data-testid="p7-card">
          <Card.Root>
            <Card.Header>
              <Card.Title>Account summary</Card.Title>
              <Card.Description>Today</Card.Description>
            </Card.Header>
            <Card.Content>Balance and exposure.</Card.Content>
            <Card.Footer>
              <Button size="sm">View</Button>
            </Card.Footer>
          </Card.Root>
        </section>
      )
    case 'kbd':
      return (
        <section aria-label="kbd gallery" data-testid="p7-kbd">
          <Kbd>Ctrl</Kbd> + <Kbd>K</Kbd>
        </section>
      )
    case 'separator':
      return (
        <section aria-label="separator gallery" data-testid="p7-separator">
          <Separator />
          <div style={{ display: 'flex', height: 40 }}>
            <span>Left</span>
            <Separator orientation="vertical" />
            <span>Right</span>
          </div>
        </section>
      )
    case 'description-list':
      return (
        <section aria-label="description list gallery" data-testid="p7-description-list">
          <DescriptionList.Root>
            <DescriptionList.Term>Symbol</DescriptionList.Term>
            <DescriptionList.Description>AAPL</DescriptionList.Description>
            <DescriptionList.Term>Quantity</DescriptionList.Term>
            <DescriptionList.Description>10</DescriptionList.Description>
          </DescriptionList.Root>
        </section>
      )
    case 'breadcrumb':
      return (
        <section aria-label="breadcrumb gallery" data-testid="p7-breadcrumb" style={{ padding: 8 }}>
          <Breadcrumb.Root>
            <Breadcrumb.List>
              <Breadcrumb.Item>
                <Breadcrumb.Link href="#home">Home</Breadcrumb.Link>
              </Breadcrumb.Item>
              <Breadcrumb.Separator />
              <Breadcrumb.Item>
                <Breadcrumb.Link href="#positions">Positions</Breadcrumb.Link>
              </Breadcrumb.Item>
              <Breadcrumb.Separator />
              <Breadcrumb.Item>
                <Breadcrumb.Page>Details</Breadcrumb.Page>
              </Breadcrumb.Item>
            </Breadcrumb.List>
          </Breadcrumb.Root>
        </section>
      )
    case 'pagination':
      return (
        <section aria-label="pagination gallery" data-testid="p7-pagination" style={{ padding: 8 }}>
          <PaginationDemo
            initialPage={query.state === 'first' ? 1 : query.state === 'last' ? 10 : 5}
          />
        </section>
      )
    default:
      return null
  }
}

export function Phase7Probe() {
  const query = useProbeQuery()
  if (!query.enabled) return null
  const scopeProps: Record<string, string> = { 'data-testid': 'phase7-probe' }
  if (query.theme !== undefined) scopeProps['data-xui-theme'] = query.theme
  if (query.density !== undefined) scopeProps['data-xui-density'] = query.density
  if (query.component !== 'all') {
    return <div {...scopeProps}>{renderSection(query)}</div>
  }
  return (
    <div {...scopeProps}>
      <Gallery />
    </div>
  )
}
