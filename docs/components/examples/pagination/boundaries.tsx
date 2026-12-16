import { useState } from 'react'
import { Pagination } from '@xunserver/xui'

function Boundary({ pageCount, siblingCount, start }: { pageCount: number; siblingCount: number; start: number }) {
  const [page, setPage] = useState(start)
  return (
    <div style={{ display: 'grid', gap: 4 }}>
      <small>
        pageCount={pageCount} siblingCount={siblingCount} page={page}
      </small>
      <Pagination
        page={page}
        pageCount={pageCount}
        siblingCount={siblingCount}
        onPageChange={setPage}
        label={`Pagination: pageCount ${pageCount}, siblingCount ${siblingCount}, page ${start}`}
      />
    </div>
  )
}

export default function PaginationBoundaries() {
  return (
    <div data-testid="example-pagination-boundaries" style={{ display: 'grid', gap: 16 }}>
      <Boundary pageCount={1} siblingCount={1} start={1} />
      <Boundary pageCount={2} siblingCount={1} start={1} />
      <Boundary pageCount={7} siblingCount={0} start={4} />
      <Boundary pageCount={7} siblingCount={2} start={4} />
      <Boundary pageCount={10000} siblingCount={1} start={500} />
      <Boundary pageCount={0} siblingCount={1} start={1} />
    </div>
  )
}
