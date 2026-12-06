import { PopoverClose, PopoverContent, PopoverRoot, PopoverTrigger } from './popover.js'

export {
  type PopoverAlign,
  type PopoverCloseProps,
  type PopoverContentProps,
  type PopoverDismissReason,
  type PopoverRootProps,
  type PopoverSide,
  type PopoverTriggerProps,
} from './popover.js'

export const Popover = {
  Root: PopoverRoot,
  Trigger: PopoverTrigger,
  Content: PopoverContent,
  Close: PopoverClose,
}
