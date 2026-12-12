import { Button, Toast, useToast } from '@xunserver/xui'

function QueueButtons() {
  const toast = useToast()
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      <Button
        size="sm"
        onClick={() => {
          toast.show({ title: 'Export started', description: 'First', tone: 'info', duration: 20000 })
          toast.show({ title: 'Connection unstable', description: 'Second', tone: 'warning', duration: 20000 })
          toast.show({ title: 'Sync failed', description: 'Third', tone: 'danger', duration: 20000 })
        }}
      >
        Add three
      </Button>
      <Button
        size="sm"
        variant="outline"
        onClick={() =>
          toast.show({
            title: 'Long notification',
            description:
              'This longer notification verifies that the close action never collides with wrapping text on a narrow viewport.',
            tone: 'warning',
            duration: 20000,
          })
        }
      >
        Long text
      </Button>
      <Button size="sm" variant="ghost" onClick={() => toast.show({ title: 'Saved', tone: 'success', duration: 800 })}>
        Short duration
      </Button>
    </div>
  )
}

export default function ToastQueue() {
  return (
    <div data-testid="example-toast-queue">
      <Toast.Provider max={2} duration={5000}>
        <QueueButtons />
        <Toast.Viewport />
      </Toast.Provider>
    </div>
  )
}
