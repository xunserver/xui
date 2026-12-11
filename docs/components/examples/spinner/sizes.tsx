import { Spinner } from '@xunserver/xui'

export default function SpinnerSizes() {
  return (
    <div
      data-testid="example-spinner-sizes"
      style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}
    >
      <Spinner size="sm" label="Loading compact view" />
      <Spinner label="Loading positions" />
      <Spinner size="lg" label="Loading blotter" />
      <span style={{ fontSize: 'var(--xui-font-size-sm)', color: 'var(--xui-muted-foreground)' }}>
        Syncing positions…
      </span>
    </div>
  )
}
