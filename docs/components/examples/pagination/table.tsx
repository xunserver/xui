import { useState } from 'react'
import { Pagination, Table } from '@xunserver/xui'

const records = Array.from({ length: 53 }, (_, index) => ({
  id: `REC-${String(index + 1).padStart(3, '0')}`,
  name: `Record ${index + 1}`,
  quantity: (index + 1) * 10,
}))

const PAGE_SIZE = 10

export default function PaginationTable() {
  const [page, setPage] = useState(1)
  const start = (page - 1) * PAGE_SIZE
  const visible = records.slice(start, start + PAGE_SIZE)
  return (
    <div data-testid="example-pagination-table" style={{ display: 'grid', gap: 12 }}>
      <Table.Root>
        <Table.Caption>Records</Table.Caption>
        <Table.Header>
          <Table.Row>
            <Table.Head scope="col">ID</Table.Head>
            <Table.Head scope="col">Name</Table.Head>
            <Table.Head scope="col" style={{ textAlign: 'right' }}>
              Quantity
            </Table.Head>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {visible.map((record) => (
            <Table.Row key={record.id} data-testid="example-pagination-row">
              <Table.Cell>{record.id}</Table.Cell>
              <Table.Cell>{record.name}</Table.Cell>
              <Table.Cell style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                {record.quantity}
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table.Root>
      <p data-testid="example-pagination-range">
        Showing {start + 1}–{Math.min(start + PAGE_SIZE, records.length)} of {records.length}
      </p>
      <Pagination
        page={page}
        pageCount={Math.ceil(records.length / PAGE_SIZE)}
        onPageChange={setPage}
        label="Pagination: records table"
      />
    </div>
  )
}
