---
name: Breadcrumb
nameZh: 面包屑
slug: breadcrumb
category: navigation
package: "@xunserver/xui"
importPath: "@xunserver/xui/breadcrumb"
stability: stable
since: 1.0.0-rc.0
summary: 以当前页面结尾的语义化链接路径。
parts:
  - name: Breadcrumb.Root
    props: BreadcrumbRootProps
    element: nav
  - name: Breadcrumb.List
    props: BreadcrumbListProps
    element: ol
  - name: Breadcrumb.Item
    props: BreadcrumbItemProps
    element: li
  - name: Breadcrumb.Link
    props: BreadcrumbLinkProps
    element: a
  - name: Breadcrumb.Page
    props: BreadcrumbPageProps
    element: span
  - name: Breadcrumb.Separator
    props: BreadcrumbSeparatorProps
    element: li
examples:
  - id: basic
    title: 基础用法
    description: Workspace / Strategies / Mean reversion 三级路径，使用低噪声箭头分隔。
  - id: long-path
    title: 长路径与窄容器
    description: 6 级路径和 80 字符 ID 在 240px 容器内自然换行，保留当前页与最近父级。
propDefaults: {}
a11y:
  keyboard:
    - keys: Tab
      descriptionZh: 按正常链接顺序在路径中移动。
  notes:
    - 当前页面使用 aria-current="page"；面包屑容器应有可访问名称。
theming:
  classes:
    - .x-breadcrumb
    - .x-breadcrumb-item
    - .x-breadcrumb-link
    - .x-breadcrumb-list
    - .x-breadcrumb-page
    - .x-breadcrumb-separator
  dataAttributes:
    - data-state
  cssVariables:
    - --breadcrumb-current-fg
    - --breadcrumb-fg
related:
  - tabs
  - accordion
  - collapsible
  - pagination
contentLocale: zh-CN
whenToUse:
  - 需要在层级页面中展示当前位置和返回路径时使用。
  - 页面层级较深、用户可能从外部直接进入时使用。
  - 需要让当前页面保持非链接、并标记 aria-current 时使用。
notes:
  - 面包屑不是主导航；顶层入口仍应放在导航栏或侧边导航。
  - 当前页面不应再是链接；使用 Breadcrumb.Page 标记 aria-current。
  - 路径层级应与实际信息架构一致，不要为了凑层级添加虚假节点。
  - 移动端空间不足时优先保留最后两级，而不是全部挤在一行。
keywords:
  - 面包屑
  - 路径
  - 层级
---

## 概述
Breadcrumb 用语义化链接展示从根节点到当前页面的路径。当前页面通过 `Breadcrumb.Page` 标记，不使用链接，并暴露 `aria-current`。

路径行使用 12px 辅助字号和 4px 间距，链接与当前页都保持 28px 的控制高度。当前页通过 600 字重、前景色和 `aria-current` 共同区分，不只依赖颜色。分隔符保持 `aria-hidden` 且不进入 Tab 顺序。

## 用法
在层级较深的页面中展示位置和返回路径；主导航仍应放在导航栏或侧边栏。

`Breadcrumb.Separator` 的默认内容是 `/`。需要更轻的箭头时，通过 `children` 传入 `›` 等合法图形即可，不新增图标运行时：

```tsx
import { Breadcrumb } from '@xunserver/xui'

<Breadcrumb.Root>
  <Breadcrumb.List>
    <Breadcrumb.Item><Breadcrumb.Link href="/components/">Components</Breadcrumb.Link></Breadcrumb.Item>
    <Breadcrumb.Separator />
    <Breadcrumb.Item><Breadcrumb.Page>Button</Breadcrumb.Page></Breadcrumb.Item>
  </Breadcrumb.List>
</Breadcrumb.Root>
```

服务端安全（Server-safe）： 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/breadcrumb` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## 属性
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

## 无障碍
键盘与辅助技术说明由本片段 frontmatter 生成，并渲染在组件页面上。

**键盘**

- **Tab**：按正常链接顺序在路径中移动。

**语义说明**

- 当前页面使用 aria-current="page"；面包屑容器应有可访问名称。

## 主题定制
类名、数据属性和 CSS 变量由 frontmatter 生成，并对照构建后的样式表校验。

**类名**

- `.x-breadcrumb`
- `.x-breadcrumb-item`
- `.x-breadcrumb-link`
- `.x-breadcrumb-list`
- `.x-breadcrumb-page`
- `.x-breadcrumb-separator`

**数据属性**

- `data-state`

**CSS 变量**

- `--breadcrumb-current-fg`
- `--breadcrumb-fg`

## 示例
### 基础用法

Workspace / Strategies / Mean reversion 三级路径，使用低噪声箭头分隔。

已发布源码：[`docs/examples/breadcrumb/basic.tsx`](../examples/breadcrumb/basic.tsx)。

```tsx
import { Breadcrumb } from '@xunserver/xui'

export default function BreadcrumbBasic() {
  return (
    <div data-testid="example-breadcrumb-basic">
      <Breadcrumb.Root aria-label="Breadcrumb: basic path">
        <Breadcrumb.List>
          <Breadcrumb.Item>
            <Breadcrumb.Link href="#workspace">Workspace</Breadcrumb.Link>
          </Breadcrumb.Item>
          <Breadcrumb.Separator>{'›'}</Breadcrumb.Separator>
          <Breadcrumb.Item>
            <Breadcrumb.Link href="#strategies">Strategies</Breadcrumb.Link>
          </Breadcrumb.Item>
          <Breadcrumb.Separator>{'›'}</Breadcrumb.Separator>
          <Breadcrumb.Item>
            <Breadcrumb.Page>Mean reversion</Breadcrumb.Page>
          </Breadcrumb.Item>
        </Breadcrumb.List>
      </Breadcrumb.Root>
    </div>
  )
}
```

### 长路径与窄容器

6 级路径和 80 字符 ID 在 240px 容器内自然换行，保留当前页与最近父级。

已发布源码：[`docs/examples/breadcrumb/long-path.tsx`](../examples/breadcrumb/long-path.tsx)。

```tsx
import { Fragment } from 'react'
import { Breadcrumb } from '@xunserver/xui'

const path = [
  { label: 'Workspace', href: '#workspace' },
  { label: 'Strategies', href: '#strategies' },
  { label: 'Execution and risk controls', href: '#execution' },
  { label: 'Reconciliation history', href: '#history' },
  { label: 'STR-8F3A9C1E7B2D4F6A8C0E2B4D6F8A0C2E', href: '#strategy' },
]

export default function BreadcrumbLongPath() {
  return (
    <div data-testid="example-breadcrumb-long-path" style={{ maxWidth: 240 }}>
      <Breadcrumb.Root aria-label="Breadcrumb: long path">
        <Breadcrumb.List>
          {path.map((item) => (
            <Fragment key={item.href}>
              <Breadcrumb.Item>
                <Breadcrumb.Link href={item.href}>{item.label}</Breadcrumb.Link>
              </Breadcrumb.Item>
              <Breadcrumb.Separator>{'›'}</Breadcrumb.Separator>
            </Fragment>
          ))}
          <Breadcrumb.Item>
            <Breadcrumb.Page>Overview</Breadcrumb.Page>
          </Breadcrumb.Item>
        </Breadcrumb.List>
      </Breadcrumb.Root>
    </div>
  )
}
```

## 相关组件
相关组件列在组件页面上。

- [手风琴](./accordion.md) — 可单项或多项展开的折叠列表，用于收纳同级内容。
- [折叠面板](./collapsible.md) — 带有明确触发器和内容的单项折叠区域。
- [分页](./pagination.md) — 带省略号、上一页和下一页控件的分页导航。
- [标签页](./tabs.md) — 使用字符串标识和手动或自动激活的标签列表与面板。
