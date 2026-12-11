import { Tooltip } from '@xunserver/xui'

const placements = [
  { align: 'start', label: 'Start', alignmentOffset: 0 },
  { align: 'center', label: 'Center', alignmentOffset: 0 },
  { align: 'end', label: 'End', alignmentOffset: 0 },
  { align: 'center', label: 'Offset', alignmentOffset: 24 },
] as const

export default function TooltipAlignment() {
  return (
    <div
      data-testid="example-tooltip-alignment"
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        gap: 8,
        paddingInline: 'var(--xui-space-6)',
      }}
    >
      {placements.map(({ align, label, alignmentOffset }) => (
        <Tooltip.Root key={label}>
          <Tooltip.Trigger>{label}</Tooltip.Trigger>
          <Tooltip.Content side="top" align={align} alignmentOffset={alignmentOffset}>
            {`Aligned ${align}${alignmentOffset === 0 ? '' : ` with a ${alignmentOffset}px offset`}.`}
          </Tooltip.Content>
        </Tooltip.Root>
      ))}
    </div>
  )
}
