import { Popover } from '@xunserver/xui'

export default function PopoverPlacement() {
  return (
    <div data-testid="example-popover-placement">
      <Popover.Root>
        <Popover.Trigger>Open order summary</Popover.Trigger>
        <Popover.Content side="right" align="start" aria-label="Order summary">
          <p style={{ margin: 0 }}>Filled 40 of 100 shares at an average of 187.42.</p>
          <p style={{ margin: '8px 0 0', color: 'var(--xui-muted-foreground)' }}>
            Remaining quantity stays working until 16:00.
          </p>
          <Popover.Close>Dismiss</Popover.Close>
        </Popover.Content>
      </Popover.Root>
    </div>
  )
}
