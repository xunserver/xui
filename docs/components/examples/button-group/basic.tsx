import { Button, ButtonGroup } from '@xunserver/xui'

export default function ButtonGroupBasic() {
  return (
    <div data-testid="example-button-group-basic">
      <ButtonGroup aria-label="Range">
        <Button>Day</Button>
        <Button>Week</Button>
        <Button>Month</Button>
      </ButtonGroup>
    </div>
  )
}
