import { Tooltip } from '@xunserver/xui'

export default function TooltipBasic() {
  return (
    <div data-testid="example-tooltip-basic">
      <Tooltip.Root>
        <Tooltip.Trigger>Hover for help</Tooltip.Trigger>
        <Tooltip.Content>Shortcuts are listed in the help menu.</Tooltip.Content>
      </Tooltip.Root>
    </div>
  )
}
