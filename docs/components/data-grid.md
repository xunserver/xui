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

## Overview

DataGrid 是独立的 beta 包，面向大型、需要虚拟化的数据集。它不是增强版 Table，也不在 `@xunserver/xui` 中。它拥有自己的滚动视口，要求通过 `getRowId` 提供稳定行标识，并在 0.x 中使用固定行高。

公开契约包括：

- `DataGridColumn<T>` 描述一列：`id`、`header`、可选的 `accessor`、可选的 `cell`、`sortable`、`width`、`minWidth`、`maxWidth` 和 `align`。
- `DataGridState` 是完整的规范化状态：排序、行选择、列顺序、列可见性、列宽和列固定。受控用法把 `Partial<DataGridState>` 传给 `state`，未提供的键保持非受控。
- `selectionMode` 是 `none`、`single` 或 `multiple`，选择结果是一组行 id。
- `realtime` 接受应用自管的 store；XUI 只订阅，不拥有数据源。
- `ref` 暴露 `DataGridHandle`，用于聚焦单元格、滚动、读写状态和调整列。

## Usage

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

Server-safe: 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/data-grid` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## Props

<!-- generated:props -->

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

## Examples

<!-- generated:examples -->

## Related

Related components are listed on the component page.
