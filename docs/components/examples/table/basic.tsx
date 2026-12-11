import { Table } from '@xunserver/xui'

export default function TableBasic() {
  return (
    <div data-testid="example-table-basic">
      <Table.Root>
        <Table.Caption>Positions</Table.Caption>
        <Table.Header>
          <Table.Row>
            <Table.Head scope="col">Symbol</Table.Head>
            <Table.Head scope="col">Quantity</Table.Head>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          <Table.Row>
            <Table.Head scope="row">AAPL</Table.Head>
            <Table.Cell>10</Table.Cell>
          </Table.Row>
          <Table.Row>
            <Table.Head scope="row">NVDA</Table.Head>
            <Table.Cell>4</Table.Cell>
          </Table.Row>
        </Table.Body>
        <Table.Footer>
          <Table.Row>
            <Table.Cell>Total</Table.Cell>
            <Table.Cell>14</Table.Cell>
          </Table.Row>
        </Table.Footer>
      </Table.Root>
    </div>
  )
}
