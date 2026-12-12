import { Alert, Button } from '@xunserver/xui'

const tones = [
  ['neutral', 'Using the default profile', 'There are no custom overrides for this workspace.'],
  ['info', 'Update available', 'Reload to use the new execution engine.'],
  ['success', 'Settings saved', 'The new strategy settings are active.'],
  ['warning', 'Connection expiring', 'This session ends in five minutes. Save your work or continue.'],
  [
    'danger',
    'Sync failed',
    'The market data service is unreachable. Check the network, confirm the venue is available, and retry the operation.',
  ],
] as const

export default function AlertLong() {
  return (
    <div data-testid="example-alert-long" style={{ display: 'grid', gap: 8, maxWidth: 420 }}>
      {tones.map(([tone, title, body]) => (
        <Alert.Root key={tone} tone={tone}>
          <Alert.Title>{title}</Alert.Title>
          <Alert.Description>{body}</Alert.Description>
          {tone === 'danger' ? (
            <Alert.Action>
              <Button size="sm" variant="outline">
                Retry
              </Button>
            </Alert.Action>
          ) : null}
        </Alert.Root>
      ))}
    </div>
  )
}
