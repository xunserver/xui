import { Progress } from '@xunserver/xui'

const values = [0, 1, 5, 25, 60, 99, 100]

export default function ProgressLow() {
  return (
    <div data-testid="example-progress-low" style={{ display: 'grid', gap: 10, maxWidth: 260 }}>
      {values.map((value) => (
        <div key={value} style={{ display: 'grid', gap: 4 }}>
          <span style={{ fontSize: 'var(--x-font-size-xs)', color: 'var(--x-muted-foreground)' }}>
            {`${value}%`}
          </span>
          <Progress value={value} max={100} label={`${value}% complete`} />
        </div>
      ))}
      <div style={{ display: 'grid', gap: 4 }}>
        <span style={{ fontSize: 'var(--x-font-size-xs)', color: 'var(--x-muted-foreground)' }}>
          3 / 12
        </span>
        <Progress value={3} max={12} label="3 of 12 steps" />
      </div>
      <div style={{ display: 'grid', gap: 4 }}>
        <span style={{ fontSize: 'var(--x-font-size-xs)', color: 'var(--x-muted-foreground)' }}>
          Indeterminate
        </span>
        <Progress label="Reconciling ledger" />
      </div>
    </div>
  )
}
