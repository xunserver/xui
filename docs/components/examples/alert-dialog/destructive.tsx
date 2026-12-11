import { AlertDialog, Button } from '@xunserver/xui'

export default function AlertDialogDestructive() {
  return (
    <div data-testid="example-alert-dialog-destructive">
      <AlertDialog.Root>
        <AlertDialog.Trigger>Close account</AlertDialog.Trigger>
        <AlertDialog.Content>
          <AlertDialog.Header>
            <AlertDialog.Title>Close this account?</AlertDialog.Title>
            <AlertDialog.Description>
              Open orders are cancelled and remaining positions are liquidated.
            </AlertDialog.Description>
          </AlertDialog.Header>
          <AlertDialog.Body>
            The account keeps read-only access to statements for 30 days.
          </AlertDialog.Body>
          <AlertDialog.Footer>
            <AlertDialog.Cancel>Keep account</AlertDialog.Cancel>
            <AlertDialog.Action render={<Button variant="danger">Close account</Button>} />
          </AlertDialog.Footer>
        </AlertDialog.Content>
      </AlertDialog.Root>
    </div>
  )
}
