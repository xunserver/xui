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
