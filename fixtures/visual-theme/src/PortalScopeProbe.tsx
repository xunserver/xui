'use client'

import { useState } from 'react'
import {
  AlertDialog,
  Button,
  Combobox,
  ContextMenu,
  Dialog,
  Drawer,
  DropdownMenu,
  Popover,
  Select,
  Tooltip,
} from '@xunserver/xui'

type Theme = string

export function PortalScopeProbe({ theme }: { theme: Theme }) {
  const [dialogOpen, setDialogOpen] = useState(false)
  const [alertOpen, setAlertOpen] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [popoverOpen, setPopoverOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [contextOpen, setContextOpen] = useState(false)
  const [tooltipOpen, setTooltipOpen] = useState(false)
  const [selectOpen, setSelectOpen] = useState(false)
  const [comboboxOpen, setComboboxOpen] = useState(false)
  const [priorityOpen, setPriorityOpen] = useState(false)

  return (
    <div data-testid="portal-scope-probe">
      <section data-xui-theme={theme} data-xui-density="compact" data-testid="scope-dialog">
        <Button data-testid="scope-dialog-open" onClick={() => setDialogOpen(true)}>
          Open dialog
        </Button>
        <Dialog.Root open={dialogOpen} onOpenChange={setDialogOpen}>
          <Dialog.Content data-testid="scope-dialog-content">
            <Dialog.Header>
              <Dialog.Title>Scoped dialog</Dialog.Title>
            </Dialog.Header>
          </Dialog.Content>
        </Dialog.Root>
      </section>

      <section data-xui-theme={theme} data-xui-density="compact" data-testid="scope-alert-dialog">
        <Button data-testid="scope-alert-dialog-open" onClick={() => setAlertOpen(true)}>
          Open alert
        </Button>
        <AlertDialog.Root open={alertOpen} onOpenChange={setAlertOpen}>
          <AlertDialog.Content data-testid="scope-alert-dialog-content">
            <AlertDialog.Header>
              <AlertDialog.Title>Scoped alert</AlertDialog.Title>
            </AlertDialog.Header>
          </AlertDialog.Content>
        </AlertDialog.Root>
      </section>

      <section data-xui-theme={theme} data-xui-density="compact" data-testid="scope-drawer">
        <Button data-testid="scope-drawer-open" onClick={() => setDrawerOpen(true)}>
          Open drawer
        </Button>
        <Drawer.Root open={drawerOpen} onOpenChange={setDrawerOpen}>
          <Drawer.Content data-testid="scope-drawer-content">
            <Drawer.Header>
              <Drawer.Title>Scoped drawer</Drawer.Title>
            </Drawer.Header>
          </Drawer.Content>
        </Drawer.Root>
      </section>

      <section data-xui-theme={theme} data-xui-density="compact" data-testid="scope-popover">
        <Button data-testid="scope-popover-open" onClick={() => setPopoverOpen(true)}>
          Open popover
        </Button>
        <Popover.Root open={popoverOpen} onOpenChange={setPopoverOpen}>
          <Popover.Content data-testid="scope-popover-content">Scoped popover</Popover.Content>
        </Popover.Root>
      </section>

      <section data-xui-theme={theme} data-xui-density="compact" data-testid="scope-dropdown-menu">
        <Button data-testid="scope-dropdown-menu-open" onClick={() => setMenuOpen(true)}>
          Open menu
        </Button>
        <DropdownMenu.Root open={menuOpen} onOpenChange={setMenuOpen}>
          <DropdownMenu.Content data-testid="scope-dropdown-menu-content">
            <DropdownMenu.Item>Item</DropdownMenu.Item>
          </DropdownMenu.Content>
        </DropdownMenu.Root>
      </section>

      <section data-xui-theme={theme} data-xui-density="compact" data-testid="scope-context-menu">
        <Button data-testid="scope-context-menu-open" onClick={() => setContextOpen(true)}>
          Open context menu
        </Button>
        <ContextMenu.Root open={contextOpen} onOpenChange={setContextOpen}>
          <ContextMenu.Content data-testid="scope-context-menu-content">
            <ContextMenu.Item>Item</ContextMenu.Item>
          </ContextMenu.Content>
        </ContextMenu.Root>
      </section>

      <section data-xui-theme={theme} data-xui-density="compact" data-testid="scope-tooltip">
        <Button data-testid="scope-tooltip-open" onClick={() => setTooltipOpen(true)}>
          Open tooltip
        </Button>
        <Tooltip.Provider>
          <Tooltip.Root open={tooltipOpen} onOpenChange={setTooltipOpen}>
            <Tooltip.Content data-testid="scope-tooltip-content">Scoped tooltip</Tooltip.Content>
          </Tooltip.Root>
        </Tooltip.Provider>
      </section>

      <section data-xui-theme={theme} data-xui-density="compact" data-testid="scope-select">
        <Button data-testid="scope-select-open" onClick={() => setSelectOpen(true)}>
          Open select
        </Button>
        <Select.Root open={selectOpen} onOpenChange={setSelectOpen} value="a">
          <Select.Content data-testid="scope-select-content">
            <Select.Item value="a">A</Select.Item>
          </Select.Content>
        </Select.Root>
      </section>

      <section data-xui-theme={theme} data-xui-density="compact" data-testid="scope-combobox">
        <Button data-testid="scope-combobox-open" onClick={() => setComboboxOpen(true)}>
          Open combobox
        </Button>
        <Combobox.Root open={comboboxOpen} onOpenChange={setComboboxOpen} value="">
          <Combobox.Content data-testid="scope-combobox-content">
            <Combobox.Item value="a">A</Combobox.Item>
          </Combobox.Content>
        </Combobox.Root>
      </section>

      <section
        data-xui-theme="trading-light"
        data-xui-density="compact"
        data-testid="scope-trigger-priority"
      >
        <Dialog.Root open={priorityOpen} onOpenChange={setPriorityOpen}>
          <span data-xui-theme="company">
            <Dialog.Trigger data-testid="scope-trigger-priority-open">
              Open scoped trigger
            </Dialog.Trigger>
          </span>
          <Dialog.Content data-testid="scope-trigger-priority-content">
            <Dialog.Header>
              <Dialog.Title>Trigger wins</Dialog.Title>
            </Dialog.Header>
          </Dialog.Content>
        </Dialog.Root>
      </section>
    </div>
  )
}
