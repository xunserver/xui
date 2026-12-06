import { TooltipContent, TooltipProvider, TooltipRoot, TooltipTrigger } from './tooltip.js'

export {
  TooltipContent,
  TooltipProvider,
  TooltipRoot,
  TooltipTrigger,
  type TooltipAlign,
  type TooltipContentProps,
  type TooltipProviderProps,
  type TooltipRootProps,
  type TooltipSide,
  type TooltipTriggerProps,
} from './tooltip.js'

export const Tooltip = {
  Provider: TooltipProvider,
  Root: TooltipRoot,
  Trigger: TooltipTrigger,
  Content: TooltipContent,
}
