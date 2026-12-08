---
name: DataGrid
nameZh: 数据网格
slug: data-grid
category: data-grid
package: "@xui/data-grid"
importPath: "@xui/data-grid"
stability: beta
since: 0.1.0
summary: 带稳定行标识、受控状态和应用自管实时数据的虚拟化数据网格。
parts:
  - name: DataGrid
    props: DataGridProps
    element: div
examples:
  - id: basic
    title: 基础用法
    description: 最小虚拟化网格，使用 getRowId 提供稳定行标识。
  - id: columns
    title: 列定义
    description: 用 DataGridColumn 描述表头、访问器、单元格渲染、宽度和对齐。
  - id: controlled
    title: 受控状态
    description: 用 state/onStateChange 控制排序、列可见性和列宽。
  - id: realtime
    title: 实时单元格
    description: 从应用自管 store 订阅实时值，并由网格按需重渲染。
  - id: manual-sorting
    title: 手动排序
    description: 由应用完成排序，网格只负责展示和触发回调。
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
    - keys: 方向键
      descriptionZh: 移动一个单元格。
    - keys: Home / End
      descriptionZh: 移动到当前行的第一个或最后一个单元格。
    - keys: Space
      descriptionZh: 启用行选择时切换当前行的选择状态。
    - keys: Enter / Space
      descriptionZh: 激活当前行并触发 onRowActivate。
  notes:
    - 行标识必须来自 getRowId；固定行高有助于保持虚拟滚动中的焦点稳定。
theming:
  classes:
    - .xui-data-grid
    - .xui-data-grid-body
    - .xui-data-grid-cell
    - .xui-data-grid-empty
    - .xui-data-grid-header
    - .xui-data-grid-header-cell
    - .xui-data-grid-header-label
    - .xui-data-grid-resize-handle
    - .xui-data-grid-row
    - .xui-data-grid-sort
    - .xui-data-grid-sort-indicator
    - .xui-data-grid-sort-label
    - .xui-data-grid-viewport
  dataAttributes:
    - data-align
    - data-column-id
    - data-focused
    - data-grid
    - data-no-row-select
    - data-pinned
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
  - data grid
  - virtualized
  - realtime
  - sorting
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

## Overview

DataGrid 是独立的 beta 包，面向大型、需要虚拟化的数据集。它不是增强版 Table，也不在 `@xui/react` 中。它拥有自己的滚动视口，要求通过 `getRowId` 提供稳定行标识，并在 0.x 中使用固定行高。

公开契约包括：

- `DataGridColumn<T>` 描述一列：`id`、`header`、可选的 `accessor`、可选的 `cell`、`sortable`、`width`、`minWidth`、`maxWidth` 和 `align`。
- `DataGridState` 是完整的规范化状态：排序、行选择、列顺序、列可见性、列宽和列固定。受控用法把 `Partial<DataGridState>` 传给 `state`，未提供的键保持非受控。
- `selectionMode` 是 `none`、`single` 或 `multiple`，选择结果是一组行 id。
- `realtime` 接受应用自管的 store；XUI 只订阅，不拥有数据源。
- `ref` 暴露 `DataGridHandle`，用于聚焦单元格、滚动、读写状态和调整列。

## Usage

最小用法需要提供 `rows`、`columns` 和 `getRowId`。

```tsx
import { DataGrid, type DataGridColumn } from '@xui/data-grid'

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

Server-safe: 可以从 `@xui/react` 导入命名空间，或从 `@xui/react/data-grid` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## Props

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

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**键盘**

- **Arrow keys**：移动一个单元格。
- **Home / End**：移动到当前行的第一个或最后一个单元格。
- **Space**：启用行选择时切换当前行的选择状态。
- **Enter / Space**：激活当前行并触发 onRowActivate。

**语义说明**

- 行标识必须来自 getRowId；固定行高有助于保持虚拟滚动中的焦点稳定。

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**类名**

- `.xui-data-grid`
- `.xui-data-grid-body`
- `.xui-data-grid-cell`
- `.xui-data-grid-empty`
- `.xui-data-grid-header`
- `.xui-data-grid-header-cell`
- `.xui-data-grid-header-label`
- `.xui-data-grid-resize-handle`
- `.xui-data-grid-row`
- `.xui-data-grid-sort`
- `.xui-data-grid-sort-indicator`
- `.xui-data-grid-sort-label`
- `.xui-data-grid-viewport`

**数据属性**

- `data-align`
- `data-column-id`
- `data-focused`
- `data-grid`
- `data-no-row-select`
- `data-pinned`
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

## Examples

### 基础用法

最小虚拟化网格，使用 getRowId 提供稳定行标识。

已发布源码：[`docs/examples/data-grid/basic.tsx`](../examples/data-grid/basic.tsx)。

```tsx
import { DataGrid, type DataGridColumn } from '@xui/data-grid'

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
]

const columns: DataGridColumn<Trade>[] = [
  { id: 'symbol', header: 'Symbol', width: 120, sortable: true },
  { id: 'price', header: 'Price', width: 120, align: 'end', sortable: true },
  { id: 'venue', header: 'Venue', width: 120 },
]

export default function DataGridBasic() {
  return (
    <div data-testid="example-data-grid-basic" style={{ height: 240 }}>
      <DataGrid
        aria-label="Trade blotter"
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        height={220}
        selectionMode="multiple"
      />
    </div>
  )
}
```

### 列定义

用 DataGridColumn 描述表头、访问器、单元格渲染、宽度和对齐。

已发布源码：[`docs/examples/data-grid/columns.tsx`](../examples/data-grid/columns.tsx)。

```tsx
import { DataGrid, type DataGridColumn } from '@xui/data-grid'

interface Trade {
  id: string
  symbol: string
  price: number
  change: number
}

const rows: Trade[] = [
  { id: 't-1', symbol: 'AAPL', price: 101.25, change: 1.4 },
  { id: 't-2', symbol: 'MSFT', price: 402.1, change: -0.6 },
  { id: 't-3', symbol: 'NVDA', price: 121.4, change: 2.1 },
]

const columns: DataGridColumn<Trade>[] = [
  { id: 'symbol', header: 'Symbol', width: 110, sortable: true },
  {
    id: 'price',
    header: 'Price',
    width: 120,
    minWidth: 90,
    maxWidth: 180,
    align: 'end',
    resizable: true,
    accessor: (row) => row.price,
    sortable: true,
  },
  {
    id: 'change',
    header: 'Change',
    width: 110,
    align: 'end',
    cell: ({ value }) => {
      const change = Number(value)
      return `${change > 0 ? '+' : ''}${change}%`
    },
  },
]

export default function DataGridColumns() {
  return (
    <div data-testid="example-data-grid-columns" style={{ height: 220 }}>
      <DataGrid
        aria-label="Column shapes"
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        height={200}
      />
    </div>
  )
}
```

### 受控状态

用 state/onStateChange 控制排序、列可见性和列宽。

已发布源码：[`docs/examples/data-grid/controlled.tsx`](../examples/data-grid/controlled.tsx)。

```tsx
import { useState } from 'react'
import { DataGrid, type DataGridColumn, type DataGridState } from '@xui/data-grid'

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
]

const columns: DataGridColumn<Trade>[] = [
  { id: 'symbol', header: 'Symbol', width: 120, sortable: true },
  { id: 'price', header: 'Price', width: 120, align: 'end', sortable: true },
  { id: 'venue', header: 'Venue', width: 120 },
]

const initialState: DataGridState = {
  sorting: [],
  rowSelection: [],
  columnOrder: [],
  columnVisibility: {},
  columnSizing: {},
  columnPinning: { left: [], right: [] },
}

export default function DataGridControlled() {
  const [state, setState] = useState<DataGridState>(initialState)
  return (
    <div data-testid="example-data-grid-controlled" style={{ height: 240 }}>
      <DataGrid
        aria-label="Controlled blotter"
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        height={220}
        state={state}
        onStateChange={setState}
      />
    </div>
  )
}
```

### 实时单元格

从应用自管 store 订阅实时值，并由网格按需重渲染。

已发布源码：[`docs/examples/data-grid/realtime.tsx`](../examples/data-grid/realtime.tsx)。

```tsx
import { DataGrid, type DataGridColumn, type DataGridRealtimeStore } from '@xui/data-grid'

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
]

const columns: DataGridColumn<Trade>[] = [
  { id: 'symbol', header: 'Symbol', width: 120, sortable: true },
  { id: 'price', header: 'Price', width: 120, align: 'end', sortable: true },
  { id: 'venue', header: 'Venue', width: 120 },
]

const listeners = new Map<string, Set<() => void>>()
const prices: Record<string, number> = {
  't-1:price': 101.5,
  't-2:price': 402.25,
  't-3:price': 121.75,
}

const store: DataGridRealtimeStore<number> = {
  subscribe(key, listener) {
    const id = key.rowId + ':' + key.columnId
    const listenersForCell = listeners.get(id) ?? new Set<() => void>()
    listenersForCell.add(listener)
    listeners.set(id, listenersForCell)
    return () => {
      listenersForCell.delete(listener)
    }
  },
  getSnapshot(key) {
    return prices[key.rowId + ':' + key.columnId] ?? 0
  },
}

const realtimeColumns: DataGridColumn<Trade>[] = [
  { id: 'symbol', header: 'Symbol', width: 120 },
  {
    id: 'price',
    header: 'Price',
    width: 140,
    align: 'end',
    cell: ({ realtimeValue, value }) => String(realtimeValue ?? value),
  },
]

export default function DataGridRealtime() {
  return (
    <div data-testid="example-data-grid-realtime" style={{ height: 240 }}>
      <DataGrid
        aria-label="Realtime blotter"
        rows={rows}
        columns={realtimeColumns}
        getRowId={(row) => row.id}
        height={220}
        realtime={{ store, columnIds: ['price'] }}
      />
    </div>
  )
}
```

### 手动排序

由应用完成排序，网格只负责展示和触发回调。

已发布源码：[`docs/examples/data-grid/manual-sorting.tsx`](../examples/data-grid/manual-sorting.tsx)。

```tsx
import { useState } from 'react'
import { DataGrid, type DataGridColumn, type DataGridSort } from '@xui/data-grid'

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
]

const columns: DataGridColumn<Trade>[] = [
  { id: 'symbol', header: 'Symbol', width: 120, sortable: true },
  { id: 'price', header: 'Price', width: 120, align: 'end', sortable: true },
  { id: 'venue', header: 'Venue', width: 120 },
]

export default function DataGridManualSorting() {
  const [sorting, setSorting] = useState<readonly DataGridSort[]>([])
  return (
    <div data-testid="example-data-grid-manual-sorting" style={{ height: 240 }}>
      <DataGrid
        aria-label="Server-sorted blotter"
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        height={220}
        manualSorting
        state={{ sorting }}
        onStateChange={(next) => setSorting(next.sorting)}
      />
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [表格](./table.md) — 带标题、分区和行表头的语义化 HTML 表格。
