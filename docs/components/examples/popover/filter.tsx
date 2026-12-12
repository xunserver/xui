import { Button, Checkbox, Popover } from '@xunserver/xui'

export default function PopoverFilter() {
  return (
    <div data-testid="example-popover-filter">
      <Popover.Root>
        <Popover.Trigger>Filter</Popover.Trigger>
        <Popover.Content aria-label="Filter conditions" style={{ minWidth: 260 }}>
          <h3 style={{ margin: 0, fontSize: 'var(--x-font-size-md)' }}>Filter conditions</h3>
          <p style={{ margin: '4px 0 12px', color: 'var(--x-muted-foreground)', fontSize: 'var(--x-font-size-sm)' }}>
            Show only matching records.
          </p>
          <div style={{ display: 'grid', gap: 8 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Checkbox defaultChecked />
              <span>Open</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Checkbox defaultChecked />
              <span>Filled</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Checkbox />
              <span>Cancelled</span>
            </label>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 12 }}>
            <Popover.Close>Reset</Popover.Close>
            <Button size="sm" variant="primary">
              Apply
            </Button>
          </div>
        </Popover.Content>
      </Popover.Root>
    </div>
  )
}
