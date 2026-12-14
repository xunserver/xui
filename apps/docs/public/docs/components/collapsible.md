---
name: Collapsible
nameZh: 折叠面板
slug: collapsible
category: navigation
package: "@xunserver/xui"
importPath: "@xunserver/xui/collapsible"
stability: stable
since: 1.0.0-rc.0
summary: 带有明确触发器和内容的单项折叠区域。
parts:
  - name: Collapsible.Root
    props: CollapsibleRootProps
    element: div
  - name: Collapsible.Trigger
    props: CollapsibleTriggerProps
    element: button
  - name: Collapsible.Indicator
    props: CollapsibleIndicatorProps
    element: span
  - name: Collapsible.Content
    props: CollapsibleContentProps
    element: div
examples:
  - id: basic
    title: 基础用法
    description: 默认收起的「高级选项」，展开后显示 3 个 Field。
  - id: keep-mounted
    title: 保留挂载
    description: keepMounted 让输入值在关闭后仍然保留。
  - id: independent
    title: 面板内多个独立区域
    description: 同一个 Panel 中的三个 Collapsible 各自展开，互不互斥。
propDefaults: {}
a11y:
  keyboard:
    - keys: Enter / Space
      descriptionZh: 展开或收起区域。
  notes:
    - 触发器通过 aria-expanded 和 aria-controls 与区域关联。
theming:
  classes:
    - .x-collapsible
    - .x-collapsible-content
    - .x-collapsible-indicator
    - .x-collapsible-trigger
  dataAttributes:
    - data-state
    - data-disabled
  cssVariables:
    - --collapsible-trigger-hover-bg
related:
  - tabs
  - accordion
  - breadcrumb
  - pagination
contentLocale: zh-CN
whenToUse:
  - 需要在一个触发器和一块内容之间建立单项展开/收起关系时使用。
  - 内容默认收起、但用户需要时能原地展开时使用。
  - 需要 keepMounted 让内容关闭时仍保留在 DOM 中时使用。
notes:
  - 多个互斥或成组面板用 Accordion；Collapsible 只管理一个区域。
  - 触发器必须有明确的展开状态，不要只用旋转图标表达。
  - 关闭时若内容包含表单，注意 keepMounted 会保留其状态。
  - 需要模态或浮层时用 Dialog、Drawer 或 Popover，不要用 Collapsible 模拟。
keywords:
  - 折叠面板
  - 展开
  - 收起
propsZh:
  open: 受控的展开状态。
  defaultOpen: 非受控用法下的初始展开状态。
  onOpenChange: 展开状态变化时返回下一个状态。
  keepMounted: 关闭时仍保持内容挂载，保留内部状态。
---

## 概述
Collapsible 管理一个触发器与一块内容之间的单项展开/收起关系。关闭时可以用 `keepMounted` 保留内容及其内部状态。

触发器是整行点击目标，使用与 Accordion 相同的 `--x-nav-row-height`、13px medium 文字和右侧指示器。单独使用时不会强制添加分组边框或卡片；内容区域的显隐由 `aria-expanded` 与 `hidden` 属性决定。

## 用法
内容默认收起、但用户需要时能原地展开时使用；多个面板成组时用 Accordion。

```tsx
import { Collapsible } from '@xunserver/xui'

<Collapsible.Root defaultOpen>
  <Collapsible.Trigger>Details</Collapsible.Trigger>
  <Collapsible.Content>Position details</Collapsible.Content>
</Collapsible.Root>
```

服务端安全（Server-safe）： 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/collapsible` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## 属性
### `Collapsible.Root`

属性类型：`CollapsibleRootProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `open` | 受控的展开状态。 | `boolean` | — |
| `defaultOpen` | 非受控用法下的初始展开状态。 | `boolean` | — |
| `onOpenChange` | 展开状态变化时返回下一个状态。 | `((open: boolean) => void)` | — |
| `disabled` | 禁用控件并阻止交互。 | `boolean` | — |
| `className` | 追加到元素上的类名。 | `string` | — |
| `children` | 组件内部渲染的子内容。 | `ReactNode` | — |

### `Collapsible.Trigger`

属性类型：`CollapsibleTriggerProps`。渲染为 `<button>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `render` | 用于替代默认元素渲染组件的元素。 | `ReactElement<Record<string, unknown>>` | — |

同时接受原生 `<button>` 属性：`type`、`name`、`value`、`disabled`、`form`、`onClick`、`onFocus`、`onBlur`、`className`、`children`。

### `Collapsible.Indicator`

属性类型：`CollapsibleIndicatorProps`。渲染为 `<span>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<span>` 属性

| 参数 | 说明 |
| --- | --- |
| `id` | 元素 id。 |
| `className` | 追加的类名。 |
| `style` | 内联样式。 |
| `children` | 元素子内容。 |

### `Collapsible.Content`

属性类型：`CollapsibleContentProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `keepMounted` | 关闭时仍保持内容挂载，保留内部状态。 | `boolean` | — |

同时接受原生 `<div>` 属性：`id`、`className`、`style`、`role`、`onClick`、`children`。

## 无障碍
键盘与辅助技术说明由本片段 frontmatter 生成，并渲染在组件页面上。

**键盘**

- **Enter / Space**：展开或收起区域。

**语义说明**

- 触发器通过 aria-expanded 和 aria-controls 与区域关联。

## 主题定制
类名、数据属性和 CSS 变量由 frontmatter 生成，并对照构建后的样式表校验。

**类名**

- `.x-collapsible`
- `.x-collapsible-content`
- `.x-collapsible-indicator`
- `.x-collapsible-trigger`

**数据属性**

- `data-disabled`
- `data-state`

**CSS 变量**

- `--collapsible-trigger-hover-bg`

## 示例
### 基础用法

默认收起的「高级选项」，展开后显示 3 个 Field。

已发布源码：[`docs/examples/collapsible/basic.tsx`](../examples/collapsible/basic.tsx)。

```tsx
import { Collapsible, Field, Input } from '@xunserver/xui'

export default function CollapsibleBasic() {
  return (
    <div data-testid="example-collapsible-basic" style={{ width: '100%', maxWidth: 520 }}>
      <Collapsible.Root>
        <Collapsible.Trigger>
          <span>Advanced options</span>
          <Collapsible.Indicator />
        </Collapsible.Trigger>
        <Collapsible.Content>
          <div style={{ display: 'grid', gap: 12 }}>
            <Field.Root>
              <Field.Label>Timeout</Field.Label>
              <Input defaultValue="30" inputMode="numeric" />
            </Field.Root>
            <Field.Root>
              <Field.Label>Retry limit</Field.Label>
              <Input defaultValue="3" inputMode="numeric" />
            </Field.Root>
            <Field.Root>
              <Field.Label>Notes</Field.Label>
              <Input placeholder="Optional execution notes" />
            </Field.Root>
          </div>
        </Collapsible.Content>
      </Collapsible.Root>
    </div>
  )
}
```

### 保留挂载

keepMounted 让输入值在关闭后仍然保留。

已发布源码：[`docs/examples/collapsible/keep-mounted.tsx`](../examples/collapsible/keep-mounted.tsx)。

```tsx
import { useState } from 'react'
import { Button, Collapsible, Field, Input } from '@xunserver/xui'

export default function CollapsibleKeepMounted() {
  const [open, setOpen] = useState(false)
  return (
    <div data-testid="example-collapsible-keep-mounted" style={{ width: '100%', maxWidth: 520 }}>
      <Collapsible.Root open={open} onOpenChange={setOpen}>
        <Collapsible.Trigger>
          <span>Advanced options</span>
          <Collapsible.Indicator />
        </Collapsible.Trigger>
        <Collapsible.Content keepMounted>
          <Field.Root>
            <Field.Label>Reference</Field.Label>
            <Input data-testid="example-collapsible-input" defaultValue="example" />
            <Field.Description>
              The value stays mounted while the region is closed.
            </Field.Description>
          </Field.Root>
        </Collapsible.Content>
      </Collapsible.Root>
      <Button
        size="sm"
        variant="outline"
        data-testid="example-collapsible-external"
        onClick={() => setOpen((current) => !current)}
      >
        Toggle externally
      </Button>
    </div>
  )
}
```

### 面板内多个独立区域

同一个 Panel 中的三个 Collapsible 各自展开，互不互斥。

已发布源码：[`docs/examples/collapsible/independent.tsx`](../examples/collapsible/independent.tsx)。

```tsx
import { Collapsible, Panel } from '@xunserver/xui'

const regions = ['Venue routing', 'Rate limits', 'Audit trail']

export default function CollapsibleIndependent() {
  return (
    <div data-testid="example-collapsible-independent" style={{ maxWidth: 360 }}>
      <Panel.Root>
        <Panel.Header>Advanced details</Panel.Header>
        <Panel.Body>
          <div style={{ display: 'grid', gap: 8 }}>
            {regions.map((region) => (
              <Collapsible.Root key={region}>
                <Collapsible.Trigger>
                  <span>{region}</span>
                  <Collapsible.Indicator />
                </Collapsible.Trigger>
                <Collapsible.Content>
                  {region} settings are independent of the other regions.
                </Collapsible.Content>
              </Collapsible.Root>
            ))}
          </div>
        </Panel.Body>
      </Panel.Root>
    </div>
  )
}
```

## 相关组件
相关组件列在组件页面上。

- [手风琴](./accordion.md) — 可单项或多项展开的折叠列表，用于收纳同级内容。
- [面包屑](./breadcrumb.md) — 以当前页面结尾的语义化链接路径。
- [分页](./pagination.md) — 带省略号、上一页和下一页控件的分页导航。
- [标签页](./tabs.md) — 使用字符串标识和手动或自动激活的标签列表与面板。
