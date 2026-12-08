---
name: "Pagination"
nameZh: "分页"
slug: "pagination"
category: "navigation"
package: "@xui/react"
importPath: "@xui/react/pagination"
stability: "stable"
since: "1.0.0-rc.0"
summary: "带省略号、上一页和下一页控件的分页导航。"
parts:
  - name: "Pagination"
    props: "PaginationProps"
    element: "nav"
examples:
  - id: "basic"
propDefaults: {}
a11y:
  keyboard:
    - "Native button or link activation for each page control."
  notes:
    - "Pagination is controlled through page and onPageChange."
theming:
  classes:
    - ".xui-pagination"
    - ".xui-pagination-ellipsis"
    - ".xui-pagination-item"
    - ".xui-pagination-link"
    - ".xui-pagination-list"
  dataAttributes:
    - "data-disabled"
    - "data-state"
  cssVariables:
    - "--pagination-active-bg"
    - "--pagination-bg"
related:
  - "tabs"
  - "accordion"
  - "collapsible"
  - "breadcrumb"
---

## Overview

Pagination renders numbered page controls with ellipses. The application owns the current page.

## Usage

```tsx
import { Pagination } from '@xui/react'

<Pagination page={3} pageCount={10} onPageChange={() => {}} />
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/pagination`. Only components that own browser state need a client boundary.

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

- **Native button or link activation for each page control.**：待补充。

**语义说明**

- 待补充。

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

### basic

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
