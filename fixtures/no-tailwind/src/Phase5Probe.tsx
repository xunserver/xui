'use client'

import { useEffect, useState } from 'react'
import { ModalFloatingProbe } from './ModalFloatingProbe.js'
import { PortalScopeProbe } from './PortalScopeProbe.js'
import {
  Accordion,
  AlertDialog,
  Button,
  Collapsible,
  ContextMenu,
  Dialog,
  Drawer,
  DropdownMenu,
  Input,
  Popover,
  Select,
  Tabs,
  Tooltip,
} from '@xunserver/xui'

interface ProbeQuery {
  enabled: boolean
  component: string
  theme: string | undefined
  density: string | undefined
  state: string
}

const ALL_COMPONENTS = [
  'tooltip',
  'dropdown-menu',
  'context-menu',
  'alert-dialog',
  'drawer',
  'tabs',
  'accordion',
  'collapsible',
] as const

function useProbeQuery(): ProbeQuery {
  const [query, setQuery] = useState<ProbeQuery>({
    enabled: false,
    component: 'all',
    theme: undefined,
    density: undefined,
    state: 'default',
  })
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const component = params.get('component')
    setQuery({
      enabled:
        params.has('probe') ||
        (component !== null && (ALL_COMPONENTS as readonly string[]).includes(component)),
      component: component ?? 'all',
      theme: params.get('theme') ?? undefined,
      density: params.get('density') ?? undefined,
      state: params.get('state') ?? 'default',
    })
  }, [])
  return query
}

function TooltipSection({ open }: { open: boolean }) {
  return (
    <section aria-label="tooltip probe" data-testid="p5-tooltip">
      <Tooltip.Provider>
        <Tooltip.Root defaultOpen={open}>
          <Tooltip.Trigger data-testid="p5-tooltip-trigger">Hover for help</Tooltip.Trigger>
          <Tooltip.Content side="top" align="center">
            Non-interactive hint
          </Tooltip.Content>
        </Tooltip.Root>
      </Tooltip.Provider>
    </section>
  )
}

function DropdownMenuSection({ open }: { open: boolean }) {
  return (
    <section aria-label="dropdown menu probe" data-testid="p5-dropdown-menu">
      <DropdownMenu.Root defaultOpen={open}>
        <DropdownMenu.Trigger data-testid="p5-menu-trigger">Actions</DropdownMenu.Trigger>
        <DropdownMenu.Content>
          <DropdownMenu.Label>Trade</DropdownMenu.Label>
          <DropdownMenu.Item typeaheadText="Buy">Buy</DropdownMenu.Item>
          <DropdownMenu.Item typeaheadText="Sell" disabled>
            Sell
          </DropdownMenu.Item>
          <DropdownMenu.Separator />
          <DropdownMenu.CheckboxItem defaultChecked typeaheadText="Auto">
            Auto refresh
          </DropdownMenu.CheckboxItem>
          <DropdownMenu.RadioGroup defaultValue="day">
            <DropdownMenu.RadioItem value="day" typeaheadText="Day">
              Day
            </DropdownMenu.RadioItem>
            <DropdownMenu.RadioItem value="week" typeaheadText="Week">
              Week
            </DropdownMenu.RadioItem>
          </DropdownMenu.RadioGroup>
          <DropdownMenu.Sub>
            <DropdownMenu.SubTrigger typeaheadText="More">More</DropdownMenu.SubTrigger>
            <DropdownMenu.SubContent>
              <DropdownMenu.Item typeaheadText="Export">Export</DropdownMenu.Item>
              <DropdownMenu.Sub>
                <DropdownMenu.SubTrigger typeaheadText="Nested">Nested</DropdownMenu.SubTrigger>
                <DropdownMenu.SubContent>
                  <DropdownMenu.Item typeaheadText="Inner">Inner</DropdownMenu.Item>
                </DropdownMenu.SubContent>
              </DropdownMenu.Sub>
            </DropdownMenu.SubContent>
          </DropdownMenu.Sub>
        </DropdownMenu.Content>
      </DropdownMenu.Root>
    </section>
  )
}

function ContextMenuSection({ open }: { open: boolean }) {
  return (
    <section aria-label="context menu probe" data-testid="p5-context-menu">
      <ContextMenu.Root defaultOpen={open}>
        <ContextMenu.Trigger data-testid="p5-context-region" tabIndex={-1}>
          Right-click this region
        </ContextMenu.Trigger>
        <ContextMenu.Content>
          <ContextMenu.Item typeaheadText="Copy">Copy</ContextMenu.Item>
          <ContextMenu.Item typeaheadText="Paste" disabled>
            Paste
          </ContextMenu.Item>
          <ContextMenu.Sub>
            <ContextMenu.SubTrigger typeaheadText="More">More</ContextMenu.SubTrigger>
            <ContextMenu.SubContent>
              <ContextMenu.Item typeaheadText="Export">Export</ContextMenu.Item>
              <ContextMenu.Sub>
                <ContextMenu.SubTrigger typeaheadText="Nested">Nested</ContextMenu.SubTrigger>
                <ContextMenu.SubContent>
                  <ContextMenu.Item typeaheadText="Inner">Inner</ContextMenu.Item>
                </ContextMenu.SubContent>
              </ContextMenu.Sub>
            </ContextMenu.SubContent>
          </ContextMenu.Sub>
        </ContextMenu.Content>
      </ContextMenu.Root>
    </section>
  )
}

function AlertDialogSection({ open }: { open: boolean }) {
  return (
    <section aria-label="alert dialog probe" data-testid="p5-alert-dialog">
      <AlertDialog.Root defaultOpen={open}>
        <AlertDialog.Trigger data-testid="p5-alert-trigger">Delete trade</AlertDialog.Trigger>
        <AlertDialog.Content>
          <AlertDialog.Header>
            <AlertDialog.Title>Delete trade?</AlertDialog.Title>
            <AlertDialog.Description>This cannot be undone.</AlertDialog.Description>
          </AlertDialog.Header>
          <AlertDialog.Body>Deleting removes the order from the blotter.</AlertDialog.Body>
          <AlertDialog.Footer>
            <AlertDialog.Cancel
              data-testid="p5-alert-cancel"
              render={<Button variant="ghost" />}
            >
              Cancel
            </AlertDialog.Cancel>
            <AlertDialog.Action
              data-testid="p5-alert-action"
              render={<Button variant="danger" />}
            >
              Delete
            </AlertDialog.Action>
          </AlertDialog.Footer>
        </AlertDialog.Content>
      </AlertDialog.Root>
    </section>
  )
}

function DrawerSection({ open, side }: { open: boolean; side: 'right' | 'left' | 'top' | 'bottom' }) {
  return (
    <section aria-label="drawer probe" data-testid="p5-drawer">
      <Drawer.Root defaultOpen={open}>
        <Drawer.Trigger data-testid="p5-drawer-trigger">Open filters</Drawer.Trigger>
        <Drawer.Content side={side}>
          <Drawer.Header>
            <Drawer.Title>Filters</Drawer.Title>
            <Drawer.Description>Refine the blotter.</Drawer.Description>
          </Drawer.Header>
          <Drawer.Body data-testid="p5-drawer-body">
            {Array.from({ length: 24 }, (_, index) => (
              <p key={index}>Filter row {index + 1}</p>
            ))}
          </Drawer.Body>
          <Drawer.Footer>
            <Drawer.Close>Close</Drawer.Close>
          </Drawer.Footer>
        </Drawer.Content>
      </Drawer.Root>
    </section>
  )
}

function TabsSection({ selected }: { selected: boolean }) {
  return (
    <section aria-label="tabs probe" data-testid="p5-tabs">
      <Tabs.Root defaultValue={selected ? 'overview' : undefined}>
        <Tabs.List>
          <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
          <Tabs.Trigger value="activity">Activity</Tabs.Trigger>
          <Tabs.Trigger value="disabled" disabled>
            Disabled
          </Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="overview">
          <Input data-testid="p5-tabs-input" aria-label="Preserved" defaultValue="kept" />
        </Tabs.Content>
        <Tabs.Content value="activity">Activity panel</Tabs.Content>
        <Tabs.Content value="disabled">Disabled panel</Tabs.Content>
      </Tabs.Root>
    </section>
  )
}

function AccordionSection({ open }: { open: boolean }) {
  return (
    <section aria-label="accordion probe" data-testid="p5-accordion">
      <Accordion.Root selectionMode="single" allowCollapse defaultValue={open ? 'a' : undefined}>
        <Accordion.Item value="a">
          <Accordion.Header>
            <Accordion.Trigger>
              Positions
              <Accordion.Indicator />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>Position details</Accordion.Content>
        </Accordion.Item>
        <Accordion.Item value="b" disabled>
          <Accordion.Header>
            <Accordion.Trigger>Disabled section</Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>Hidden details</Accordion.Content>
        </Accordion.Item>
      </Accordion.Root>
    </section>
  )
}

function CollapsibleSection({ open }: { open: boolean }) {
  return (
    <section aria-label="collapsible probe" data-testid="p5-collapsible">
      <Collapsible.Root defaultOpen={open}>
        <Collapsible.Trigger>
          Advanced
          <Collapsible.Indicator />
        </Collapsible.Trigger>
        <Collapsible.Content>Advanced settings</Collapsible.Content>
      </Collapsible.Root>
    </section>
  )
}

function ControlledNoTriggerSection() {
  const [companyOpen, setCompanyOpen] = useState(false)
  const [lightOpen, setLightOpen] = useState(false)
  return (
    <>
      <section data-xui-theme="company" data-xui-density="compact" data-testid="p5-no-trigger-company">
        <Button data-testid="p5-no-trigger-company-open" onClick={() => setCompanyOpen(true)}>
          Open company dialog
        </Button>
        <AlertDialog.Root open={companyOpen} onOpenChange={setCompanyOpen}>
          <AlertDialog.Content data-testid="p5-no-trigger-company-content">
            <AlertDialog.Header>
              <AlertDialog.Title>Company dialog</AlertDialog.Title>
            </AlertDialog.Header>
            <AlertDialog.Footer>
              <AlertDialog.Cancel>Close</AlertDialog.Cancel>
            </AlertDialog.Footer>
          </AlertDialog.Content>
        </AlertDialog.Root>
      </section>
      <section data-xui-theme="trading-light" data-xui-density="compact" data-testid="p5-no-trigger-light">
        <Button data-testid="p5-no-trigger-light-open" onClick={() => setLightOpen(true)}>
          Open light drawer
        </Button>
        <Drawer.Root open={lightOpen} onOpenChange={setLightOpen}>
          <Drawer.Content data-testid="p5-no-trigger-light-content">
            <Drawer.Header>
              <Drawer.Title>Light drawer</Drawer.Title>
            </Drawer.Header>
            <Drawer.Body>No trigger, controlled open.</Drawer.Body>
          </Drawer.Content>
        </Drawer.Root>
      </section>
    </>
  )
}

function ControlledDialogSection() {
  const [open, setOpen] = useState(false)
  const [changes, setChanges] = useState<string[]>([])
  return (
    <section aria-label="controlled dialog probe" data-testid="p5-controlled-dialog">
      <Button
        data-testid="p5-controlled-dialog-trigger"
        onClick={() => {
          setChanges((previous) => [...previous, 'opened'])
          setOpen(true)
        }}
      >
        Controlled dialog
      </Button>
      <Dialog.Root
        open={open}
        onOpenChange={(next) => {
          setChanges((previous) => [...previous, String(next)])
          setOpen(next)
        }}
      >
        <Dialog.Content>
          <Dialog.Header>
            <Dialog.Title>Controlled dialog</Dialog.Title>
          </Dialog.Header>
          <Dialog.Body>Controlled body</Dialog.Body>
        </Dialog.Content>
      </Dialog.Root>
      <output data-testid="p5-controlled-dialog-changes">{changes.join(',')}</output>
    </section>
  )
}

function NestedThreeSection() {
  const [clicks, setClicks] = useState(0)
  return (
    <section aria-label="three level nested probe" data-testid="p5-nested-three">
      <Dialog.Root>
        <Dialog.Trigger data-testid="p5-three-dialog-trigger">Open dialog</Dialog.Trigger>
        <Dialog.Content data-testid="p5-three-dialog-content">
          <Dialog.Header>
            <Dialog.Title>Level one</Dialog.Title>
          </Dialog.Header>
          <button type="button" data-testid="p5-three-dialog-button" onClick={() => setClicks((value) => value + 1)}>
            Outer action
          </button>
          <output data-testid="p5-three-dialog-clicks">{clicks}</output>
          <Drawer.Root>
            <Drawer.Trigger data-testid="p5-three-drawer-trigger">Open drawer</Drawer.Trigger>
            <Drawer.Content data-testid="p5-three-drawer-content">
              <Drawer.Header>
                <Drawer.Title>Level two</Drawer.Title>
              </Drawer.Header>
              <Drawer.Body>
                <AlertDialog.Root>
                  <AlertDialog.Trigger data-testid="p5-three-alert-trigger">
                    Open alert
                  </AlertDialog.Trigger>
                  <AlertDialog.Content data-testid="p5-three-alert-content">
                    <AlertDialog.Header>
                      <AlertDialog.Title>Level three</AlertDialog.Title>
                    </AlertDialog.Header>
                    <AlertDialog.Footer>
                      <AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
                    </AlertDialog.Footer>
                  </AlertDialog.Content>
                </AlertDialog.Root>
              </Drawer.Body>
            </Drawer.Content>
          </Drawer.Root>
        </Dialog.Content>
      </Dialog.Root>
    </section>
  )
}

function DialogFloatingSection() {
  return (
    <section aria-label="dialog floating probe" data-testid="p5-dialog-floating">
      <Dialog.Root>
        <Dialog.Trigger data-testid="p5-dialog-floating-trigger">Open dialog</Dialog.Trigger>
        <Dialog.Content>
          <Dialog.Header>
            <Dialog.Title>Dialog with floating content</Dialog.Title>
          </Dialog.Header>
          <Popover.Root>
            <Popover.Trigger data-testid="p5-dialog-popover-trigger">Popover</Popover.Trigger>
            <Popover.Content data-testid="p5-dialog-popover-content">Popover body</Popover.Content>
          </Popover.Root>
          <Select.Root defaultValue="a">
            <Select.Trigger data-testid="p5-dialog-select-trigger">Select</Select.Trigger>
            <Select.Content data-testid="p5-dialog-select-content">
              <Select.Item value="a">A</Select.Item>
            </Select.Content>
          </Select.Root>
          <Tooltip.Provider>
            <Tooltip.Root>
              <Tooltip.Trigger data-testid="p5-dialog-tooltip-trigger">Tooltip</Tooltip.Trigger>
              <Tooltip.Content data-testid="p5-dialog-tooltip-content">Hint</Tooltip.Content>
            </Tooltip.Root>
          </Tooltip.Provider>
        </Dialog.Content>
      </Dialog.Root>
    </section>
  )
}

function NestedSection() {
  return (
    <section aria-label="nested probe" data-testid="p5-nested">
      <Dialog.Root>
        <Dialog.Trigger data-testid="p5-nested-dialog-trigger">Open dialog</Dialog.Trigger>
        <Dialog.Content>
          <Dialog.Header>
            <Dialog.Title>Nested menu</Dialog.Title>
          </Dialog.Header>
          <DropdownMenu.Root>
            <DropdownMenu.Trigger data-testid="p5-nested-menu-trigger">Menu in dialog</DropdownMenu.Trigger>
            <DropdownMenu.Content>
              <DropdownMenu.Item>Inside item</DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Root>
        </Dialog.Content>
      </Dialog.Root>
      <Drawer.Root>
        <Drawer.Trigger data-testid="p5-nested-drawer-trigger">Open drawer</Drawer.Trigger>
        <Drawer.Content>
          <Drawer.Header>
            <Drawer.Title>Nested alert</Drawer.Title>
          </Drawer.Header>
          <Drawer.Body>
            <AlertDialog.Root>
              <AlertDialog.Trigger data-testid="p5-nested-alert-trigger">Alert in drawer</AlertDialog.Trigger>
              <AlertDialog.Content>
                <AlertDialog.Header>
                  <AlertDialog.Title>Confirm</AlertDialog.Title>
                </AlertDialog.Header>
                <AlertDialog.Footer>
                  <AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
                  <AlertDialog.Action>Confirm</AlertDialog.Action>
                </AlertDialog.Footer>
              </AlertDialog.Content>
            </AlertDialog.Root>
          </Drawer.Body>
        </Drawer.Content>
      </Drawer.Root>
    </section>
  )
}

function renderSection(query: ProbeQuery) {
  const open = query.state === 'open' || query.state.startsWith('open-')
  const side = (query.state.replace('open-', '') || 'right') as 'right' | 'left' | 'top' | 'bottom'
  switch (query.component) {
    case 'tooltip':
      return <TooltipSection open={open} />
    case 'dropdown-menu':
      return <DropdownMenuSection open={open} />
    case 'context-menu':
      return <ContextMenuSection open={open} />
    case 'alert-dialog':
      return <AlertDialogSection open={open} />
    case 'drawer':
      return <DrawerSection open={open} side={side} />
    case 'tabs':
      return <TabsSection selected={query.state !== 'unselected'} />
    case 'accordion':
      return <AccordionSection open={open} />
    case 'collapsible':
      return <CollapsibleSection open={open} />
    default:
      return null
  }
}

export function Phase5Probe() {
  const query = useProbeQuery()
  if (!query.enabled) return null
  const scopeProps: Record<string, string> = { 'data-testid': 'phase5-probe' }
  if (query.theme !== undefined) scopeProps['data-xui-theme'] = query.theme
  if (query.density !== undefined) scopeProps['data-xui-density'] = query.density

  if (query.component !== 'all') {
    return <div {...scopeProps}>{renderSection(query)}</div>
  }

  return (
    <div {...scopeProps}>
      <TooltipSection open={false} />
      <DropdownMenuSection open={false} />
      <ContextMenuSection open={false} />
      <AlertDialogSection open={false} />
      <DrawerSection open={false} side="right" />
      <TabsSection selected />
      <AccordionSection open={false} />
      <CollapsibleSection open={false} />
      <NestedSection />
      <NestedThreeSection />
      <DialogFloatingSection />
      <ControlledDialogSection />
      <ControlledNoTriggerSection />
      <ModalFloatingProbe />
      {new URLSearchParams(window.location.search).get('scope') !== null ? (
        <PortalScopeProbe
          theme={
            new URLSearchParams(window.location.search).get('scope') === 'company'
              ? 'company'
              : 'trading-light'
          }
        />
      ) : null}
    </div>
  )
}
