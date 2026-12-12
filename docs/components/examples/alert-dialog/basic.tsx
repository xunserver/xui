import { AlertDialog } from '@xunserver/xui'

export default function AlertDialogBasic() {
  return (
    <div data-testid="example-alert-dialog-basic">
      <AlertDialog.Root>
        <AlertDialog.Trigger>Delete trade</AlertDialog.Trigger>
        <AlertDialog.Content>
          <AlertDialog.Header>
            <AlertDialog.Title>Delete trade?</AlertDialog.Title>
            <AlertDialog.Description>This cannot be undone.</AlertDialog.Description>
          </AlertDialog.Header>
          <AlertDialog.Body>Deleting removes the order from the blotter.</AlertDialog.Body>
          <AlertDialog.Footer>
            <AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
            <AlertDialog.Action>Delete</AlertDialog.Action>
          </AlertDialog.Footer>
        </AlertDialog.Content>
      </AlertDialog.Root>
    </div>
  )
}
