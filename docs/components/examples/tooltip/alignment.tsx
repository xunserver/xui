import { Tooltip } from '@xunserver/xui'

const placements = [
  { align: 'start', label: 'Start', alignmentOffset: 0, width: 0 },
  { align: 'center', label: 'Center', alignmentOffset: 0, width: 0 },
  { align: 'end', label: 'End', alignmentOffset: 0, width: 0 },
  { align: 'start', label: 'Offset', alignmentOffset: 24, width: 140 },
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
        paddingInline: 'var(--x-space-6)',
      }}
    >
      {placements.map(({ align, label, alignmentOffset, width }) => {
        const boxStyle = width > 0 ? { width } : undefined
        return (
          <Tooltip.Root key={label}>
            <Tooltip.Trigger style={boxStyle}>{label}</Tooltip.Trigger>
            <Tooltip.Content
              side="top"
              align={align}
              alignmentOffset={alignmentOffset}
              style={boxStyle}
            >
              {`Aligned ${align}${alignmentOffset === 0 ? '' : ` with a ${alignmentOffset}px offset`}.`}
            </Tooltip.Content>
          </Tooltip.Root>
        )
      })}
    </div>
  )
}
