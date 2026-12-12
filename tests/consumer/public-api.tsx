import { useRef } from 'react'
import {
  DataGrid,
  type DataGridColumn,
  type DataGridHandle,
  type DataGridRealtimeStore,
  type DataGridState,
} from '@xunserver/xui/data-grid'
import {
  Accordion,
  AlertDialog,
  Button,
  ButtonGroup,
  Checkbox,
  Collapsible,
  Combobox,
  ContextMenu,
  Dialog,
  Drawer,
  DropdownMenu,
  Field,
  IconButton,
  Input,
  InputGroup,
  NativeSelect,
  NumberField,
  Popover,
  Radio,
  RadioGroup,
  Select,
  Switch,
  Tabs,
  Textarea,
  Toggle,
  ToggleGroup,
  Tooltip,
  VisuallyHidden,
} from '@xunserver/xui'
import { Tabs as SubpathTabs } from '@xunserver/xui/tabs'
import { Button as SubpathButton } from '@xunserver/xui/button'
import { Checkbox as SubpathCheckbox } from '@xunserver/xui/checkbox'
import { Combobox as SubpathCombobox } from '@xunserver/xui/combobox'
import { Dialog as SubpathDialog } from '@xunserver/xui/dialog'
import { Field as SubpathField } from '@xunserver/xui/field'
import { Input as SubpathInput } from '@xunserver/xui/input'
import { InputGroup as SubpathInputGroup } from '@xunserver/xui/input-group'
import { NativeSelect as SubpathNativeSelect } from '@xunserver/xui/native-select'
import { Popover as SubpathPopover } from '@xunserver/xui/popover'
import { RadioGroup as SubpathRadioGroup } from '@xunserver/xui/radio-group'
import { Select as SubpathSelect } from '@xunserver/xui/select'
import { Switch as SubpathSwitch } from '@xunserver/xui/switch'
import { Toggle as SubpathToggle } from '@xunserver/xui/toggle'
import { ToggleGroup as SubpathToggleGroup } from '@xunserver/xui/toggle-group'

export const hidden = <VisuallyHidden>Screen reader only</VisuallyHidden>
export const button = (
  <Button variant="primary" size="lg" loading>
    Save
  </Button>
)
export const linkButton = <Button render={<a href="/orders" />}>Orders</Button>
export const subpathButton = <SubpathButton>Save</SubpathButton>

export function AnchorButton() {
  const ref = useRef<HTMLElement>(null)
  return (
    <Button ref={ref} render={<a href="/orders" />}>
      Orders
    </Button>
  )
}

export const field = (
  <Field.Root
    invalid
    required
    disabled
    controlId="email-control"
    hasDescription
    hasError
  >
    <Field.Label>Email</Field.Label>
    <Input name="email" onChange={(event) => event.target.value} />
    <Field.Description>We never share it.</Field.Description>
    <Field.Error>Enter a valid email.</Field.Error>
  </Field.Root>
)

export const groupField = (
  <Field.Root group>
    <Field.Label>Plan</Field.Label>
    <RadioGroup defaultValue="free">
      <Radio value="free">Free</Radio>
    </RadioGroup>
  </Field.Root>
)
export const subpathField = <SubpathField.Root />
export const subpathInput = <SubpathInput name="email" />

export const popover = (
  <Popover.Root
    defaultOpen={false}
    onOpenChange={(open) => void open}
    onDismiss={(reason) => void reason}
  >
    <Popover.Trigger>Open</Popover.Trigger>
    <Popover.Content side="bottom" distance={8} alignmentOffset={4} aria-label="Help">
      <Popover.Close>Close</Popover.Close>
    </Popover.Content>
  </Popover.Root>
)
export const subpathPopover = <SubpathPopover.Root />

export const dialog = (
  <Dialog.Root>
    <Dialog.Trigger>Open</Dialog.Trigger>
    <Dialog.Content>
      <Dialog.Header>
        <Dialog.Title>Settings</Dialog.Title>
        <Dialog.Description>Workspace settings</Dialog.Description>
      </Dialog.Header>
      <Dialog.Body>Body</Dialog.Body>
      <Dialog.Footer>
        <Dialog.Close>Cancel</Dialog.Close>
      </Dialog.Footer>
    </Dialog.Content>
  </Dialog.Root>
)
export const subpathDialog = <SubpathDialog.Root />

export const actions = (
  <>
    <IconButton label="Close">×</IconButton>
    <ButtonGroup orientation="vertical">
      <Button>One</Button>
      <Button>Two</Button>
    </ButtonGroup>
    <Toggle defaultPressed onPressedChange={(pressed) => void pressed}>
      Bold
    </Toggle>
    <ToggleGroup.Root type="single" defaultValue="left" onValueChange={(value) => void value}>
      <ToggleGroup.Item value="left">Left</ToggleGroup.Item>
      <ToggleGroup.Item value="center">Center</ToggleGroup.Item>
    </ToggleGroup.Root>
    <SubpathToggle>Bold</SubpathToggle>
    <SubpathToggleGroup.Root type="multiple" defaultValue={['bold']}>
      <SubpathToggleGroup.Item value="bold">Bold</SubpathToggleGroup.Item>
    </SubpathToggleGroup.Root>
  </>
)

export const text = (
  <>
    <InputGroup.Root>
      <InputGroup.Prefix>$</InputGroup.Prefix>
      <Input name="amount" />
      <InputGroup.Suffix>USD</InputGroup.Suffix>
    </InputGroup.Root>
    <SubpathInputGroup.Root />
    <Textarea name="notes" rows={4} />
    <NumberField name="quantity" min={0} max={100} step={1} />
  </>
)

export const choice = (
  <>
    <Checkbox defaultChecked="indeterminate" onCheckedChange={(next) => void next} />
    <Checkbox name="terms" value="yes" required />
    <SubpathCheckbox />
    <Switch defaultChecked onCheckedChange={(next) => void next} />
    <Switch name="live" value="enabled" required />
    <SubpathSwitch />
    <RadioGroup defaultValue="free" onValueChange={(value) => void value}>
      <Radio value="free">Free</Radio>
      <Radio value="pro">Pro</Radio>
    </RadioGroup>
    <SubpathRadioGroup defaultValue="free">
      <Radio value="free">Free</Radio>
    </SubpathRadioGroup>
  </>
)

export const selectFamily = (
  <>
    <NativeSelect name="side" defaultValue="buy">
      <option value="buy">Buy</option>
      <option value="sell">Sell</option>
    </NativeSelect>
    <SubpathNativeSelect name="side" />
    <Select.Root defaultValue="aapl">
      <Select.Trigger aria-label="Symbol">
        <Select.Value placeholder="Choose a symbol" />
      </Select.Trigger>
      <Select.Content distance={8} alignmentOffset={4}>
        <Select.Item value="aapl" textValue="Apple">
          Apple
        </Select.Item>
      </Select.Content>
    </Select.Root>
    <SubpathSelect.Root />
    <Combobox.Root name="instrument" form="trade-form" defaultValue="aapl" defaultInputValue="Apple">
      <Combobox.Input aria-label="Symbol" />
      <Combobox.Content>
        <Combobox.Item value="aapl">Apple</Combobox.Item>
      </Combobox.Content>
    </Combobox.Root>
    <SubpathCombobox.Root />
  </>
)

// @ts-expect-error -- internal subpaths are not exported
import { composeRender } from '@xunserver/xui/internal/composition/render.js'

// @ts-expect-error -- the public contract does not accept asChild
export const asChild = <VisuallyHidden asChild />

// @ts-expect-error -- the public contract does not accept as
export const asAlias = <VisuallyHidden as="div" />

// @ts-expect-error -- Button has no business variants
export const buyButton = <Button variant="buy" />

// @ts-expect-error -- Button has no color prop
export const colorButton = <Button color="red" />

// @ts-expect-error -- Input has no label prop
export const labelInput = <Input label="Email" />

// @ts-expect-error -- Field does not own value/dirty/touched state
export const dirtyField = <Field.Root dirty />

// @ts-expect-error -- compound parts are namespaced, not flat value exports
import { FieldRoot } from '@xunserver/xui/field'

// @ts-expect-error -- unknown Dialog part
export const unknownPart = <Dialog.Nope />

// @ts-expect-error -- Dialog is always modal and does not expose modal
export const modalDialog = <Dialog.Root modal />

// @ts-expect-error -- engine dismiss callbacks are not public
export const engineDismiss = <Popover.Content onEscapeKeyDown={() => undefined} />

// @ts-expect-error -- collision padding is engine-owned
export const engineCollision = <Popover.Content collisionPadding={8} />

// @ts-expect-error -- engine offset names are not public
export const enginePopoverOffset = <Popover.Content sideOffset={8} />

// @ts-expect-error -- engine offset names are not public
export const engineSelectOffset = <Select.Content alignOffset={8} />

// @ts-expect-error -- Checkbox labels come from Field.Label or aria-label
export const checkboxChildren = <Checkbox>Accept terms</Checkbox>

// @ts-expect-error -- Switch labels come from Field.Label or aria-label
export const switchChildren = <Switch>Live updates</Switch>

// @ts-expect-error -- engine layer callbacks are not public
export const engineDialog = <Dialog.Content onPointerDownOutside={() => undefined} />

// @ts-expect-error -- Field.Root owns the control id through controlId, not id
export const fieldControlId = <Field.Root id={1} />

// @ts-expect-error -- Button ref accepts an HTMLElement, not an arbitrary object
export const badButtonRef = <Button ref={{ current: 'nope' }} />

// @ts-expect-error -- Toggle uses pressed, not checked
export const checkedToggle = <Toggle checked />

// @ts-expect-error -- Select has no searchable prop
export const searchableSelect = <Select.Root searchable />

// @ts-expect-error -- Combobox state is not a Select alias
export const selectCombobox = <Select.Root inputValue="x" />

// @ts-expect-error -- Switch has no indeterminate state
export const indeterminateSwitch = <Switch checked="indeterminate" />

// @ts-expect-error -- RadioGroup values are strings in Phase 4
export const numericRadio = <RadioGroup value={1} />

// @ts-expect-error -- InputGroup does not own a value
export const valueInputGroup = <InputGroup.Root value="x" />

// @ts-expect-error -- IconButton requires an accessible label
export const unlabeledIconButton = <IconButton>×</IconButton>

export const tooltip = (
  <Tooltip.Provider delay={200} skipDelay={200} hoverableContent={false}>
    <Tooltip.Root>
      <Tooltip.Trigger>Help</Tooltip.Trigger>
      <Tooltip.Content side="top" align="center" distance={4} keepInView viewportPadding={8}>
        Hint
      </Tooltip.Content>
    </Tooltip.Root>
  </Tooltip.Provider>
)

export const menus = (
  <DropdownMenu.Root>
    <DropdownMenu.Trigger>Actions</DropdownMenu.Trigger>
    <DropdownMenu.Content>
      <DropdownMenu.Item
        typeaheadText="Settings"
        closeOnSelect={false}
        onActivate={() => {}}
        render={<a href="#settings" />}
      >
        Settings
      </DropdownMenu.Item>
      <DropdownMenu.CheckboxItem defaultChecked>Auto refresh</DropdownMenu.CheckboxItem>
      <DropdownMenu.RadioGroup defaultValue="day">
        <DropdownMenu.RadioItem value="day">Day</DropdownMenu.RadioItem>
      </DropdownMenu.RadioGroup>
      <DropdownMenu.Sub>
        <DropdownMenu.SubTrigger>More</DropdownMenu.SubTrigger>
        <DropdownMenu.SubContent>
          <DropdownMenu.Item>Export</DropdownMenu.Item>
        </DropdownMenu.SubContent>
      </DropdownMenu.Sub>
    </DropdownMenu.Content>
  </DropdownMenu.Root>
)

export const contextMenu = (
  <ContextMenu.Root>
    <ContextMenu.Trigger>Region</ContextMenu.Trigger>
    <ContextMenu.Content>
      <ContextMenu.Item render={<a href="#copy" />}>Copy</ContextMenu.Item>
    </ContextMenu.Content>
  </ContextMenu.Root>
)

export const alertDialog = (
  <AlertDialog.Root>
    <AlertDialog.Trigger>Delete</AlertDialog.Trigger>
    <AlertDialog.Content>
      <AlertDialog.Header>
        <AlertDialog.Title>Delete trade?</AlertDialog.Title>
      </AlertDialog.Header>
      <AlertDialog.Footer>
        <AlertDialog.Cancel render={<Button variant="ghost" />}>Cancel</AlertDialog.Cancel>
        <AlertDialog.Action render={<Button variant="danger" />}>Delete</AlertDialog.Action>
      </AlertDialog.Footer>
    </AlertDialog.Content>
  </AlertDialog.Root>
)

export const drawer = (
  <Drawer.Root>
    <Drawer.Trigger>Open</Drawer.Trigger>
    <Drawer.Content side="right" onDismiss={(reason) => void reason}>
      <Drawer.Header>
        <Drawer.Title>Filters</Drawer.Title>
      </Drawer.Header>
      <Drawer.Body>Body</Drawer.Body>
      <Drawer.Footer>
        <Drawer.Close>Close</Drawer.Close>
      </Drawer.Footer>
    </Drawer.Content>
  </Drawer.Root>
)

export const tabs = (
  <Tabs.Root defaultValue="positions" onValueChange={(value: string) => void value}>
    <Tabs.List wrapFocus>
      <Tabs.Trigger value="positions">Positions</Tabs.Trigger>
    </Tabs.List>
    <Tabs.Content value="positions">Panel</Tabs.Content>
  </Tabs.Root>
)
export const subpathTabs = <SubpathTabs.Root defaultValue="a" />

export const accordion = (
  <Accordion.Root selectionMode="multiple" defaultValue={['a']}>
    <Accordion.Item value="a">
      <Accordion.Header>
        <Accordion.Trigger>
          Alpha
          <Accordion.Indicator />
        </Accordion.Trigger>
      </Accordion.Header>
      <Accordion.Content>Body</Accordion.Content>
    </Accordion.Item>
  </Accordion.Root>
)

export const collapsible = (
  <Collapsible.Root defaultOpen>
    <Collapsible.Trigger>
      Details
      <Collapsible.Indicator />
    </Collapsible.Trigger>
    <Collapsible.Content keepMounted>Body</Collapsible.Content>
  </Collapsible.Root>
)

// @ts-expect-error -- Tabs identity is a string, not an index
export const numericTabs = <Tabs.Root defaultValue={0} />

// @ts-expect-error -- Tooltip content is non-interactive
export const interactiveTooltip = <Tooltip.Content interactive />

// @ts-expect-error -- Drawer is not a dock panel
export const dockedDrawer = <Drawer.Content docked />

// @ts-expect-error -- a menu is not a select
export const menuValue = <DropdownMenu.Root value="x" />

// @ts-expect-error -- MultiSelect is out of scope
import { MultiSelect } from '@xunserver/xui'
type GridRow = { id: string; price: number }

const gridColumns: DataGridColumn<GridRow>[] = [
  {
    id: 'price',
    header: 'Price',
    accessor: (row) => row.price,
    sortable: true,
    align: 'end',
  },
]

const gridState: DataGridState = {
  sorting: [],
  rowSelection: [],
  columnOrder: [],
  columnVisibility: {},
  columnSizing: {},
  columnPinning: { left: [], right: [] },
}

const realtimeStore: DataGridRealtimeStore<number> = {
  subscribe: () => () => {},
  getSnapshot: () => 0,
}

export const dataGrid = (
  <DataGrid<GridRow>
    aria-label="Prices"
    rows={[{ id: 'a', price: 1 }]}
    columns={gridColumns}
    getRowId={(row) => row.id}
    rowHeight={28}
    selectionMode="multiple"
    state={gridState}
    onStateChange={(state) => void state}
    realtime={{ store: realtimeStore, columnIds: ['price'] }}
    emptyMessage="No prices"
  />
)

export function readGridHandle(handle: DataGridHandle) {
  handle.focusCell('a', 'price')
  handle.setColumnPinned('price', 'left')
  handle.setColumnVisibility('price', true)
  handle.moveColumn('price', 0)
  handle.scrollToRow('a', { align: 'center' })
  return [handle.getState(), handle.getVisibleRange()] as const
}

// @ts-expect-error -- engine ColumnDef is not the public column type
import type { ColumnDef } from '@xunserver/xui/data-grid'

// @ts-expect-error -- DataGrid is a single component, not a compound root
export const gridRoot = <DataGrid.Root />

// @ts-expect-error -- engine subpaths are not exported
import type {} from '@xunserver/xui/data-grid/virtual'

// @ts-expect-error -- row selection is string[]
export const badGridState: DataGridState = { ...gridState, rowSelection: [1] }

import { Panel, Resizable, Table, Toolbar } from '@xunserver/xui'
import { Table as SubpathTable } from '@xunserver/xui/table'

export const toolbar = (
  <Toolbar.Root aria-label="Actions">
    <Toolbar.Item>Save</Toolbar.Item>
    <Toolbar.Item loading>Loading</Toolbar.Item>
    <Toolbar.Separator />
    <Toolbar.Link href="#help">Help</Toolbar.Link>
  </Toolbar.Root>
)

export const panel = (
  <Panel.Root>
    <Panel.Header>Positions</Panel.Header>
    <Panel.Body>Body</Panel.Body>
  </Panel.Root>
)

export const resizable = (
  <Resizable.Root
    orientation="horizontal"
    initialLayout={{ sidebar: '24%', main: '76%' }}
    onLayoutChange={(layout) => void layout}
    onLayoutCommit={(layout, detail) => void [layout, detail.isUserInteraction]}
  >
    <Resizable.Panel
      id="sidebar"
      initialSize="24%"
      minimum="200px"
      maximum="40%"
      allowCollapse
      collapsed="0%"
    >
      <Panel.Root>
        <Panel.Body>Sidebar</Panel.Body>
      </Panel.Root>
    </Resizable.Panel>
    <Resizable.Handle aria-label="Resize sidebar" />
    <Resizable.Panel id="main">
      <Panel.Root>
        <Panel.Body>Main</Panel.Body>
      </Panel.Root>
    </Resizable.Panel>
  </Resizable.Root>
)

export const table = (
  <Table.Root>
    <Table.Caption>Positions</Table.Caption>
    <Table.Header>
      <Table.Row>
        <Table.Head scope="col">Symbol</Table.Head>
      </Table.Row>
    </Table.Header>
    <Table.Body>
      <Table.Row>
        <Table.Cell>AAPL</Table.Cell>
      </Table.Row>
    </Table.Body>
    <Table.Footer>
      <Table.Row>
        <Table.Cell>Total</Table.Cell>
      </Table.Row>
    </Table.Footer>
  </Table.Root>
)
export const subpathTable = <SubpathTable.Root />

// @ts-expect-error Resizable.Panel requires an id
export const missingPanelId = <Resizable.Panel initialSize="30%" />
// @ts-expect-error numeric sizes are rejected
export const numericSize = <Resizable.Panel id="a" initialSize={100} />
// @ts-expect-error Panel is not resizable
export const panelResizable = <Panel.Root resizable />
// @ts-expect-error Table does not own data
export const tableData = <Table.Root data={[]} />
// @ts-expect-error Toolbar does not expose loop
export const toolbarLoop = <Toolbar.Root aria-label="x" loop />

// Phase 7
import {
  Alert,
  Avatar,
  Badge,
  Breadcrumb,
  Card,
  DescriptionList,
  EmptyState,
  Kbd,
  Pagination,
  Progress,
  Separator,
  Skeleton,
  Spinner,
  Toast,
  useToast,
} from '@xunserver/xui'

export const alert = (
  <Alert.Root tone="danger">
    <Alert.Title>Session expiring</Alert.Title>
    <Alert.Description>Your session ends soon.</Alert.Description>
    <Alert.Action>Extend</Alert.Action>
  </Alert.Root>
)
export const badges = (
  <>
    <Badge tone="success">Open</Badge>
    <Badge>Neutral</Badge>
  </>
)
export const progress = <Progress value={40} max={100} />
export const spinner = <Spinner size="lg" label="Loading" />
export const skeleton = <Skeleton shape="circle" />
export const emptyState = (
  <EmptyState.Root>
    <EmptyState.Title>No data</EmptyState.Title>
    <EmptyState.Description>Nothing here yet.</EmptyState.Description>
    <EmptyState.Actions>Refresh</EmptyState.Actions>
  </EmptyState.Root>
)
export const avatar = <Avatar src="/avatar.png" alt="Ada" name="Ada Lovelace" size="lg" />
export const card = (
  <Card.Root>
    <Card.Header>
      <Card.Title>Summary</Card.Title>
      <Card.Description>Today</Card.Description>
    </Card.Header>
    <Card.Content>Body</Card.Content>
    <Card.Footer>Footer</Card.Footer>
  </Card.Root>
)
export const kbd = <Kbd>Ctrl</Kbd>
export const separator = <Separator orientation="vertical" />
export const descriptionList = (
  <DescriptionList.Root>
    <DescriptionList.Term>Symbol</DescriptionList.Term>
    <DescriptionList.Description>AAPL</DescriptionList.Description>
  </DescriptionList.Root>
)
export const breadcrumb = (
  <Breadcrumb.Root>
    <Breadcrumb.List>
      <Breadcrumb.Item>
        <Breadcrumb.Link href="#home" render={<a href="#home" />}>
          Home
        </Breadcrumb.Link>
      </Breadcrumb.Item>
      <Breadcrumb.Separator />
      <Breadcrumb.Item>
        <Breadcrumb.Page>Details</Breadcrumb.Page>
      </Breadcrumb.Item>
    </Breadcrumb.List>
  </Breadcrumb.Root>
)
export const pagination = <Pagination page={1} pageCount={10} onPageChange={(page) => void page} />

function ToastDemoComponent() {
  const { show } = useToast()
  return <button onClick={() => show({ title: 'Saved' })}>Show toast</button>
}
export const toast = (
  <Toast.Provider>
    <ToastDemoComponent />
    <Toast.Viewport />
  </Toast.Provider>
)

// @ts-expect-error Badge has no variant prop
export const badgeVariant = <Badge variant="solid" />
// @ts-expect-error Alert has no buy/sell variants
export const alertBuy = <Alert.Root variant="buy" />
// @ts-expect-error Pagination requires page
export const missingPagination = <Pagination pageCount={3} />
// @ts-expect-error Toast is not modal
export const modalToast = <Toast.Provider modal />
// @ts-expect-error Card is not a layout DSL
export const cardDirection = <Card.Root direction="row" />

import { VisuallyHidden as VisuallyHiddenSubpath } from '@xunserver/xui/visually-hidden'
export const visuallyHiddenSubpath = <VisuallyHiddenSubpath>Hidden label</VisuallyHiddenSubpath>

import { LocaleProvider as LocaleSubpathProvider } from '@xunserver/xui/locale'
export const localeProvider = <LocaleSubpathProvider locale="en">Locale</LocaleSubpathProvider>

import { Calendar as CalendarSubpath } from '@xunserver/xui/calendar'
export const calendarSubpath = <CalendarSubpath.Root today="2026-03-05" />

import { DatePicker as DatePickerSubpath } from '@xunserver/xui/date-picker'
export const datePickerSubpath = <DatePickerSubpath.Root today="2026-03-05" />
