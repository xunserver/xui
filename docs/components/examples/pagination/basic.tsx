import { useState } from 'react'
import { Pagination } from '@xunserver/xui'

export default function PaginationBasic() {
  const [page, setPage] = useState(7)
  return (
    <div data-testid="example-pagination-basic" style={{ display: 'grid', gap: 8 }}>
      <Pagination
        page={page}
        pageCount={20}
        siblingCount={1}
        onPageChange={setPage}
        label="Pagination: basic"
      />
      <p>Showing 121–140 of 398 records</p>
      <p>Current page: {page}</p>
    </div>
  )
}
