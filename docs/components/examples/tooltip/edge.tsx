import { Tooltip } from '@xunserver/xui'

const longText =
  'A long tooltip with enough words to shift toward the viewport center at the leading edge.'

export default function TooltipEdge() {
  return (
    <div
      data-testid="example-tooltip-edge"
      style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}
    >
      <Tooltip.Root>
        <Tooltip.Trigger>Leading edge</Tooltip.Trigger>
        <Tooltip.Content side="top">{longText}</Tooltip.Content>
      </Tooltip.Root>
      <Tooltip.Root>
        <Tooltip.Trigger>Trailing edge</Tooltip.Trigger>
        <Tooltip.Content side="top">{longText}</Tooltip.Content>
      </Tooltip.Root>
    </div>
  )
}
