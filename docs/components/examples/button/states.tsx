import { Button } from '@xunserver/xui'

export default function ButtonStates() {
  return (
    <div data-testid="example-button-states" style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      <Button loading>Saving</Button>
      <Button disabled>Disabled</Button>
      <Button variant="outline" loading>
        Loading outline
      </Button>
      <Button variant="danger" disabled>
        Disabled danger
      </Button>
    </div>
  )
}
