import { Button, useLocale } from '@xunserver/xui'
import { DataGrid, type DataGridColumn } from '@xunserver/xui/data-grid'

type StatusKey = 'filled' | 'working' | 'pending' | 'empty'

interface Trade {
  id: string
  name: string
  status: StatusKey
  quantity: number
  price: number
  amount: number | null
  updated: string
  action: 'open' | 'view'
}

const baseRows: Trade[] = [
  { id: 'ORD-1001', name: 'Apple Inc.', status: 'filled', quantity: 120, price: 101.25, amount: 1250.5, updated: '09:31:02', action: 'open' },
  { id: 'ORD-1002', name: 'Microsoft Corporation', status: 'working', quantity: 2_450, price: 402.1, amount: 987_654.32, updated: '09:31:07', action: 'view' },
  { id: 'ORD-1003', name: 'Advanced Execution and Risk Control Strategy', status: 'pending', quantity: 0, price: 0, amount: 0, updated: '09:31:12', action: 'open' },
  { id: 'ORD-1004', name: '\u9ad8\u7ea7\u6267\u884c\u53c2\u6570\u4e0e\u98ce\u9669\u63a7\u5236\u957f\u540d\u79f0\u7b56\u7565', status: 'filled', quantity: -35, price: 98.5, amount: -890.25, updated: '09:31:18', action: 'view' },
  { id: 'ORD-1005', name: 'NVIDIA Corporation', status: 'working', quantity: 9, price: 121.4, amount: null, updated: '09:31:23', action: 'open' },
  { id: 'ORD-1006', name: 'Amazon.com, Inc.', status: 'empty', quantity: 100_000, price: 1_234.56, amount: 123_456_000.5, updated: '09:31:29', action: 'view' },
  { id: 'ORD-1007', name: 'Tesla, Inc.', status: 'pending', quantity: 42, price: 0.01, amount: -12, updated: '09:31:34', action: 'open' },
  { id: 'ORD-1008', name: 'Meta Platforms, Inc.', status: 'filled', quantity: 7, price: 999.99, amount: 6_999.93, updated: '09:31:40', action: 'view' },
  { id: 'ORD-1009', name: 'Alphabet Inc.', status: 'empty', quantity: 0, price: 0, amount: null, updated: '09:31:45', action: 'open' },
  { id: 'ORD-1010', name: 'Broadcom Inc.', status: 'working', quantity: 3, price: 1_250.5, amount: 3_751.5, updated: '09:31:52', action: 'view' },
]

const longNameEn = 'Volume-weighted Execution and Risk Control Strategy'

function rowsFor(isZh: boolean): Trade[] {
  return baseRows.map((row) =>
    row.id === 'ORD-1004' ? { ...row, name: isZh ? row.name : longNameEn } : row,
  )
}

const copy = {
  zh: {
    label: '\u57fa\u7840\u4ea4\u6613\u7f51\u683c',
    columns: {
      id: '\u7f16\u53f7',
      name: '\u540d\u79f0',
      status: '\u72b6\u6001',
      quantity: '\u6570\u91cf',
      price: '\u4ef7\u683c',
      amount: '\u91d1\u989d',
      updated: '\u66f4\u65b0\u65f6\u95f4',
      action: '\u64cd\u4f5c',
    },
    status: { filled: '\u5df2\u6210\u4ea4', working: '\u5904\u7406\u4e2d', pending: '\u5f85\u5904\u7406', empty: '' },
    action: { open: '\u6253\u5f00', view: '\u67e5\u770b' },
  },
  en: {
    label: 'Basic trade grid',
    columns: {
      id: 'ID',
      name: 'Name',
      status: 'Status',
      quantity: 'Quantity',
      price: 'Price',
      amount: 'Amount',
      updated: 'Updated',
      action: 'Action',
    },
    status: { filled: 'Filled', working: 'Working', pending: 'Pending', empty: '' },
    action: { open: 'Open', view: 'View' },
  },
} as const

const numberFormat = new Intl.NumberFormat('en-US')

export default function DataGridBasic() {
  const isZh = useLocale().startsWith('zh')
  const t = copy[isZh ? 'zh' : 'en']
  const rows = rowsFor(isZh)
  const columns: DataGridColumn<Trade>[] = [
    { id: 'id', header: t.columns.id, width: 100, align: 'start', sortable: true },
    { id: 'name', header: t.columns.name, width: 160, align: 'start', sortable: true },
    {
      id: 'status',
      header: t.columns.status,
      width: 100,
      align: 'center',
      sortable: true,
      cell: ({ row }) => t.status[row.status],
    },
    {
      id: 'quantity',
      header: t.columns.quantity,
      width: 90,
      align: 'end',
      sortable: true,
      cell: ({ value }) => numberFormat.format(Number(value)),
    },
    {
      id: 'price',
      header: t.columns.price,
      width: 100,
      align: 'end',
      sortable: true,
      cell: ({ value }) => Number(value).toFixed(2),
    },
    {
      id: 'amount',
      header: t.columns.amount,
      width: 130,
      align: 'end',
      sortable: true,
      cell: ({ value }) => {
        if (value === null || value === undefined) return ''
        const amount = Number(value)
        if (amount === 0) return '0.00'
        const formatted = Math.abs(amount).toLocaleString('en-US', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })
        return amount > 0 ? `+${formatted}` : `-${formatted}`
      },
    },
    { id: 'updated', header: t.columns.updated, width: 120, align: 'start', sortable: true },
    {
      id: 'action',
      header: t.columns.action,
      width: 80,
      align: 'center',
      sortable: false,
      resizable: false,
      cell: ({ row }) => (
        <Button
          size="xs"
          variant="outline"
          data-no-row-select
          data-testid={`example-basic-action-${row.id}`}
        >
          {t.action[row.action]}
        </Button>
      ),
    },
  ]

  return (
    <div data-testid="example-data-grid-basic" style={{ height: 400 }}>
      <DataGrid
        aria-label={t.label}
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        height={380}
        selectionMode="multiple"
      />
    </div>
  )
}
