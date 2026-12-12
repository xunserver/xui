import { useState } from 'react'
import { Pagination } from '@xunserver/xui'

export default function PaginationBasic() {
  const [page, setPage] = useState(3)
  return (
    <div data-testid="example-pagination-basic">
      <Pagination page={page} pageCount={10} onPageChange={setPage} />
    </div>
  )
}
