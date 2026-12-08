---
name: "Breadcrumb"
nameZh: "面包屑"
slug: "breadcrumb"
category: "navigation"
package: "@xui/react"
importPath: "@xui/react/breadcrumb"
stability: "stable"
since: "1.0.0-rc.0"
summary: "以当前页面结尾的语义化链接路径。"
parts:
  - name: "Breadcrumb.Root"
    props: "BreadcrumbRootProps"
    element: "nav"
  - name: "Breadcrumb.List"
    props: "BreadcrumbListProps"
    element: "ol"
  - name: "Breadcrumb.Item"
    props: "BreadcrumbItemProps"
    element: "li"
  - name: "Breadcrumb.Link"
    props: "BreadcrumbLinkProps"
    element: "a"
  - name: "Breadcrumb.Page"
    props: "BreadcrumbPageProps"
    element: "span"
  - name: "Breadcrumb.Separator"
    props: "BreadcrumbSeparatorProps"
    element: "li"
examples:
  - id: "basic"
propDefaults: {}
a11y:
  keyboard:
    - "Native link navigation; the current page is not a link."
  notes:
    - "Breadcrumb.Page marks the current page with aria-current."
theming:
  classes:
    - ".xui-breadcrumb"
    - ".xui-breadcrumb-item"
    - ".xui-breadcrumb-link"
    - ".xui-breadcrumb-list"
    - ".xui-breadcrumb-page"
    - ".xui-breadcrumb-separator"
  dataAttributes:
    - "data-state"
  cssVariables:
    - "--breadcrumb-current-fg"
    - "--breadcrumb-fg"
related:
  - "tabs"
  - "accordion"
  - "collapsible"
  - "pagination"
---

## Overview

Breadcrumb shows the path to the current page. Intermediate items are links; the final item is a page marker.

## Usage

```tsx
import { Breadcrumb } from '@xui/react'

<Breadcrumb.Root>
  <Breadcrumb.List>
    <Breadcrumb.Item><Breadcrumb.Link href="/components/">Components</Breadcrumb.Link></Breadcrumb.Item>
    <Breadcrumb.Separator />
    <Breadcrumb.Item><Breadcrumb.Page>Button</Breadcrumb.Page></Breadcrumb.Item>
  </Breadcrumb.List>
</Breadcrumb.Root>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/breadcrumb`. Only components that own browser state need a client boundary.

## Props

### `Breadcrumb.Root`

属性类型：`BreadcrumbRootProps`。渲染为 `<nav>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `aria-label` | 没有可见标签时使用的可访问名称。 | `string` | — |

同时接受原生 `<nav>` 属性：`aria-label`、`className`、`children`。

### `Breadcrumb.List`

属性类型：`BreadcrumbListProps`。渲染为 `<ol>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<ol>` 属性

| 参数 | 说明 |
| --- | --- |
| `className` | 追加的类名。 |
| `children` | 元素子内容。 |

### `Breadcrumb.Item`

属性类型：`BreadcrumbItemProps`。渲染为 `<li>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<li>` 属性

| 参数 | 说明 |
| --- | --- |
| `className` | 追加的类名。 |
| `children` | 元素子内容。 |

### `Breadcrumb.Link`

属性类型：`BreadcrumbLinkProps`。渲染为 `<a>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `render` | 用于替代默认元素渲染组件的元素。 | `ReactElement<Record<string, unknown>>` | — |

同时接受原生 `<a>` 属性：`href`、`target`、`rel`、`download`、`onClick`、`className`、`children`。

### `Breadcrumb.Page`

属性类型：`BreadcrumbPageProps`。渲染为 `<span>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<span>` 属性

| 参数 | 说明 |
| --- | --- |
| `id` | 元素 id。 |
| `className` | 追加的类名。 |
| `style` | 内联样式。 |
| `children` | 元素子内容。 |

### `Breadcrumb.Separator`

属性类型：`BreadcrumbSeparatorProps`。渲染为 `<li>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `children` | 组件内部渲染的子内容。 | `ReactNode` | — |

同时接受原生 `<li>` 属性：`className`、`children`。

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**键盘**

- **Native link navigation; the current page is not a link.**：待补充。

**语义说明**

- 待补充。

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**类名**

- `.xui-breadcrumb`
- `.xui-breadcrumb-item`
- `.xui-breadcrumb-link`
- `.xui-breadcrumb-list`
- `.xui-breadcrumb-page`
- `.xui-breadcrumb-separator`

**数据属性**

- `data-state`

**CSS 变量**

- `--breadcrumb-current-fg`
- `--breadcrumb-fg`

## Examples

### basic

已发布源码：[`docs/examples/breadcrumb/basic.tsx`](../examples/breadcrumb/basic.tsx)。

```tsx
import { Breadcrumb } from '@xui/react'

export default function BreadcrumbBasic() {
  return (
    <div data-testid="example-breadcrumb-basic">
      <Breadcrumb.Root>
        <Breadcrumb.List>
          <Breadcrumb.Item>
            <Breadcrumb.Link href="#components">Components</Breadcrumb.Link>
          </Breadcrumb.Item>
          <Breadcrumb.Separator />
          <Breadcrumb.Item>
            <Breadcrumb.Link href="#installation">Guides</Breadcrumb.Link>
          </Breadcrumb.Item>
          <Breadcrumb.Separator />
          <Breadcrumb.Item>
            <Breadcrumb.Page>Button</Breadcrumb.Page>
          </Breadcrumb.Item>
        </Breadcrumb.List>
      </Breadcrumb.Root>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [手风琴](./accordion.md) — 可单项或多项展开的折叠列表，用于收纳同级内容。
- [折叠面板](./collapsible.md) — 带有明确触发器和内容的单项折叠区域。
- [分页](./pagination.md) — 带省略号、上一页和下一页控件的分页导航。
- [标签页](./tabs.md) — 使用字符串标识和手动或自动激活的标签列表与面板。
