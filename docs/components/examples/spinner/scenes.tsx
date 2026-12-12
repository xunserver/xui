import { Button, Spinner } from '@xunserver/xui'

export default function SpinnerScenes() {
  return (
    <div data-testid="example-spinner-scenes" style={{ display: 'grid', gap: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <Spinner size="sm" label="Loading records" />
        <span style={{ fontSize: 'var(--x-font-size-sm)' }}>Loading records…</span>
      </div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: 96,
          border: '1px solid var(--x-divider, var(--x-border))',
          borderRadius: 'var(--x-radius-control)',
          backgroundColor: 'var(--x-surface-sunken)',
        }}
      >
        <Spinner size="lg" label="Loading position panel" />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <Button loading>Saving</Button>
        <Button variant="outline">Cancel</Button>
      </div>
    </div>
  )
}
