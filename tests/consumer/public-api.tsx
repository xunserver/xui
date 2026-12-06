import { useRef } from 'react'
import {
  DataGrid,
  type DataGridColumn,
  type DataGridHandle,
  type DataGridRealtimeStore,
  type DataGridState,
} from '@xui/data-grid'
import {
  Button,
  ButtonGroup,
  Checkbox,
  Combobox,
  Dialog,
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
  Textarea,
  Toggle,
  ToggleGroup,
  VisuallyHidden,
} from '@xui/react'
import { Button as SubpathButton } from '@xui/react/button'
import { Checkbox as SubpathCheckbox } from '@xui/react/checkbox'
import { Combobox as SubpathCombobox } from '@xui/react/combobox'
import { Dialog as SubpathDialog } from '@xui/react/dialog'
import { Field as SubpathField } from '@xui/react/field'
import { Input as SubpathInput } from '@xui/react/input'
import { InputGroup as SubpathInputGroup } from '@xui/react/input-group'
import { NativeSelect as SubpathNativeSelect } from '@xui/react/native-select'
import { Popover as SubpathPopover } from '@xui/react/popover'
import { RadioGroup as SubpathRadioGroup } from '@xui/react/radio-group'
import { Select as SubpathSelect } from '@xui/react/select'
import { Switch as SubpathSwitch } from '@xui/react/switch'
import { Toggle as SubpathToggle } from '@xui/react/toggle'
import { ToggleGroup as SubpathToggleGroup } from '@xui/react/toggle-group'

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
import { composeRender } from '@xui/react/internal/composition/render.js'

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
import { FieldRoot } from '@xui/react/field'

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

// @ts-expect-error -- MultiSelect is out of scope
import { MultiSelect } from '@xui/react'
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
import type { ColumnDef } from '@xui/data-grid'

// @ts-expect-error -- DataGrid is a single component, not a compound root
export const gridRoot = <DataGrid.Root />

// @ts-expect-error -- engine subpaths are not exported
import type {} from '@xui/data-grid/virtual'

// @ts-expect-error -- row selection is string[]
export const badGridState: DataGridState = { ...gridState, rowSelection: [1] }
