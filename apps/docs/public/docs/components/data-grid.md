---
name: DataGrid
nameZh: 数据网格
slug: data-grid
category: data-grid
package: "@xunserver/xui/data-grid"
importPath: "@xunserver/xui/data-grid"
stability: beta
since: 1.0.0
summary: 带稳定行标识、受控状态和应用自管实时数据的虚拟化数据网格。
parts:
  - name: DataGrid
    props: DataGridProps
    element: div
examples:
  - id: basic
    title: 基础用法
    description: 8 列 10 行确定性数据，覆盖 0、正负数、空值、长名称与对齐，演示选择与行内操作。
  - id: columns
    title: 列定义
    description: 用 DataGridColumn 描述表头、自定义表头渲染、访问器、单元格渲染、宽度、约束和对齐。
  - id: controlled
    title: 受控状态
    description: 用 state/onStateChange 控制排序、选择、列可见性、列宽、列顺序和固定列。
  - id: realtime
    title: 实时单元格
    description: 1000 行确定性模拟行情，Price 与 Mark 两列按 250ms 从应用自管 store 更新，支持暂停、单步和静态快照。
  - id: manual-sorting
    title: 手动排序
    description: 由应用完成排序，网格只负责展示和触发回调；可关闭应用排序观察未重排状态。
typeShapes:
  - DataGridColumn
  - DataGridState
  - DataGridHandle
  - DataGridRealtimeStore
  - DataGridRealtimeOptions
  - DataGridCellContext
  - DataGridSort
  - DataGridSelectionMode
  - DataGridStateUpdater
  - DataGridScrollOptions
propDefaults:
  rowHeight: "32"
  selectionMode: none
a11y:
  keyboard:
    - keys: Arrow keys
      descriptionZh: 移动一个单元格。
    - keys: Home / End
      descriptionZh: 移动到当前行的第一个或最后一个单元格。
    - keys: Space
      descriptionZh: 启用行选择时切换当前行的选择状态；selectionMode 为 none 时无动作。
    - keys: Enter
      descriptionZh: 激活当前行并触发 onRowActivate。
  notes:
    - 行标识必须来自 getRowId；固定行高有助于保持虚拟滚动中的焦点稳定。
    - Space 只切换选择，Enter 才激活行；selectionMode 为 none 时 Space 不选择也不激活。
    - Density 只影响表头高度等可变视觉元素，不改变显式或默认 rowHeight。
theming:
  classes:
    - .x-data-grid
    - .x-data-grid-body
    - .x-data-grid-cell
    - .x-data-grid-cell-content
    - .x-data-grid-empty
    - .x-data-grid-header
    - .x-data-grid-header-cell
    - .x-data-grid-header-label
    - .x-data-grid-resize-handle
    - .x-data-grid-row
    - .x-data-grid-sort
    - .x-data-grid-sort-indicator
    - .x-data-grid-sort-label
    - .x-data-grid-viewport
  dataAttributes:
    - data-align
    - data-column-id
    - data-focused
    - data-grid
    - data-no-row-select
    - data-pinned
    - data-pinned-edge
    - data-row-id
    - data-row-index
    - data-row-parity
    - data-selected
    - data-selection-mode
  cssVariables:
    - --data-grid-bg
    - --data-grid-border
    - --data-grid-current-row-bg
    - --data-grid-fg
    - --data-grid-focus-ring
    - --data-grid-header-bg
    - --data-grid-header-height
    - --data-grid-muted-fg
    - --data-grid-row-alt-bg
    - --data-grid-row-bg
    - --data-grid-selected-bg
related:
  - table
contentLocale: zh-CN
whenToUse:
  - 需要展示成千上万行、并且必须虚拟化滚动的数据时使用。
  - 行有稳定业务标识，能够通过 getRowId 返回时使用。
  - 需要受控排序、列宽、列顺序、列固定或行选择时使用。
  - 需要把应用自管的实时数据接入单元格时使用 realtime。
notes:
  - DataGrid 不是高级 Table；小表格和语义化文档表格继续用 Table。
  - 0.x 中 rowHeight 固定，不能用密度切换改变行高。
  - 必须提供 getRowId；重复 id 会抛错，不要用数组索引代替业务 id。
  - 实时数据源属于应用；XUI 只订阅，不负责行情或缓存。
  - DataGrid 拥有自己的滚动视口，不要再套一层滚动容器。
keywords:
  - 数据网格
  - 虚拟滚动
  - 大数据
propsZh:
  rows: 要渲染的数据行数组。
  columns: 列定义数组，描述表头、访问器、单元格渲染、宽度和对齐。
  getRowId: 返回每行的稳定业务标识；重复 id 会抛错。
  rowHeight: 固定行高，0.x 中不可通过密度改变。
  overscan: 可见范围之外额外渲染的行数，用于平滑快速滚动。
  height: 网格滚动视口的固定高度。
  selectionMode: 行选择模式：none、single 或 multiple。
  manualSorting: 由应用完成排序，网格只展示数据和触发回调。
  state: 受控的规范化状态；未提供的键保持非受控。
  defaultState: 非受控用法下的初始规范化状态。
  onStateChange: 任意状态变化后返回完整的规范化状态。
  onRowActivate: 通过键盘或指针激活行时调用。
  realtime: 应用自管的实时数据仓库与列订阅选项。
  active: 是否启用实时数据订阅。
  emptyMessage: 没有数据行时显示的占位内容。
  getRowLabel: 返回一行的可访问标签。
---

## 概述
DataGrid 是独立的 beta 包，面向大型、需要虚拟化的数据集。它不是增强版 Table，也不在 `@xunserver/xui` 中。它拥有自己的滚动视口，要求通过 `getRowId` 提供稳定行标识，并在 0.x 中使用固定行高。

公开契约包括：

- `DataGridColumn<T>` 描述一列：`id`、`header`、可选的 `accessor`、可选的 `cell`、`sortable`、`width`、`minWidth`、`maxWidth` 和 `align`。
- `DataGridState` 是完整的规范化状态：排序、行选择、列顺序、列可见性、列宽和列固定。受控用法把 `Partial<DataGridState>` 传给 `state`，未提供的键保持非受控。
- `selectionMode` 是 `none`、`single` 或 `multiple`，选择结果是一组行 id。
- `realtime` 接受应用自管的 store；XUI 只订阅，不拥有数据源。
- `ref` 暴露 `DataGridHandle`，用于聚焦单元格、滚动、读写状态和调整列。

## 用法
最小用法需要提供 `rows`、`columns` 和 `getRowId`。

```tsx
import { DataGrid, type DataGridColumn } from '@xunserver/xui/data-grid'

interface Trade {
  id: string
  symbol: string
  price: number
}

const columns: DataGridColumn<Trade>[] = [
  { id: 'symbol', header: 'Symbol', width: 120, sortable: true },
  { id: 'price', header: 'Price', width: 120, align: 'end' },
]

<DataGrid
  aria-label="Trade blotter"
  rows={rows}
  columns={columns}
  getRowId={(row) => row.id}
  selectionMode="multiple"
  height={320}
/>
```

服务端安全（Server-safe）： 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/data-grid` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## 属性
### `DataGrid`

属性类型：`DataGridProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `rows` | 要渲染的数据行数组。 | `readonly T[]` | — |
| `columns` | 列定义数组，描述表头、访问器、单元格渲染、宽度和对齐。 | `readonly DataGridColumn<T>[]` | — |
| `getRowId` | 返回每行的稳定业务标识；重复 id 会抛错。 | `(row: T) => DataGridRowId` | — |
| `rowHeight` | 固定行高，0.x 中不可通过密度改变。 | `number` | `32` |
| `overscan` | 可见范围之外额外渲染的行数，用于平滑快速滚动。 | `number` | — |
| `height` | 网格滚动视口的固定高度。 | `number \| string` | — |
| `selectionMode` | 行选择模式：none、single 或 multiple。 | `'none' \| 'single' \| 'multiple'` | `none` |
| `manualSorting` | 由应用完成排序，网格只展示数据和触发回调。 | `boolean` | — |
| `state` | 受控的规范化状态；未提供的键保持非受控。 | `Partial<DataGridState>` | — |
| `defaultState` | 非受控用法下的初始规范化状态。 | `Partial<DataGridState>` | — |
| `onStateChange` | 任意状态变化后返回完整的规范化状态。 | `((state: DataGridState) => void)` | — |
| `onRowActivate` | 通过键盘或指针激活行时调用。 | `((row: T) => void)` | — |
| `realtime` | 应用自管的实时数据仓库与列订阅选项。 | `DataGridRealtimeOptions` | — |
| `active` | 是否启用实时数据订阅。 | `boolean` | — |
| `emptyMessage` | 没有数据行时显示的占位内容。 | `ReactNode` | — |
| `getRowLabel` | 返回一行的可访问标签。 | `((row: T) => string)` | — |
| `className` | 追加到元素上的类名。 | `string` | — |
| `style` | 应用到元素上的内联样式。 | `CSSProperties` | — |
| `id` | 元素标识。 | `string` | — |
| `aria-label` | 没有可见标签时使用的可访问名称。 | `string` | — |
| `aria-labelledby` | 为当前控件提供标签的元素 id 列表。 | `string` | — |
| `aria-describedby` | 描述当前控件的元素 id 列表。 | `string` | — |
| `data-testid` | 转发到渲染元素上的测试标识。 | `string` | — |

### 类型结构

#### `DataGridColumn`

```ts
export interface DataGridColumn<T> {
    readonly id: string;
    readonly header: ReactNode | ((context: DataGridHeaderContext<T>) => ReactNode);
    readonly accessor?: ((row: T) => unknown) | undefined;
    readonly cell?: ((context: DataGridCellContext<T>) => ReactNode) | undefined;
    readonly sortable?: boolean | undefined;
    readonly sortComparator?: ((a: T, b: T) => number) | undefined;
    readonly resizable?: boolean | undefined;
    readonly width?: number | undefined;
    readonly minWidth?: number | undefined;
    readonly maxWidth?: number | undefined;
    readonly align?: 'start' | 'center' | 'end' | undefined;
}
```

#### `DataGridState`

```ts
export interface DataGridState {
    readonly sorting: readonly DataGridSort[];
    readonly rowSelection: readonly DataGridRowId[];
    readonly columnOrder: readonly string[];
    readonly columnVisibility: Readonly<Record<string, boolean>>;
    readonly columnSizing: Readonly<Record<string, number>>;
    readonly columnPinning: DataGridColumnPinning;
}
```

#### `DataGridHandle`

```ts
export interface DataGridHandle {
    /** Root grid element. */
    readonly element: HTMLDivElement | null;
    /** Focus the cell at a row id and column id. */
    focusCell(rowId: DataGridRowId, columnId: string): void;
    /** Scroll a row into view, optionally aligned. */
    scrollToRow(rowId: DataGridRowId, options?: DataGridScrollOptions): void;
    /** Scroll to a row index. */
    scrollToIndex(index: number, options?: DataGridScrollOptions): void;
    /** Visible row range, or null before layout. */
    getVisibleRange(): {
        startIndex: number;
        endIndex: number;
    } | null;
    /** Current controlled or uncontrolled state snapshot. */
    getState(): DataGridState;
    /** Apply a state updater. */
    setState(updater: DataGridStateUpdater): void;
    /** Replace the sorting model. */
    setSorting(sorting: readonly DataGridSort[]): void;
    /** Toggle sorting for one column. */
    toggleSort(columnId: string, additive?: boolean): void;
    /** Replace the selected row ids. */
    setRowSelection(rowIds: readonly DataGridRowId[]): void;
    /** Show or hide one column. */
    setColumnVisibility(columnId: string, visible: boolean): void;
    /** Pin a column to an edge, or unpin it. */
    setColumnPinned(columnId: string, position: 'left' | 'right' | false): void;
    /** Replace the visible column order. */
    setColumnOrder(columnIds: readonly string[]): void;
    /** Set a column's pixel width. */
    setColumnSize(columnId: string, width: number): void;
    /** Move a column to a target index. */
    moveColumn(columnId: string, targetIndex: number): void;
}
```

#### `DataGridRealtimeStore`

```ts
export interface DataGridRealtimeStore<TValue = unknown> {
    subscribe(key: DataGridCellKey, listener: () => void): () => void;
    getSnapshot(key: DataGridCellKey): TValue;
    getServerSnapshot?(key: DataGridCellKey): TValue;
}
```

#### `DataGridRealtimeOptions`

```ts
export interface DataGridRealtimeOptions<TValue = unknown> {
    readonly store: DataGridRealtimeStore<TValue>;
    readonly columnIds?: readonly string[] | undefined;
    readonly active?: boolean | undefined;
}
```

#### `DataGridCellContext`

```ts
export interface DataGridCellContext<T> {
    readonly row: T;
    readonly rowId: DataGridRowId;
    readonly column: DataGridColumn<T>;
    readonly rowIndex: number;
    readonly columnIndex: number;
    readonly value: unknown;
    readonly realtimeValue: unknown;
}
```

#### `DataGridSort`

```ts
export interface DataGridSort {
    readonly id: string;
    readonly desc: boolean;
}
```

#### `DataGridSelectionMode`

```ts
export type DataGridSelectionMode = 'none' | 'single' | 'multiple';
```

#### `DataGridStateUpdater`

```ts
export type DataGridStateUpdater = DataGridState | ((previous: DataGridState) => DataGridState);
```

#### `DataGridScrollOptions`

```ts
export interface DataGridScrollOptions {
    readonly align?: 'start' | 'center' | 'end' | 'auto';
}
```

## 无障碍
键盘与辅助技术说明由本片段 frontmatter 生成，并渲染在组件页面上。

**键盘**

- **Arrow keys**：移动一个单元格。
- **Home / End**：移动到当前行的第一个或最后一个单元格。
- **Space**：启用行选择时切换当前行的选择状态；selectionMode 为 none 时无动作。
- **Enter**：激活当前行并触发 onRowActivate。

**语义说明**

- 行标识必须来自 getRowId；固定行高有助于保持虚拟滚动中的焦点稳定。
- Space 只切换选择，Enter 才激活行；selectionMode 为 none 时 Space 不选择也不激活。
- Density 只影响表头高度等可变视觉元素，不改变显式或默认 rowHeight。

## 主题定制
类名、数据属性和 CSS 变量由 frontmatter 生成，并对照构建后的样式表校验。

**类名**

- `.x-data-grid`
- `.x-data-grid-body`
- `.x-data-grid-cell`
- `.x-data-grid-cell-content`
- `.x-data-grid-empty`
- `.x-data-grid-header`
- `.x-data-grid-header-cell`
- `.x-data-grid-header-label`
- `.x-data-grid-resize-handle`
- `.x-data-grid-row`
- `.x-data-grid-sort`
- `.x-data-grid-sort-indicator`
- `.x-data-grid-sort-label`
- `.x-data-grid-viewport`

**数据属性**

- `data-align`
- `data-column-id`
- `data-focused`
- `data-grid`
- `data-no-row-select`
- `data-pinned`
- `data-pinned-edge`
- `data-row-id`
- `data-row-index`
- `data-row-parity`
- `data-selected`
- `data-selection-mode`

**CSS 变量**

- `--data-grid-bg`
- `--data-grid-border`
- `--data-grid-current-row-bg`
- `--data-grid-fg`
- `--data-grid-focus-ring`
- `--data-grid-header-bg`
- `--data-grid-header-height`
- `--data-grid-muted-fg`
- `--data-grid-row-alt-bg`
- `--data-grid-row-bg`
- `--data-grid-selected-bg`

## 示例
### 基础用法

8 列 10 行确定性数据，覆盖 0、正负数、空值、长名称与对齐，演示选择与行内操作。

已发布源码：[`docs/examples/data-grid/basic.tsx`](../examples/data-grid/basic.tsx)。

```tsx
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
```

### 列定义

用 DataGridColumn 描述表头、自定义表头渲染、访问器、单元格渲染、宽度、约束和对齐。

已发布源码：[`docs/examples/data-grid/columns.tsx`](../examples/data-grid/columns.tsx)。

```tsx
import { useLocale } from '@xunserver/xui'
import { DataGrid, type DataGridColumn } from '@xunserver/xui/data-grid'

interface Trade {
  id: string
  symbol: string
  venue: string
  price: number
  change: number
  note: string
}

const rows: Trade[] = [
  { id: 't-1', symbol: 'AAPL', venue: 'NASDAQ', price: 101.25, change: 1.4, note: 'Regular session' },
  { id: 't-2', symbol: 'MSFT', venue: 'NASDAQ', price: 402.1, change: -0.6, note: 'Regular session' },
  { id: 't-3', symbol: 'NVDA', venue: 'NYSE', price: 121.4, change: 2.1, note: 'Extended hours' },
  { id: 't-4', symbol: 'AMZN', venue: 'NASDAQ', price: 178.05, change: 0, note: '' },
  { id: 't-5', symbol: 'GOOGL', venue: 'NASDAQ', price: 164.8, change: -1.25, note: 'Long venue description for truncation' },
  { id: 't-6', symbol: 'TSLA', venue: 'NYSE', price: 245.6, change: 3.75, note: 'Regular session' },
  { id: 't-7', symbol: 'META', venue: 'NASDAQ', price: 512.3, change: -0.04, note: 'Auction' },
  { id: 't-8', symbol: 'AMD', venue: 'ARCA', price: 142.75, change: 0.35, note: 'Regular session' },
]

const copy = {
  zh: {
    label: '\u5217\u5b9a\u4e49',
    symbol: '\u6807\u7684',
    venue: '\u4ea4\u6613\u573a\u6240',
    price: '\u4ef7\u683c',
    change: '\u6da8\u8dcc',
    amount: '\u6210\u4ea4\u989d',
    note: '\u5907\u6ce8',
    customHeader: '\u81ea\u5b9a\u4e49\u8868\u5934',
  },
  en: {
    label: 'Column definitions',
    symbol: 'Symbol',
    venue: 'Venue',
    price: 'Price',
    change: 'Change',
    amount: 'Notional',
    note: 'Note',
    customHeader: 'Custom header',
  },
} as const

export default function DataGridColumns() {
  const t = copy[useLocale().startsWith('zh') ? 'zh' : 'en']
  const columns: DataGridColumn<Trade>[] = [
    { id: 'symbol', header: t.symbol, width: 100, minWidth: 80, sortable: true },
    {
      id: 'venue',
      header: t.venue,
      width: 120,
      sortable: false,
      resizable: false,
    },
    {
      id: 'price',
      header: ({ sortDirection }) => (
        <span data-sort-direction={sortDirection || 'none'}>
          <span aria-hidden="true">◆ </span>
          {t.price}
        </span>
      ),
      width: 120,
      minWidth: 90,
      maxWidth: 180,
      align: 'end',
      resizable: true,
      accessor: (row) => row.price,
      sortable: true,
      cell: ({ value }) => Number(value).toFixed(2),
    },
    {
      id: 'change',
      header: t.change,
      width: 110,
      align: 'end',
      sortable: true,
      cell: ({ value }) => {
        const change = Number(value)
        const label = `${change > 0 ? '+' : ''}${change.toFixed(2)}%`
        return change > 0 ? `${label} ▲` : change < 0 ? `${label} ▼` : `${label} •`
      },
    },
    {
      id: 'amount',
      header: t.amount,
      width: 140,
      align: 'end',
      cell: ({ row }) => (row.price * 100).toLocaleString('en-US', { maximumFractionDigits: 2 }),
    },
    {
      id: 'note',
      header: t.note,
      width: 150,
      minWidth: 70,
      cell: ({ value }) => String(value ?? ''),
    },
  ]

  return (
    <div data-testid="example-data-grid-columns" style={{ height: 320 }}>
      <DataGrid
        aria-label={t.label}
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        height={300}
        selectionMode="single"
      />
    </div>
  )
}
```

### 受控状态

用 state/onStateChange 控制排序、选择、列可见性、列宽、列顺序和固定列。

已发布源码：[`docs/examples/data-grid/controlled.tsx`](../examples/data-grid/controlled.tsx)。

```tsx
import { useRef, useState } from 'react'
import { Button, useLocale } from '@xunserver/xui'
import {
  DataGrid,
  type DataGridColumn,
  type DataGridHandle,
  type DataGridState,
} from '@xunserver/xui/data-grid'

interface Trade {
  id: string
  symbol: string
  price: number
  venue: string
  updated: string
}

const rows: Trade[] = [
  { id: 't-1', symbol: 'AAPL', price: 101.25, venue: 'NASDAQ', updated: '09:31' },
  { id: 't-2', symbol: 'MSFT', price: 402.1, venue: 'NASDAQ', updated: '09:32' },
  { id: 't-3', symbol: 'NVDA', price: 121.4, venue: 'NYSE', updated: '09:33' },
  { id: 't-4', symbol: 'AMZN', price: 178.05, venue: 'NASDAQ', updated: '09:34' },
  { id: 't-5', symbol: 'GOOGL', price: 164.8, venue: 'NASDAQ', updated: '09:35' },
  { id: 't-6', symbol: 'TSLA', price: 245.6, venue: 'NYSE', updated: '09:36' },
  { id: 't-7', symbol: 'META', price: 512.3, venue: 'NASDAQ', updated: '09:37' },
  { id: 't-8', symbol: 'AMD', price: 142.75, venue: 'ARCA', updated: '09:38' },
]

const initialState: DataGridState = {
  sorting: [],
  rowSelection: [],
  columnOrder: [],
  columnVisibility: {},
  columnSizing: {},
  columnPinning: { left: [], right: [] },
}

const copy = {
  zh: {
    label: '\u53d7\u63a7\u72b6\u6001\u7f51\u683c',
    symbol: '\u6807\u7684',
    price: '\u4ef7\u683c',
    venue: '\u4ea4\u6613\u573a\u6240',
    updated: '\u66f4\u65b0\u65f6\u95f4',
    sort: '\u6309\u4ef7\u683c\u6392\u5e8f',
    select: '\u9009\u62e9\u524d\u4e24\u884c',
    hide: '\u5207\u6362\u4ea4\u6613\u573a\u6240\u5217',
    pin: '\u56fa\u5b9a/\u53d6\u6d88\u56fa\u5b9a\u7f16\u53f7',
    resize: '\u5207\u6362\u4ef7\u683c\u5217\u5bbd',
    move: '\u79fb\u52a8\u4ea4\u6613\u573a\u6240\u5217',
    reset: '\u91cd\u7f6e\u72b6\u6001',
    state: '\u5f53\u524d\u72b6\u6001',
  },
  en: {
    label: 'Controlled state grid',
    symbol: 'Symbol',
    price: 'Price',
    venue: 'Venue',
    updated: 'Updated',
    sort: 'Sort by price',
    select: 'Select first two',
    hide: 'Toggle venue column',
    pin: 'Pin / unpin symbol',
    resize: 'Toggle price width',
    move: 'Move venue column',
    reset: 'Reset state',
    state: 'Current state',
  },
} as const

export default function DataGridControlled() {
  const t = copy[useLocale().startsWith('zh') ? 'zh' : 'en']
  const [state, setState] = useState<DataGridState>(initialState)
  const ref = useRef<DataGridHandle>(null)
  const columns: DataGridColumn<Trade>[] = [
    { id: 'symbol', header: t.symbol, width: 110, sortable: true },
    { id: 'price', header: t.price, width: 120, align: 'end', sortable: true },
    { id: 'venue', header: t.venue, width: 120, sortable: true },
    { id: 'updated', header: t.updated, width: 120 },
  ]
  const priceSorted = state.sorting.some((entry) => entry.id === 'price')
  const priceDesc = state.sorting.some((entry) => entry.id === 'price' && entry.desc)
  const venueVisible = state.columnVisibility.venue !== false
  const symbolPinned = state.columnPinning.left.includes('symbol')
  const priceWidth = state.columnSizing.price ?? 120

  return (
    <div data-testid="example-data-grid-controlled" style={{ display: 'grid', gap: 8 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        <Button
          size="xs"
          variant="outline"
          onClick={() =>
            ref.current?.setSorting(priceSorted ? (priceDesc ? [] : [{ id: 'price', desc: true }]) : [{ id: 'price', desc: false }])
          }
        >
          {t.sort}
        </Button>
        <Button size="xs" variant="outline" onClick={() => ref.current?.setRowSelection(['t-1', 't-2'])}>
          {t.select}
        </Button>
        <Button
          size="xs"
          variant="outline"
          onClick={() => ref.current?.setColumnVisibility('venue', !venueVisible)}
        >
          {t.hide}
        </Button>
        <Button
          size="xs"
          variant="outline"
          onClick={() => ref.current?.setColumnPinned('symbol', symbolPinned ? false : 'left')}
        >
          {t.pin}
        </Button>
        <Button
          size="xs"
          variant="outline"
          onClick={() => ref.current?.setColumnSize('price', priceWidth === 120 ? 180 : 120)}
        >
          {t.resize}
        </Button>
        <Button size="xs" variant="outline" onClick={() => ref.current?.moveColumn('venue', 0)}>
          {t.move}
        </Button>
        <Button size="xs" variant="ghost" onClick={() => setState(initialState)}>
          {t.reset}
        </Button>
      </div>
      <div style={{ height: 260 }}>
        <DataGrid
          ref={ref}
          aria-label={t.label}
          rows={rows}
          columns={columns}
          getRowId={(row) => row.id}
          height={240}
          selectionMode="multiple"
          state={state}
          onStateChange={setState}
        />
      </div>
      <output data-testid="example-grid-controlled-state" style={{ fontSize: 12 }}>
        {t.state}: {JSON.stringify(state)}
      </output>
    </div>
  )
}
```

### 实时单元格

1000 行确定性模拟行情，Price 与 Mark 两列按 250ms 从应用自管 store 更新，支持暂停、单步和静态快照。

已发布源码：[`docs/examples/data-grid/realtime.tsx`](../examples/data-grid/realtime.tsx)。

```tsx
import { useEffect, useMemo, useState } from 'react'
import { Button, useLocale } from '@xunserver/xui'
import { DataGrid, type DataGridColumn, type DataGridCellKey, type DataGridRealtimeStore } from '@xunserver/xui/data-grid'

interface Quote {
  id: string
  symbol: string
  price: number
  mark: number
  venue: string
  status: string
}

const ROW_COUNT = 1_000
const PHASE = [0, 0.01, -0.01, -100, 900, 0.5, -0.02, 0]

function keyId(key: DataGridCellKey): string {
  return `${key.rowId}:${key.columnId}`
}

function baseValue(rowIndex: number, columnId: string): number {
  const base = 100 + (rowIndex % 37) * 0.25
  return columnId === 'mark' ? base + 0.5 : base
}

function createQuoteStore() {
  const values = new Map<string, number>()
  const listeners = new Map<string, Set<() => void>>()
  let ticks = 0

  const compute = (key: DataGridCellKey): number => {
    const rowIndex = Number(key.rowId.replace(/^rt-/, '')) || 0
    const delta = PHASE[ticks % PHASE.length] ?? 0
    const value = baseValue(rowIndex, key.columnId) + delta
    return Number(Math.max(0, value).toFixed(2))
  }

  const store: DataGridRealtimeStore<number | undefined> = {
    subscribe(key, listener) {
      const id = keyId(key)
      let set = listeners.get(id)
      if (set === undefined) {
        set = new Set()
        listeners.set(id, set)
        if (!values.has(id)) values.set(id, compute(key))
      }
      set.add(listener)
      return () => {
        set?.delete(listener)
      }
    },
    getSnapshot(key) {
      const id = keyId(key)
      if (!values.has(id)) values.set(id, compute(key))
      return values.get(id)
    },
    getServerSnapshot(key) {
      return Number(baseValue(Number(key.rowId.replace(/^rt-/, '')) || 0, key.columnId).toFixed(2))
    },
  }

  return {
    store,
    tick() {
      ticks += 1
      for (const [id, set] of listeners) {
        const [rowId, columnId] = id.split(':') as [string, string]
        values.set(id, compute({ rowId, columnId }))
        for (const listener of [...set]) listener()
      }
    },
    reset() {
      ticks = 0
      for (const [id, set] of listeners) {
        const [rowId, columnId] = id.split(':') as [string, string]
        values.set(id, compute({ rowId, columnId }))
        for (const listener of [...set]) listener()
      }
    },
    subscriptions() {
      return [...listeners.values()].reduce((sum, set) => sum + set.size, 0)
    },
    ticks() {
      return ticks
    },
  }
}

const copy = {
  zh: {
    label: '\u5b9e\u65f6\u884c\u60c5\u7f51\u683c',
    id: '\u7f16\u53f7',
    symbol: '\u6807\u7684',
    price: '\u4ef7\u683c',
    mark: '\u6807\u8bb0\u4ef7',
    venue: '\u4ea4\u6613\u573a\u6240',
    status: '\u72b6\u6001',
    live: '\u5b9e\u65f6 250ms',
    pause: '\u6682\u505c',
    step: '\u5355\u6b65',
    snapshot: '\u9759\u6001\u5feb\u7167',
    running: '\u8fd0\u884c\u4e2d',
    paused: '\u5df2\u6682\u505c',
    staticMode: '\u9759\u6001\u5feb\u7167',
    subscriptions: '\u8ba2\u9605',
  },
  en: {
    label: 'Realtime quote grid',
    id: 'ID',
    symbol: 'Symbol',
    price: 'Price',
    mark: 'Mark',
    venue: 'Venue',
    status: 'Status',
    live: 'Live 250ms',
    pause: 'Pause',
    step: 'Step',
    snapshot: 'Static snapshot',
    running: 'Running',
    paused: 'Paused',
    staticMode: 'Static snapshot',
    subscriptions: 'Subscriptions',
  },
} as const

type Mode = 'live' | 'paused' | 'static'

export default function DataGridRealtime() {
  const t = copy[useLocale().startsWith('zh') ? 'zh' : 'en']
  const data = useMemo(
    () =>
      Array.from({ length: ROW_COUNT }, (_, index): Quote => ({
        id: `rt-${String(index).padStart(4, '0')}`,
        symbol: `SYM${String(index % 100).padStart(3, '0')}`,
        price: Number(baseValue(index, 'price').toFixed(2)),
        mark: Number(baseValue(index, 'mark').toFixed(2)),
        venue: index % 3 === 0 ? 'XNAS' : index % 3 === 1 ? 'XNYS' : 'ARCX',
        status: index % 4 === 0 ? 'Auction' : 'Regular',
      })),
    [],
  )
  const quotes = useMemo(() => createQuoteStore(), [])
  const [mode, setMode] = useState<Mode>('live')
  const [version, setVersion] = useState(0)
  const columns: DataGridColumn<Quote>[] = [
    { id: 'id', header: t.id, width: 100 },
    { id: 'symbol', header: t.symbol, width: 110, sortable: true },
    {
      id: 'price',
      header: t.price,
      width: 110,
      align: 'end',
      sortable: true,
      cell: ({ value, realtimeValue }) => Number(realtimeValue ?? value).toFixed(2),
    },
    {
      id: 'mark',
      header: t.mark,
      width: 110,
      align: 'end',
      sortable: true,
      cell: ({ value, realtimeValue }) => Number(realtimeValue ?? value).toFixed(2),
    },
    { id: 'venue', header: t.venue, width: 100 },
    { id: 'status', header: t.status, width: 100 },
  ]

  useEffect(() => {
    if (mode !== 'live') return
    const timer = window.setInterval(() => {
      quotes.tick()
      setVersion((value) => value + 1)
    }, 250)
    return () => window.clearInterval(timer)
  }, [mode, quotes])

  return (
    <div data-testid="example-data-grid-realtime" style={{ display: 'grid', gap: 8 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
        <Button size="xs" variant={mode === 'live' ? 'primary' : 'outline'} onClick={() => setMode('live')}>
          {t.live}
        </Button>
        <Button size="xs" variant={mode === 'paused' ? 'primary' : 'outline'} onClick={() => setMode('paused')}>
          {t.pause}
        </Button>
        <Button
          size="xs"
          variant="outline"
          disabled={mode === 'static'}
          onClick={() => {
            quotes.tick()
            setVersion((value) => value + 1)
          }}
        >
          {t.step}
        </Button>
        <Button
          size="xs"
          variant={mode === 'static' ? 'primary' : 'outline'}
          onClick={() => {
            quotes.reset()
            setMode('static')
            setVersion((value) => value + 1)
          }}
        >
          {t.snapshot}
        </Button>
        <output data-testid="example-grid-rt-status" style={{ fontSize: 12 }}>
          {mode === 'live' ? t.running : mode === 'paused' ? t.paused : t.staticMode} · {t.subscriptions}{' '}
          {quotes.subscriptions()} · {version}
        </output>
      </div>
      <div style={{ height: 260 }}>
        <DataGrid
          aria-label={t.label}
          rows={data}
          columns={columns}
          getRowId={(row) => row.id}
          height={240}
          rowHeight={32}
          realtime={{
            store: quotes.store,
            columnIds: ['price', 'mark'],
            active: mode !== 'paused',
          }}
        />
      </div>
    </div>
  )
}
```

### 手动排序

由应用完成排序，网格只负责展示和触发回调；可关闭应用排序观察未重排状态。

已发布源码：[`docs/examples/data-grid/manual-sorting.tsx`](../examples/data-grid/manual-sorting.tsx)。

```tsx
import { useMemo, useState } from 'react'
import { useLocale } from '@xunserver/xui'
import { DataGrid, type DataGridColumn, type DataGridSort } from '@xunserver/xui/data-grid'

interface Trade {
  id: string
  symbol: string
  price: number
  venue: string
}

const rows: Trade[] = [
  { id: 't-1', symbol: 'AAPL', price: 101.25, venue: 'NASDAQ' },
  { id: 't-2', symbol: 'MSFT', price: 402.1, venue: 'NASDAQ' },
  { id: 't-3', symbol: 'NVDA', price: 121.4, venue: 'NYSE' },
  { id: 't-4', symbol: 'AMZN', price: 178.05, venue: 'NASDAQ' },
  { id: 't-5', symbol: 'GOOGL', price: 164.8, venue: 'NASDAQ' },
  { id: 't-6', symbol: 'TSLA', price: 245.6, venue: 'NYSE' },
]

const copy = {
  zh: {
    label: '\u624b\u52a8\u6392\u5e8f\u7f51\u683c',
    symbol: '\u6807\u7684',
    price: '\u4ef7\u683c',
    venue: '\u4ea4\u6613\u573a\u6240',
    apply: '\u542f\u7528\u5e94\u7528\u5c42\u6392\u5e8f',
    order: '\u663e\u793a\u987a\u5e8f',
  },
  en: {
    label: 'Manual sorting grid',
    symbol: 'Symbol',
    price: 'Price',
    venue: 'Venue',
    apply: 'Apply application sorting',
    order: 'Visible order',
  },
} as const

export default function DataGridManualSorting() {
  const t = copy[useLocale().startsWith('zh') ? 'zh' : 'en']
  const [sorting, setSorting] = useState<readonly DataGridSort[]>([])
  const [applySorting, setApplySorting] = useState(true)
  const columns: DataGridColumn<Trade>[] = [
    { id: 'symbol', header: t.symbol, width: 120, sortable: true },
    { id: 'price', header: t.price, width: 120, align: 'end', sortable: true },
    { id: 'venue', header: t.venue, width: 120, sortable: true },
  ]
  const visibleRows = useMemo(() => {
    if (!applySorting || sorting.length === 0) return rows
    return [...rows].sort((left, right) => {
      for (const sort of sorting) {
        const leftValue = left[sort.id as keyof Trade]
        const rightValue = right[sort.id as keyof Trade]
        if (leftValue === rightValue) continue
        const direction = leftValue < rightValue ? -1 : 1
        return sort.desc ? -direction : direction
      }
      return 0
    })
  }, [applySorting, sorting])

  return (
    <div data-testid="example-data-grid-manual-sorting" style={{ display: 'grid', gap: 8 }}>
      <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
        <input
          type="checkbox"
          checked={applySorting}
          onChange={(event) => setApplySorting(event.target.checked)}
        />
        {t.apply}
      </label>
      <div style={{ height: 240 }}>
        <DataGrid
          aria-label={t.label}
          rows={visibleRows}
          columns={columns}
          getRowId={(row) => row.id}
          height={220}
          manualSorting
          state={{ sorting }}
          onStateChange={(next) => setSorting(next.sorting)}
        />
      </div>
      <output data-testid="example-grid-manual-order" style={{ fontSize: 12 }}>
        {t.order}: {visibleRows.map((row) => row.symbol).join(' → ')}
      </output>
    </div>
  )
}
```

## 相关组件
相关组件列在组件页面上。

- [表格](./table.md) — 带标题、分区和行表头的语义化 HTML 表格。
