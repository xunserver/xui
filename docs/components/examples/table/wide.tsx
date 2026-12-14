import { Table } from '@xunserver/xui'

const numeric = { textAlign: 'right', fontVariantNumeric: 'tabular-nums' } as const

const rows = [
  ['Mean Reversion', 'STR-001', 'Running', '120', '12.34', '+1,480.80'],
  ['Momentum', 'STR-002', 'Draft', '0', '—', '0.00'],
  ['Spread Monitor', 'STR-003', 'Failed', '30', '105.20', '−3,156.00'],
] as const

export default function TableWide() {
  return (
    <div data-testid="example-table-wide" style={{ overflowX: 'auto' }}>
      <Table.Root style={{ minWidth: 720 }}>
        <Table.Caption>Strategies</Table.Caption>
        <Table.Header>
          <Table.Row>
            <Table.Head scope="col">Name</Table.Head>
            <Table.Head scope="col">ID</Table.Head>
            <Table.Head scope="col">Status</Table.Head>
            <Table.Head scope="col" style={numeric}>
              Quantity
            </Table.Head>
            <Table.Head scope="col" style={numeric}>
              Price
            </Table.Head>
            <Table.Head scope="col" style={numeric}>
              Amount
            </Table.Head>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {rows.map((row) => (
            <Table.Row key={row[1]}>
              <Table.Head scope="row">{row[0]}</Table.Head>
              <Table.Cell>{row[1]}</Table.Cell>
              <Table.Cell>{row[2]}</Table.Cell>
              <Table.Cell style={numeric}>{row[3]}</Table.Cell>
              <Table.Cell style={numeric}>{row[4]}</Table.Cell>
              <Table.Cell style={numeric}>{row[5]}</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
        <Table.Footer>
          <Table.Row>
            <Table.Cell colSpan={3}>Total</Table.Cell>
            <Table.Cell style={numeric}>150</Table.Cell>
            <Table.Cell style={numeric}>—</Table.Cell>
            <Table.Cell style={numeric}>−1,675.20</Table.Cell>
          </Table.Row>
        </Table.Footer>
      </Table.Root>
    </div>
  )
}
