import { Popover } from '@xunserver/xui'

export default function PopoverBasic() {
  return (
    <div data-testid="example-popover-basic">
      <Popover.Root>
        <Popover.Trigger>Account details</Popover.Trigger>
        <Popover.Content aria-label="Account details">
          <p>Margin used: 62%</p>
          <Popover.Close>Close</Popover.Close>
        </Popover.Content>
      </Popover.Root>
    </div>
  )
}
