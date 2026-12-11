import { Progress } from '@xunserver/xui'

const values = [0, 25, 60, 100]

export default function ProgressValues() {
  return (
    <div data-testid="example-progress-values" style={{ display: 'grid', gap: 12 }}>
      {values.map((value) => (
        <div key={value} style={{ display: 'grid', gap: 4 }}>
          <span style={{ fontSize: 'var(--xui-font-size-sm)', color: 'var(--xui-muted-foreground)' }}>
            {value}% complete
          </span>
          <Progress value={value} max={100} label={`${value}% complete`} />
        </div>
      ))}
      <Progress label="Reconciling ledger" />
    </div>
  )
}
