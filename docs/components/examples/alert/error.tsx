import { Alert, Button } from '@xunserver/xui'

export default function AlertError() {
  return (
    <div data-testid="example-alert-error">
      <Alert.Root tone="danger">
        <Alert.Title>Order rejected</Alert.Title>
        <Alert.Description>
          Buying power is 1,240 short for this order. Reduce the quantity or add funds.
        </Alert.Description>
        <Alert.Action>
          <Button size="sm" variant="outline">
            Review limits
          </Button>
        </Alert.Action>
      </Alert.Root>
    </div>
  )
}
