import { AlertDialog, Button } from '@xunserver/xui'

export default function AlertDialogLong() {
  return (
    <div data-testid="example-alert-dialog-long">
      <AlertDialog.Root>
        <AlertDialog.Trigger>Delete 3 records</AlertDialog.Trigger>
        <AlertDialog.Content>
          <AlertDialog.Header>
            <AlertDialog.Title>
              Delete these three records and their execution history?
            </AlertDialog.Title>
            <AlertDialog.Description>This cannot be undone.</AlertDialog.Description>
          </AlertDialog.Header>
          <AlertDialog.Body>
            <p style={{ margin: 0 }}>
              The records are removed from the local blotter. Open orders are cancelled, and the
              linked audit entries remain read-only for thirty days. Downstream statements keep a
              reference to the deleted identifiers so reconciliation can still explain the change.
            </p>
            <p style={{ margin: '8px 0 0' }}>
              删除后无法恢复。关联的审计记录与对账单仍会保留只读引用，用于后续核对。
            </p>
          </AlertDialog.Body>
          <AlertDialog.Footer>
            <AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
            <AlertDialog.Action
              render={
                <Button variant="danger">
                  Delete records
                </Button>
              }
            />
          </AlertDialog.Footer>
        </AlertDialog.Content>
      </AlertDialog.Root>
    </div>
  )
}
