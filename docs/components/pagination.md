---
name: Pagination
nameZh: 分页
slug: pagination
category: navigation
package: "@xunserver/xui"
importPath: "@xunserver/xui/pagination"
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
    description: pageCount=20、当前页 7、siblingCount=1 的受控分页。
  - id: boundaries
    title: 页数边界
    description: 1/2/7/10000 页与 siblingCount=0/1/2 的首页、中间页和末页。
  - id: table
    title: 表格分页
    description: 53 条记录每页 10 条，翻页时表格与分页栏保持稳定。
propDefaults: {}
a11y:
  keyboard:
    - keys: Enter / Space
      descriptionZh: 激活当前页码或上一页/下一页控件。
  notes:
    - 当前页使用 aria-current="page"；每个页码控件都需要可访问名称。
theming:
  classes:
    - .x-pagination
    - .x-pagination-ellipsis
    - .x-pagination-item
    - .x-pagination-link
    - .x-pagination-list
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
propsZh:
  page: 受控的当前页码。
  pageCount: 总页数。
  onPageChange: 页码变化时返回下一页。
  siblingCount: 当前页两侧显示的页码链接数量。
---

## Overview

Pagination 提供页码、上一页、下一页和省略号，当前页明确标记。它只通过 `onPageChange` 通知应用，不负责数据请求。

每个控件使用 28px 的标准控制高度（随密度为 28/32/36px）和等宽数字。当前页使用中性填充、较强边界和 600 字重，并通过 `aria-current="page"` 标记，不使用大面积品牌色。上一页/下一页保留既有文本字形，不新增图标运行时。

## Usage

长列表或表格需要分页时使用；无限滚动或虚拟列表由 DataGrid 自己管理。

```tsx
import { Pagination } from '@xunserver/xui'

<Pagination page={3} pageCount={10} onPageChange={() => {}} />
```

Server-safe: 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/pagination` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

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
