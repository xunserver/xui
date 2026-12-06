import type { ComponentPropsWithoutRef, JSX } from 'react'
import type {
  AccordionContentProps,
  AccordionItemProps,
  AccordionRootProps,
  AlertDialogActionProps,
  AlertDialogContentProps,
  CollapsibleContentProps,
  CollapsibleRootProps,
  ContextMenuItemProps,
  DrawerContentProps,
  DrawerRootProps,
  DropdownMenuCheckboxItemProps,
  DropdownMenuContentProps,
  DropdownMenuItemProps,
  DropdownMenuRootProps,
  DropdownMenuSubContentProps,
  TabsContentProps,
  TabsListProps,
  TabsRootProps,
  TabsTriggerProps,
  TooltipContentProps,
  TooltipProviderProps,
  TooltipRootProps,
  TooltipTriggerProps,
} from '@xui/react'

type OwnKeys<T, E extends keyof JSX.IntrinsicElements> = Exclude<
  keyof T,
  keyof ComponentPropsWithoutRef<E>
>
type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2
  ? true
  : false
type Expect<T extends true> = T

type _TooltipContentKeys = Expect<
  Equal<
    OwnKeys<TooltipContentProps, 'div'>,
    'placement' | 'alignment' | 'offset' | 'alignmentOffset' | 'keepInView' | 'viewportPadding'
  >
>
type _TooltipProviderKeys = Expect<
  Equal<OwnKeys<TooltipProviderProps, 'div'>, 'delay' | 'skipDelay' | 'hoverableContent'>
>
type _TooltipRootKeys = Expect<
  Equal<OwnKeys<TooltipRootProps, 'div'>, 'open' | 'defaultOpen' | 'onOpenChange'>
>
type _TooltipTriggerKeys = Expect<Equal<OwnKeys<TooltipTriggerProps, 'button'>, 'render'>>
type _MenuItemKeys = Expect<
  Equal<
    OwnKeys<DropdownMenuItemProps, 'div'>,
    'disabled' | 'typeaheadText' | 'closeOnSelect' | 'onActivate' | 'render'
  >
>
type _MenuCheckboxKeys = Expect<
  Equal<
    OwnKeys<DropdownMenuCheckboxItemProps, 'div'>,
    'checked' | 'onCheckedChange' | 'disabled' | 'typeaheadText'
  >
>
type _MenuContentKeys = Expect<
  Equal<
    OwnKeys<DropdownMenuContentProps, 'div'>,
    'placement' | 'alignment' | 'offset' | 'alignmentOffset' | 'keepInView' | 'viewportPadding' | 'onDismiss'
  >
>
type _MenuSubContentKeys = Expect<
  Equal<
    OwnKeys<DropdownMenuSubContentProps, 'div'>,
    'alignment' | 'offset' | 'alignmentOffset' | 'keepInView' | 'viewportPadding' | 'onDismiss'
  >
>
type _MenuRootKeys = Expect<
  Equal<OwnKeys<DropdownMenuRootProps, 'div'>, 'open' | 'defaultOpen' | 'onOpenChange'>
>
type _ContextMenuItemKeys = Expect<
  Equal<
    OwnKeys<ContextMenuItemProps, 'div'>,
    'disabled' | 'typeaheadText' | 'closeOnSelect' | 'onActivate' | 'render'
  >
>
type _AlertContentKeys = Expect<Equal<OwnKeys<AlertDialogContentProps, 'div'>, 'onDismiss'>>
type _AlertActionKeys = Expect<Equal<OwnKeys<AlertDialogActionProps, 'button'>, 'render'>>
type _DrawerContentKeys = Expect<
  Equal<OwnKeys<DrawerContentProps, 'div'>, 'side' | 'onDismiss'>
>
type _DrawerRootKeys = Expect<
  Equal<OwnKeys<DrawerRootProps, 'div'>, 'open' | 'defaultOpen' | 'onOpenChange'>
>
type _TabsRootKeys = Expect<
  Equal<
    OwnKeys<TabsRootProps, 'div'>,
    'value' | 'onValueChange' | 'orientation' | 'activationMode'
  >
>
type _TabsListKeys = Expect<Equal<OwnKeys<TabsListProps, 'div'>, 'wrapFocus'>>
type _TabsTriggerValue = Expect<Equal<TabsTriggerProps['value'], string>>
type _TabsContentKeys = Expect<Equal<OwnKeys<TabsContentProps, 'div'>, 'value'>>
type _AccordionItemKeys = Expect<
  Equal<OwnKeys<AccordionItemProps, 'div'>, 'value' | 'disabled'>
>
type _AccordionContentKeys = Expect<Equal<OwnKeys<AccordionContentProps, 'div'>, never>>
type _CollapsibleRootKeys = Expect<
  Equal<OwnKeys<CollapsibleRootProps, 'div'>, 'open' | 'defaultOpen' | 'onOpenChange' | 'disabled'>
>
type _CollapsibleContentKeys = Expect<
  Equal<OwnKeys<CollapsibleContentProps, 'div'>, 'keepMounted'>
>

const provider: TooltipProviderProps = { delay: 200, skipDelay: 200, hoverableContent: false }
const tooltipContent: TooltipContentProps = {
  placement: 'top',
  alignment: 'center',
  offset: 4,
  keepInView: true,
  viewportPadding: 8,
}
const item: DropdownMenuItemProps = {
  typeaheadText: 'Settings',
  closeOnSelect: false,
  onActivate: () => {},
}
const checkbox: DropdownMenuCheckboxItemProps = {
  defaultChecked: true,
  typeaheadText: 'Auto',
  onCheckedChange: (checked) => void checked,
}
const tabsList: TabsListProps = { wrapFocus: false }
const tabsTrigger: TabsTriggerProps = { value: 'positions' }
const accordionSingle: AccordionRootProps = {
  selectionMode: 'single',
  allowCollapse: true,
  value: 'a',
  onValueChange: (value) => void value,
}
const accordionMultiple: AccordionRootProps = {
  selectionMode: 'multiple',
  defaultValue: ['a', 'b'],
  onValueChange: (value) => void value,
}
const collapsible: CollapsibleRootProps = { defaultOpen: true, onOpenChange: (open) => void open }
const drawer: DrawerContentProps = { side: 'right', onDismiss: (reason) => void reason }

void provider
void tooltipContent
void item
void checkbox
void tabsList
void tabsTrigger
void accordionSingle
void accordionMultiple
void collapsible
void drawer

// @ts-expect-error engine positioning prop must not be public
export const leakSide: TooltipContentProps = { side: 'top' }
// @ts-expect-error engine delay prop must not be public
export const leakDelay: TooltipProviderProps = { delayDuration: 200 }
// @ts-expect-error engine typeahead prop must not be public
export const leakTypeahead: DropdownMenuItemProps = { textValue: 'Settings' }
// @ts-expect-error engine loop prop must not be public
export const leakLoop: TabsListProps = { loop: true }
// @ts-expect-error engine accordion mode prop must not be public
export const leakType: AccordionRootProps = { type: 'single' }
// @ts-expect-error tooltip content is not interactive
export const interactiveTooltip: TooltipContentProps = { interactive: true }
// @ts-expect-error drawer is not a dock panel
export const dockedDrawer: DrawerContentProps = { docked: true }
// @ts-expect-error tabs identity is a string
export const numericTabs: TabsRootProps = { defaultValue: 0 }
// @ts-expect-error trigger value is a string
export const numericTabTrigger: TabsTriggerProps = { value: 0 }
// @ts-expect-error menu is not modal-configurable
export const modalMenu: DropdownMenuRootProps = { modal: true }
// @ts-expect-error outside engine callback must not be public
export const outsideAlert: AlertDialogContentProps = { onPointerDownOutside: () => {} }
// @ts-expect-error outside engine callback must not be public
export const escapeDrawer: DrawerContentProps = { onEscapeKeyDown: () => {} }
// @ts-expect-error collapse allowance is single-mode only
export const multipleCollapse: AccordionRootProps = { selectionMode: 'multiple', allowCollapse: true }
// @ts-expect-error forceMount is engine-owned
export const forceMounted: CollapsibleContentProps = { forceMount: true }
// @ts-expect-error offset names are XUI-owned
export const engineOffset: DropdownMenuContentProps = { sideOffset: 8 }
// @ts-expect-error alignment offset names are XUI-owned
export const engineAlignmentOffset: DropdownMenuContentProps = { alignOffset: 8 }

// Phase 6
import type {
  PanelBodyProps,
  PanelHeaderProps,
  PanelRootProps,
  ResizableHandleProps,
  ResizablePanelProps,
  ResizableRootProps,
  TableBodyProps,
  TableCaptionProps,
  TableCellProps,
  TableFooterProps,
  TableHeadProps,
  TableHeaderProps,
  TableRootProps,
  TableRowProps,
  ToolbarItemProps,
  ToolbarLinkProps,
  ToolbarRootProps,
  ToolbarSeparatorProps,
} from '@xui/react'

type _ResizableRootKeys = Expect<
  Equal<
    OwnKeys<ResizableRootProps, 'div'>,
    'orientation' | 'initialLayout' | 'onLayoutChange' | 'onLayoutCommit' | 'disabled'
  >
>
type _ResizablePanelKeys = Expect<
  Equal<
    OwnKeys<ResizablePanelProps, 'div'>,
    'initialSize' | 'minimum' | 'maximum' | 'allowCollapse' | 'collapsed' | 'disabled'
  >
>
type _ResizableHandleKeys = Expect<Equal<OwnKeys<ResizableHandleProps, 'div'>, 'disabled'>>
type _ToolbarRootKeys = Expect<Equal<OwnKeys<ToolbarRootProps, 'div'>, 'orientation'>>
type _ToolbarLinkKeys = Expect<Equal<OwnKeys<ToolbarLinkProps, 'a'>, 'render'>>
type _ToolbarSeparatorKeys = Expect<
  Equal<OwnKeys<ToolbarSeparatorProps, 'div'>, 'orientation'>
>
type _ToolbarItemKeys = Expect<
  Equal<
    OwnKeys<ToolbarItemProps, 'button'>,
    'variant' | 'size' | 'loading' | 'render' | 'data-loading'
  >
>
type _PanelKeys = Expect<
  Equal<OwnKeys<PanelRootProps, 'div'> | OwnKeys<PanelHeaderProps, 'div'> | OwnKeys<PanelBodyProps, 'div'>, never>
>
type _TableKeys = Expect<
  Equal<
    | OwnKeys<TableRootProps, 'table'>
    | OwnKeys<TableHeaderProps, 'thead'>
    | OwnKeys<TableBodyProps, 'tbody'>
    | OwnKeys<TableFooterProps, 'tfoot'>
    | OwnKeys<TableRowProps, 'tr'>
    | OwnKeys<TableHeadProps, 'th'>
    | OwnKeys<TableCellProps, 'td'>
    | OwnKeys<TableCaptionProps, 'caption'>,
    never
  >
>

const resizableRoot: ResizableRootProps = {
  orientation: 'horizontal',
  initialLayout: { sidebar: '24%', main: '76%' },
  onLayoutChange: (layout) => void layout,
  onLayoutCommit: (layout, detail) => void [layout, detail.isUserInteraction],
  disabled: false,
}
const resizablePanel: ResizablePanelProps = {
  id: 'sidebar',
  initialSize: '24%',
  minimum: '200px',
  maximum: '40%',
  allowCollapse: true,
  collapsed: '0%',
}
const toolbarRoot: ToolbarRootProps = { 'aria-label': 'Actions', orientation: 'horizontal' }
void resizableRoot
void resizablePanel
void toolbarRoot

// @ts-expect-error aria-label is required on Toolbar.Root
export const missingToolbarLabel: ToolbarRootProps = { orientation: 'horizontal' }
// @ts-expect-error id is required on Resizable.Panel
export const missingPanelId: ResizablePanelProps = { initialSize: '30%' }
// @ts-expect-error engine layout prop must not be public
export const engineLayout: ResizableRootProps = { defaultLayout: {} }
// @ts-expect-error engine size prop must not be public
export const engineMinSize: ResizablePanelProps = { id: 'a', minSize: '200px' }
// @ts-expect-error engine collapse prop must not be public
export const engineCollapsible: ResizablePanelProps = { id: 'a', collapsible: true }
// @ts-expect-error numeric sizes are rejected
export const numericSize: ResizablePanelProps = { id: 'a', initialSize: 100 }
// @ts-expect-error toolbar loop is engine-owned
export const toolbarLoop: ToolbarRootProps = { 'aria-label': 'x', loop: true }
// @ts-expect-error toolbar asChild is not a public alias
export const toolbarAsChild: ToolbarLinkProps = { href: '#', asChild: true }
// @ts-expect-error Panel does not resize
export const resizablePanelProp: PanelRootProps = { resizable: true }
// @ts-expect-error Table does not own data
export const tableData: TableRootProps = { data: [] }
