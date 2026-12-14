---
name: Tabs
nameZh: 标签页
slug: tabs
category: navigation
package: "@xunserver/xui"
importPath: "@xunserver/xui/tabs"
stability: stable
since: 1.0.0-rc.0
summary: 使用字符串标识和手动或自动激活的标签列表与面板。
parts:
  - name: Tabs.Root
    props: TabsRootProps
    element: div
  - name: Tabs.List
    props: TabsListProps
    element: div
  - name: Tabs.Trigger
    props: TabsTriggerProps
    element: button
  - name: Tabs.Content
    props: TabsContentProps
    element: div
examples:
  - id: basic
    title: 基础用法
    description: Overview、Orders、Settings 三个标签，选中态使用细下划线标记。
  - id: manual
    title: 手动激活
    description: 方向键只移动焦点，按 Enter/Space 才切换面板。
  - id: states
    title: 状态对照
    description: 选中、未选中、禁用与无默认选中值的行为。
  - id: controlled
    title: 受控切换
    description: 由外部状态驱动当前标签，并在重复点击当前项时保持稳定。
  - id: vertical
    title: 纵向标签
    description: 在 200px 详情列中使用纵向标签，选中标记随方向适配。
  - id: many
    title: 多标签与窄容器
    description: 10 个标签和长英文标签在窄容器内滚动，不挤压正文。
propDefaults: {}
a11y:
  keyboard:
    - keys: Arrow keys
      descriptionZh: 在标签之间移动焦点。
    - keys: Enter / Space
      descriptionZh: 在手动激活模式下切换面板。
    - keys: Home / End
      descriptionZh: 移动到第一个或最后一个标签。
  notes:
    - 标签与面板通过稳定的字符串值关联；手动激活模式不会在焦点移动时切换内容。
theming:
  classes:
    - .x-tabs
    - .x-tabs-content
    - .x-tabs-list
    - .x-tabs-trigger
  dataAttributes:
    - data-state
    - data-disabled
    - data-orientation
  cssVariables:
    - --tabs-list-bg
    - --tabs-trigger-active-bg
    - --tabs-trigger-fg
related:
  - accordion
  - collapsible
  - breadcrumb
  - pagination
contentLocale: zh-CN
whenToUse:
  - 在同一上下文中切换多个互斥视图，且用户需要快速来回比较时使用。
  - 标签数量适中、标签文字能清楚区分内容时使用。
  - 需要手动激活（键盘移动焦点但不立即切换）以适配重内容面板时使用。
notes:
  - Tabs 不是路由；需要 URL 驱动的页面切换时由应用自己同步路由。
  - 标签值必须是稳定字符串；不要用索引作为身份。
  - 标签过多时应改用侧边导航或 Select，避免横向滚动难以发现。
  - 每个面板都应有明确的标签关联；不要只靠视觉位置。
keywords:
  - 标签页
  - 选项卡
  - 切换
propsZh:
  value: 受控的当前标签值。
  defaultValue: 非受控用法下的初始标签值；不提供时没有标签被选中。
  onValueChange: 当前标签变化时返回下一个值。
  orientation: 标签列表的方向。
  activationMode: 焦点移动时自动激活，还是等待 Enter/Space 手动激活。
  wrapFocus: 焦点到达末尾后是否回到第一个标签。
---

## 概述
Tabs 通过字符串值在多个面板之间切换。没有提供 `value` 或 `defaultValue` 时，不会默认选中任何标签。

标签行使用 `--x-nav-row-height`，与 Panel.Header 共享同一文字轴。选中态是文字权重加一条细下划线（纵向时为起始侧细线），hover 只使用轻微中性背景；焦点环与选中标记彼此独立，切换不会改变行高或相邻标签宽度。

## 用法
用字符串值把标签与面板关联。需要手动激活时使用 `activationMode="manual"`。

标签较多或容器较窄时，标签条在自身范围内横向滚动，正文不会被挤压，也不需要新增溢出菜单 API。

```tsx
import { Tabs } from '@xunserver/xui'

<Tabs.Root defaultValue="overview">
  <Tabs.List><Tabs.Trigger value="overview">Overview</Tabs.Trigger></Tabs.List>
  <Tabs.Content value="overview">Positions</Tabs.Content>
</Tabs.Root>
```

服务端安全（Server-safe）： 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/tabs` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## 属性
### `Tabs.Root`

属性类型：`TabsRootProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `value` | 受控的当前标签值。 | `string` | — |
| `defaultValue` | 非受控用法下的初始标签值；不提供时没有标签被选中。 | `string` | — |
| `onValueChange` | 当前标签变化时返回下一个值。 | `((value: string) => void)` | — |
| `orientation` | 标签列表的方向。 | `'horizontal' \| 'vertical'` | — |
| `activationMode` | 焦点移动时自动激活，还是等待 Enter/Space 手动激活。 | `'automatic' \| 'manual'` | — |
| `className` | 追加到元素上的类名。 | `string` | — |
| `children` | 组件内部渲染的子内容。 | `ReactNode` | — |

### `Tabs.List`

属性类型：`TabsListProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `wrapFocus` | 焦点到达末尾后是否回到第一个标签。 | `boolean` | — |

同时接受原生 `<div>` 属性：`id`、`className`、`style`、`role`、`onClick`、`children`。

### `Tabs.Trigger`

属性类型：`TabsTriggerProps`。渲染为 `<button>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `value` | 受控的当前标签值。 | `string` | — |

同时接受原生 `<button>` 属性：`type`、`name`、`value`、`disabled`、`form`、`onClick`、`onFocus`、`onBlur`、`className`、`children`。

### `Tabs.Content`

属性类型：`TabsContentProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `value` | 受控的当前标签值。 | `string` | — |

同时接受原生 `<div>` 属性：`id`、`className`、`style`、`role`、`onClick`、`children`。

## 无障碍
键盘与辅助技术说明由本片段 frontmatter 生成，并渲染在组件页面上。

**键盘**

- **Arrow keys**：在标签之间移动焦点。
- **Enter / Space**：在手动激活模式下切换面板。
- **Home / End**：移动到第一个或最后一个标签。

**语义说明**

- 标签与面板通过稳定的字符串值关联；手动激活模式不会在焦点移动时切换内容。

## 主题定制
类名、数据属性和 CSS 变量由 frontmatter 生成，并对照构建后的样式表校验。

**类名**

- `.x-tabs`
- `.x-tabs-content`
- `.x-tabs-list`
- `.x-tabs-trigger`

**数据属性**

- `data-disabled`
- `data-orientation`
- `data-state`

**CSS 变量**

- `--tabs-list-bg`
- `--tabs-trigger-active-bg`
- `--tabs-trigger-fg`

## 示例
### 基础用法

Overview、Orders、Settings 三个标签，选中态使用细下划线标记。

已发布源码：[`docs/examples/tabs/basic.tsx`](../examples/tabs/basic.tsx)。

```tsx
import { Tabs } from '@xunserver/xui'

export default function TabsBasic() {
  return (
    <div data-testid="example-tabs-basic">
      <Tabs.Root defaultValue="overview">
        <Tabs.List aria-label="Strategy views">
          <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
          <Tabs.Trigger value="orders">Orders</Tabs.Trigger>
          <Tabs.Trigger value="settings">Settings</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="overview">Positions and exposure.</Tabs.Content>
        <Tabs.Content value="orders">Working and filled orders.</Tabs.Content>
        <Tabs.Content value="settings">Execution preferences.</Tabs.Content>
      </Tabs.Root>
    </div>
  )
}
```

### 手动激活

方向键只移动焦点，按 Enter/Space 才切换面板。

已发布源码：[`docs/examples/tabs/manual.tsx`](../examples/tabs/manual.tsx)。

```tsx
import { Tabs } from '@xunserver/xui'

export default function TabsManual() {
  return (
    <div data-testid="example-tabs-manual">
      <Tabs.Root defaultValue="overview" activationMode="manual">
        <Tabs.List aria-label="Position views">
          <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
          <Tabs.Trigger value="activity">Activity</Tabs.Trigger>
          <Tabs.Trigger value="orders">Orders</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="overview">Positions and exposure.</Tabs.Content>
        <Tabs.Content value="activity">Recent fills.</Tabs.Content>
        <Tabs.Content value="orders">Working orders.</Tabs.Content>
      </Tabs.Root>
    </div>
  )
}
```

### 状态对照

选中、未选中、禁用与无默认选中值的行为。

已发布源码：[`docs/examples/tabs/states.tsx`](../examples/tabs/states.tsx)。

```tsx
import { Tabs } from '@xunserver/xui'

export default function TabsStates() {
  return (
    <div data-testid="example-tabs-states" style={{ display: 'grid', gap: 20 }}>
      <Tabs.Root defaultValue="overview">
        <Tabs.List aria-label="Tab states">
          <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
          <Tabs.Trigger value="activity">Activity</Tabs.Trigger>
          <Tabs.Trigger value="disabled" disabled>
            Disabled
          </Tabs.Trigger>
          <Tabs.Trigger value="settings">Settings</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="overview">Overview panel.</Tabs.Content>
        <Tabs.Content value="activity">Activity panel.</Tabs.Content>
        <Tabs.Content value="disabled">Disabled panel.</Tabs.Content>
        <Tabs.Content value="settings">Settings panel.</Tabs.Content>
      </Tabs.Root>

      <Tabs.Root>
        <Tabs.List aria-label="Tabs without a default value">
          <Tabs.Trigger value="one">One</Tabs.Trigger>
          <Tabs.Trigger value="two">Two</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="one">First panel.</Tabs.Content>
        <Tabs.Content value="two">Second panel.</Tabs.Content>
      </Tabs.Root>
    </div>
  )
}
```

### 受控切换

由外部状态驱动当前标签，并在重复点击当前项时保持稳定。

已发布源码：[`docs/examples/tabs/controlled.tsx`](../examples/tabs/controlled.tsx)。

```tsx
import { useState } from 'react'
import { Button, Tabs } from '@xunserver/xui'

export default function TabsControlled() {
  const [value, setValue] = useState('overview')
  return (
    <div data-testid="example-tabs-controlled" style={{ display: 'grid', gap: 12 }}>
      <Tabs.Root value={value} onValueChange={setValue}>
        <Tabs.List aria-label="Controlled tabs">
          <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
          <Tabs.Trigger value="orders">Orders</Tabs.Trigger>
          <Tabs.Trigger value="settings">Settings</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="overview">Overview panel.</Tabs.Content>
        <Tabs.Content value="orders">Orders panel.</Tabs.Content>
        <Tabs.Content value="settings">Settings panel.</Tabs.Content>
      </Tabs.Root>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Button size="sm" variant="outline" onClick={() => setValue('orders')}>
          Select orders
        </Button>
        <Button size="sm" variant="outline" onClick={() => setValue('overview')}>
          Select overview
        </Button>
      </div>
      <p data-testid="example-tabs-controlled-value">Selected: {value}</p>
    </div>
  )
}
```

### 纵向标签

在 200px 详情列中使用纵向标签，选中标记随方向适配。

已发布源码：[`docs/examples/tabs/vertical.tsx`](../examples/tabs/vertical.tsx)。

```tsx
import { Tabs } from '@xunserver/xui'

export default function TabsVertical() {
  return (
    <div data-testid="example-tabs-vertical" style={{ maxWidth: 360 }}>
      <Tabs.Root defaultValue="summary" orientation="vertical">
        <Tabs.List aria-label="Detail sections" style={{ width: 200 }}>
          <Tabs.Trigger value="summary">Summary</Tabs.Trigger>
          <Tabs.Trigger value="execution">Execution</Tabs.Trigger>
          <Tabs.Trigger value="permissions">Permissions</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="summary">Strategy summary and exposure.</Tabs.Content>
        <Tabs.Content value="execution">Execution parameters.</Tabs.Content>
        <Tabs.Content value="permissions">Access and permissions.</Tabs.Content>
      </Tabs.Root>
    </div>
  )
}
```

### 多标签与窄容器

10 个标签和长英文标签在窄容器内滚动，不挤压正文。

已发布源码：[`docs/examples/tabs/many.tsx`](../examples/tabs/many.tsx)。

```tsx
import { Tabs } from '@xunserver/xui'

const labels = [
  'Overview',
  'Orders',
  'Settings',
  'Advanced execution parameters and risk controls',
  'Audit log',
  'Allocations',
  'Fills',
  'Positions',
  'Reconciliation',
  'Reports',
]

export default function TabsMany() {
  return (
    <div data-testid="example-tabs-many" style={{ maxWidth: 360, minWidth: 0 }}>
      <Tabs.Root defaultValue="overview">
        <Tabs.List aria-label="Many tabs">
          {labels.map((label, index) => (
            <Tabs.Trigger key={label} value={index === 0 ? 'overview' : `tab-${index}`}>
              {label}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
        {labels.map((label, index) => (
          <Tabs.Content key={label} value={index === 0 ? 'overview' : `tab-${index}`}>
            {label} panel.
          </Tabs.Content>
        ))}
      </Tabs.Root>
    </div>
  )
}
```

## 相关组件
相关组件列在组件页面上。

- [手风琴](./accordion.md) — 可单项或多项展开的折叠列表，用于收纳同级内容。
- [面包屑](./breadcrumb.md) — 以当前页面结尾的语义化链接路径。
- [折叠面板](./collapsible.md) — 带有明确触发器和内容的单项折叠区域。
- [分页](./pagination.md) — 带省略号、上一页和下一页控件的分页导航。
