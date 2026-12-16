import { useContext } from 'react'
import { joinClassNames } from './join-class-names.js'
import { StreamContext } from '../store/stream-context.js'

const formatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  signDisplay: 'exceptZero',
  minimumFractionDigits: 2,
})

export interface PnLCellProps {
  value: number
  className?: string | undefined
  muted?: boolean | undefined
}

export function PnLCell({ value, className, muted }: PnLCellProps) {
  const stream = useContext(StreamContext)
  const isMuted = muted ?? stream.paused
  const tone = value > 0 ? 'positive' : value < 0 ? 'negative' : 'zero'
  return (
    <span
      data-tone={tone}
      data-state={isMuted ? 'muted' : 'live'}
      className={joinClassNames('terminal-pnl', className)}
      title={formatter.format(value)}
    >
      {formatter.format(value)}
    </span>
  )
}
