---
name: Pagination
nameZh: 分页
slug: pagination
category: navigation
package: "@xui/react"
importPath: "@xui/react/pagination"
stability: stable
since: 1.0.0-rc.0
summary: 带省略号、上一页和下一页控件的分页导航。
parts:
  - name: Pagination
    props: PaginationProps
    element: nav
examples:
  - id: basic
    title: 基础用法
    description: 受控分页，展示当前页、上一页、下一页与省略号。
propDefaults: {}
a11y:
  keyboard:
    - keys: Enter / Space
      descriptionZh: 激活当前页码或上一页/下一页控件。
  notes:
    - 当前页使用 aria-current="page"；每个页码控件都需要可访问名称。
theming:
  classes:
    - .xui-pagination
    - .xui-pagination-ellipsis
    - .xui-pagination-item
    - .xui-pagination-link
    - .xui-pagination-list
  dataAttributes:
    - data-disabled
    - data-state
  cssVariables:
    - --pagination-active-bg
    - --pagination-bg
related:
  - tabs
  - accordion
  - collapsible
  - breadcrumb
contentLocale: zh-CN
whenToUse:
  - 需要把长列表或表格分成多页、并提供页码跳转时使用。
  - 需要上一页/下一页、省略号和当前页高亮时使用。
  - 需要受控页码并与 URL 或数据请求同步时使用。
notes:
  - Pagination 不负责数据请求；页码变化只通过 onPageChange 通知应用。
  - 页数很多时使用 siblingCount 控制省略策略，避免页码条无限增长。
  - 当前页必须有明确状态，不能只靠颜色区分。
  - 无限滚动或虚拟列表场景不要强行加 Pagination；让 DataGrid 自己管理滚动。
keywords:
  - 分页
  - 页码
  - 上一页
  - 下一页
  - pagination
  - page
  - ellipsis
propsZh:
  page: 受控的当前页码。
  pageCount: 总页数。
  onPageChange: 页码变化时返回下一页。
  siblingCount: 当前页两侧显示的页码链接数量。
---

## Overview

Pagination 提供页码、上一页、下一页和省略号，当前页明确标记。它只通过 `onPageChange` 通知应用，不负责数据请求。

## Usage

长列表或表格需要分页时使用；无限滚动或虚拟列表由 DataGrid 自己管理。

```tsx
import { Pagination } from '@xui/react'

<Pagination page={3} pageCount={10} onPageChange={() => {}} />
```

Server-safe: 可以从 `@xui/react` 导入命名空间，或从 `@xui/react/pagination` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## Props

### `Pagination`

属性类型：`PaginationProps`。渲染为 `<nav>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `page` | 受控的当前页码。 | `number` | — |
| `pageCount` | 总页数。 | `number` | — |
| `onPageChange` | 页码变化时返回下一页。 | `((page: number) => void)` | — |
| `siblingCount` | 当前页两侧显示的页码链接数量。 | `number` | — |
| `label` | 可见的标签文本。 | `string` | — |
| `previousLabel` | 上一个控件的可访问标签。 | `string` | — |
| `nextLabel` | 下一个控件的可访问标签。 | `string` | — |

同时接受原生 `<nav>` 属性：`aria-label`、`className`、`children`。

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**键盘**

- **Enter / Space**：激活当前页码或上一页/下一页控件。

**语义说明**

- 当前页使用 aria-current="page"；每个页码控件都需要可访问名称。

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**类名**

- `.xui-pagination`
- `.xui-pagination-ellipsis`
- `.xui-pagination-item`
- `.xui-pagination-link`
- `.xui-pagination-list`

**数据属性**

- `data-disabled`
- `data-state`

**CSS 变量**

- `--pagination-active-bg`
- `--pagination-bg`

## Examples

### 基础用法

受控分页，展示当前页、上一页、下一页与省略号。

已发布源码：[`docs/examples/pagination/basic.tsx`](../examples/pagination/basic.tsx)。

```tsx
import { useState } from 'react'
import { Pagination } from '@xui/react'

export default function PaginationBasic() {
  const [page, setPage] = useState(3)
  return (
    <div data-testid="example-pagination-basic">
      <Pagination page={page} pageCount={10} onPageChange={setPage} />
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [手风琴](./accordion.md) — 可单项或多项展开的折叠列表，用于收纳同级内容。
- [面包屑](./breadcrumb.md) — 以当前页面结尾的语义化链接路径。
- [折叠面板](./collapsible.md) — 带有明确触发器和内容的单项折叠区域。
- [标签页](./tabs.md) — 使用字符串标识和手动或自动激活的标签列表与面板。
