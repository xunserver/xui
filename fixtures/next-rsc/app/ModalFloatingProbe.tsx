'use client'

import { useState } from 'react'
import type { XuiDate } from '@xui/react'
import {
  Button,
  AlertDialog,
  Combobox,
  ContextMenu,
  DatePicker,
  Dialog,
  Drawer,
  DropdownMenu,
  Popover,
  Select,
  Tooltip,
} from '@xui/react'

function FloatingFields({ prefix }: { prefix: string }) {
  const [comboboxValue, setComboboxValue] = useState('')
  const [selectValue, setSelectValue] = useState('a')
  return (
    <>
      <Combobox.Root value={comboboxValue} onValueChange={setComboboxValue}>
        <Combobox.Input data-testid={`${prefix}-combobox-input`} aria-label="Fruit" />
        <Combobox.Content data-testid={`${prefix}-combobox-content`}>
          <Combobox.Item value="apple">Apple</Combobox.Item>
          <Combobox.Item value="banana">Banana</Combobox.Item>
        </Combobox.Content>
      </Combobox.Root>
      <output data-testid={`${prefix}-combobox-value`}>{comboboxValue}</output>

      <Select.Root value={selectValue} onValueChange={setSelectValue}>
        <Select.Trigger data-testid={`${prefix}-select-trigger`} aria-label="Choice">
          <Select.Value />
        </Select.Trigger>
        <Select.Content data-testid={`${prefix}-select-content`}>
          <Select.Item value="a">Alpha</Select.Item>
          <Select.Item value="b">Beta</Select.Item>
        </Select.Content>
      </Select.Root>
      <output data-testid={`${prefix}-select-value`}>{selectValue}</output>

      <Popover.Root>
        <Popover.Trigger data-testid={`${prefix}-popover-trigger`}>Popover</Popover.Trigger>
        <Popover.Content data-testid={`${prefix}-popover-content`}>Popover body</Popover.Content>
      </Popover.Root>

      <DropdownMenu.Root>
        <DropdownMenu.Trigger data-testid={`${prefix}-menu-trigger`}>Menu</DropdownMenu.Trigger>
        <DropdownMenu.Content data-testid={`${prefix}-menu-content`}>
          <DropdownMenu.Item data-testid={`${prefix}-menu-item`}>Menu item</DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Root>

      <Tooltip.Provider>
        <Tooltip.Root>
          <Tooltip.Trigger data-testid={`${prefix}-tooltip-trigger`}>Tooltip</Tooltip.Trigger>
          <Tooltip.Content data-testid={`${prefix}-tooltip-content`}>Hint</Tooltip.Content>
        </Tooltip.Root>
      </Tooltip.Provider>

      <ContextMenu.Root>
        <ContextMenu.Trigger data-testid={`${prefix}-context-region`} tabIndex={0}>
          Context region
        </ContextMenu.Trigger>
        <ContextMenu.Content data-testid={`${prefix}-context-content`}>
          <ContextMenu.Item data-testid={`${prefix}-context-item`}>Context item</ContextMenu.Item>
        </ContextMenu.Content>
      </ContextMenu.Root>
    </>
  )
}


function CompactFloatingFields({ prefix }: { prefix: string }) {
  const [fruit, setFruit] = useState('apple')
  const [choice, setChoice] = useState('a')
  return (
    <>
      <Combobox.Root value={fruit} onValueChange={setFruit}>
        <Combobox.Input aria-label={`${prefix} fruit`} data-testid={`${prefix}-combobox-input`} />
        <Combobox.Content data-testid={`${prefix}-combobox-content`}>
          <Combobox.Item value="apple">Apple</Combobox.Item>
          <Combobox.Item value="banana">Banana</Combobox.Item>
        </Combobox.Content>
      </Combobox.Root>
      <output data-testid={`${prefix}-combobox-value`}>{fruit}</output>
      <Select.Root value={choice} onValueChange={setChoice}>
        <Select.Trigger data-testid={`${prefix}-select-trigger`} aria-label={`${prefix} choice`}>
          <Select.Value />
        </Select.Trigger>
        <Select.Content data-testid={`${prefix}-select-content`}>
          <Select.Item value="a">Alpha</Select.Item>
          <Select.Item value="b">Beta</Select.Item>
        </Select.Content>
      </Select.Root>
      <output data-testid={`${prefix}-select-value`}>{choice}</output>
      <Popover.Root>
        <Popover.Trigger data-testid={`${prefix}-popover-trigger`}>Popover</Popover.Trigger>
        <Popover.Content data-testid={`${prefix}-popover-content`}>Popover body</Popover.Content>
      </Popover.Root>
      <DropdownMenu.Root>
        <DropdownMenu.Trigger data-testid={`${prefix}-menu-trigger`}>Menu</DropdownMenu.Trigger>
        <DropdownMenu.Content data-testid={`${prefix}-menu-content`}>
          <DropdownMenu.Item data-testid={`${prefix}-menu-item`}>Menu item</DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Root>
      <ContextMenu.Root>
        <ContextMenu.Trigger data-testid={`${prefix}-context-region`} tabIndex={0}>
          Context region
        </ContextMenu.Trigger>
        <ContextMenu.Content data-testid={`${prefix}-context-content`}>
          <ContextMenu.Item data-testid={`${prefix}-context-item`}>Context item</ContextMenu.Item>
        </ContextMenu.Content>
      </ContextMenu.Root>
    </>
  )
}


function ModalDatePicker({ prefix }: { prefix: string }) {
  const [value, setValue] = useState<XuiDate | null>('2026-03-05')
  return (
    <div data-testid={prefix}>
      <DatePicker.Root value={value} onValueChange={setValue} today="2026-03-05">
        <DatePicker.Input />
        <DatePicker.Trigger>Open calendar</DatePicker.Trigger>
        <DatePicker.Content />
        <DatePicker.Clear />
      </DatePicker.Root>
      <output data-testid={`${prefix}-value`}>{value ?? ''}</output>
    </div>
  )
}

export function ModalFloatingProbe() {
  const [compactFruit, setCompactFruit] = useState('apple')
  return (
    <section aria-label="modal floating probe" data-testid="modal-floating-probe">
      <Dialog.Root>
        <Dialog.Trigger data-testid="mim-dialog-trigger">Open modal dialog</Dialog.Trigger>
        <Dialog.Content data-testid="mim-dialog-content">
          <Dialog.Header>
            <Dialog.Title>Dialog form</Dialog.Title>
          </Dialog.Header>
          <FloatingFields prefix="mim-dialog" />
        </Dialog.Content>
      </Dialog.Root>

      <Drawer.Root>
        <Drawer.Trigger data-testid="mim-drawer-trigger">Open modal drawer</Drawer.Trigger>
        <Drawer.Content data-testid="mim-drawer-content">
          <Drawer.Header>
            <Drawer.Title>Drawer form</Drawer.Title>
          </Drawer.Header>
          <Drawer.Body>
            <FloatingFields prefix="mim-drawer" />
          </Drawer.Body>
        </Drawer.Content>
      </Drawer.Root>

      <Dialog.Root>
        <Dialog.Trigger data-testid="mim-compact-trigger">Open compact dialog</Dialog.Trigger>
        <Dialog.Content data-testid="mim-compact-content">
          <Dialog.Title>Compact dialog</Dialog.Title>
          <CompactFloatingFields prefix="mim-compact" />
        </Dialog.Content>
      </Dialog.Root>

      <Drawer.Root>
        <Drawer.Trigger data-testid="mim-compact-drawer-trigger">Open compact drawer</Drawer.Trigger>
        <Drawer.Content data-testid="mim-compact-drawer-content">
          <Drawer.Title>Compact drawer</Drawer.Title>
          <Drawer.Body>
            <CompactFloatingFields prefix="mim-compact-drawer" />
          </Drawer.Body>
        </Drawer.Content>
      </Drawer.Root>

      <Dialog.Root>
        <Dialog.Trigger data-testid="mim-dp-dialog-trigger">Open datepick dialog</Dialog.Trigger>
        <Dialog.Content data-testid="mim-dp-dialog-content">
          <Dialog.Title>Date picker dialog</Dialog.Title>
          <ModalDatePicker prefix="mim-dp-dialog" />
        </Dialog.Content>
      </Dialog.Root>

      <Drawer.Root>
        <Drawer.Trigger data-testid="mim-dp-drawer-trigger">Open datepick drawer</Drawer.Trigger>
        <Drawer.Content data-testid="mim-dp-drawer-content">
          <Drawer.Title>Date picker drawer</Drawer.Title>
          <Drawer.Body>
            <ModalDatePicker prefix="mim-dp-drawer" />
          </Drawer.Body>
        </Drawer.Content>
      </Drawer.Root>

      <AlertDialog.Root>
        <AlertDialog.Trigger data-testid="mim-compact-alert-trigger">Open compact alert</AlertDialog.Trigger>
        <AlertDialog.Content data-testid="mim-compact-alert-content">
          <AlertDialog.Title>Compact alert</AlertDialog.Title>
          <CompactFloatingFields prefix="mim-compact-alert" />
          <AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
        </AlertDialog.Content>
      </AlertDialog.Root>

      <Dialog.Root>
        <Dialog.Trigger data-testid="mim-dp-dialog-trigger">Open datepick dialog</Dialog.Trigger>
        <Dialog.Content data-testid="mim-dp-dialog-content">
          <Dialog.Title>Date picker dialog</Dialog.Title>
          <ModalDatePicker prefix="mim-dp-dialog" />
        </Dialog.Content>
      </Dialog.Root>

      <Drawer.Root>
        <Drawer.Trigger data-testid="mim-dp-drawer-trigger">Open datepick drawer</Drawer.Trigger>
        <Drawer.Content data-testid="mim-dp-drawer-content">
          <Drawer.Title>Date picker drawer</Drawer.Title>
          <Drawer.Body>
            <ModalDatePicker prefix="mim-dp-drawer" />
          </Drawer.Body>
        </Drawer.Content>
      </Drawer.Root>

      <AlertDialog.Root>
        <AlertDialog.Trigger data-testid="mim-alert-trigger">Open modal alert</AlertDialog.Trigger>
        <AlertDialog.Content data-testid="mim-alert-content">
          <AlertDialog.Header>
            <AlertDialog.Title>Alert form</AlertDialog.Title>
            <AlertDialog.Description>Alert details</AlertDialog.Description>
          </AlertDialog.Header>
          <FloatingFields prefix="mim-alert" />
          <AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
        </AlertDialog.Content>
      </AlertDialog.Root>

      <div data-xui-theme="trading-light" data-xui-density="default">
        <Dialog.Root>
          <Dialog.Trigger data-testid="mim-light-trigger">Open light dialog</Dialog.Trigger>
          <Dialog.Content data-testid="mim-light-content">
            <Dialog.Header>
              <Dialog.Title>Light dialog</Dialog.Title>
            </Dialog.Header>
            <FloatingFields prefix="mim-light" />
          </Dialog.Content>
        </Dialog.Root>
      </div>

      <Dialog.Root>
        <Dialog.Trigger data-testid="mim-scroll-trigger">Open scroll dialog</Dialog.Trigger>
        <Dialog.Content
          data-testid="mim-scroll-content"
          style={{ maxHeight: '260px', overflow: 'auto', padding: '16px' }}
        >
          <Dialog.Header>
            <Dialog.Title>Scroll form</Dialog.Title>
          </Dialog.Header>
          <div style={{ height: '420px' }}>Scroll spacer</div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
            <Popover.Root>
              <Popover.Trigger data-testid="mim-scroll-popover-trigger">Scroll popover</Popover.Trigger>
              <Popover.Content data-testid="mim-scroll-popover-content">
                Scroll popover body
              </Popover.Content>
            </Popover.Root>
            <Select.Root defaultValue="a">
              <Select.Trigger data-testid="mim-scroll-select-trigger" aria-label="Scroll choice">
                <Select.Value />
              </Select.Trigger>
              <Select.Content data-testid="mim-scroll-select-content">
                <Select.Item value="a">Alpha</Select.Item>
                <Select.Item value="b">Beta</Select.Item>
              </Select.Content>
            </Select.Root>
          </div>
          <div style={{ height: '420px' }}>Scroll spacer</div>
        </Dialog.Content>
      </Dialog.Root>

      <Button data-testid="mim-outside-button">Outside</Button>
    </section>
  )
}
