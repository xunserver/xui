import { Tooltip } from '@xunserver/xui'

const sides = [
  { side: 'top', label: 'Top' },
  { side: 'right', label: 'Right' },
  { side: 'bottom', label: 'Bottom' },
  { side: 'left', label: 'Left' },
] as const

export default function TooltipSides() {
  return (
    <div
      data-testid="example-tooltip-sides"
      style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}
    >
      {sides.map(({ side, label }) => (
        <Tooltip.Root key={side}>
          <Tooltip.Trigger>{label}</Tooltip.Trigger>
          <Tooltip.Content side={side}>{`Tooltip on the ${side}`}</Tooltip.Content>
        </Tooltip.Root>
      ))}
    </div>
  )
}
