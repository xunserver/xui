import { Alert } from '@xunserver/xui'

export default function AlertTones() {
  return (
    <div data-testid="example-alert-tones" style={{ display: 'grid', gap: 8 }}>
      {(['neutral', 'info', 'success', 'warning', 'danger'] as const).map((tone) => (
        <Alert.Root key={tone} tone={tone}>
          <Alert.Title>{tone}</Alert.Title>
          <Alert.Description>The {tone} tone.</Alert.Description>
        </Alert.Root>
      ))}
    </div>
  )
}
