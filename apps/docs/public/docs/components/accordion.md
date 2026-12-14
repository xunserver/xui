---
name: Accordion
nameZh: 手风琴
slug: accordion
category: navigation
package: "@xunserver/xui"
importPath: "@xunserver/xui/accordion"
stability: stable
since: 1.0.0-rc.0
summary: 可单项或多项展开的折叠列表，用于收纳同级内容。
parts:
  - name: Accordion.Root (single)
    props: AccordionSingleRootProps
    element: div
  - name: Accordion.Root (multiple)
    props: AccordionMultipleRootProps
    element: div
  - name: Accordion.Item
    props: AccordionItemProps
    element: div
  - name: Accordion.Header
    props: AccordionHeaderProps
    element: h3
  - name: Accordion.Trigger
    props: AccordionTriggerProps
    element: button
  - name: Accordion.Indicator
    props: AccordionIndicatorProps
    element: span
  - name: Accordion.Content
    props: AccordionContentProps
    element: div
examples:
  - id: basic
    title: 基础用法
    description: 单开手风琴：三个同级设置区，使用薄分隔线而非独立卡片。
  - id: multiple
    title: 多项展开
    description: 多开模式：允许同时展开多个面板，便于对照阅读。
  - id: states
    title: 状态对照
    description: 打开、关闭、禁用与 allowCollapse 收起行为。
  - id: settings
    title: 设置内容
    description: 面板内组合 Field、Input、Textarea 与 Switch，标题与指示器保持稳定。
  - id: dense
    title: 窄容器与长内容
    description: 10 个分组、长标题和长正文在 320px 的 Panel 内独立滚动。
propDefaults: {}
a11y:
  keyboard:
    - keys: Enter / Space
      descriptionZh: 展开或收起当前面板。
    - keys: Arrow keys
      descriptionZh: 在面板标题之间移动焦点。
  notes:
    - 标题按钮通过 aria-expanded 暴露展开状态；面板与标题保持关联。
theming:
  classes:
    - .x-accordion
    - .x-accordion-content
    - .x-accordion-header
    - .x-accordion-indicator
    - .x-accordion-item
    - .x-accordion-trigger
  dataAttributes:
    - data-state
    - data-disabled
  cssVariables:
    - --accordion-bg
    - --accordion-trigger-hover-bg
related:
  - tabs
  - collapsible
  - breadcrumb
  - pagination
contentLocale: zh-CN
whenToUse:
  - 需要把多组同级内容收进一个区域、让用户按需展开时使用。
  - 标题足以说明内容、用户不需要同时看到全部细节时使用。
  - 需要在单开（一次只展开一个）和多开之间切换时使用 selectionMode。
notes:
  - 单开模式默认允许再次点击已展开项收起全部面板；不希望收起时设置 allowCollapse。
  - 手风琴适合内容分组，不适合页面级导航；导航请用 Tabs 或侧边导航。
  - Accordion 没有 keepMounted API；关闭会卸载内容。需要保留输入状态时，由应用提升并控制字段状态。
  - 与 Collapsible 的区别：Collapsible 是单个折叠区域，Accordion 管理一组互斥或独立的面板。
keywords:
  - 手风琴
  - 折叠
  - 展开
propsZh:
  selectionMode: 单开或多开模式；单开时一次只展开一个面板。
  allowCollapse: 单开模式下是否允许再次点击已展开项，使所有面板收起。
  defaultValue: 非受控用法下初始展开的面板值。
  value: 受控展开的面板值；单开时是一个值，多开时是值数组。
  onValueChange: 展开项变化时返回下一个值。
---

## 概述
Accordion 把一组同级内容收进可展开的面板。单开模式一次只展开一个面板，多开模式允许同时展开多个；`selectionMode` 决定模式，单开模式下 `allowCollapse` 决定是否允许全部收起。

分组本身是一组共享表面的行：标题行使用 `--x-nav-row-height`、13px medium 文字，行之间用 1px 装饰分隔线，不再把整组画成带边框和圆角的卡片。指示器随展开旋转，但 `aria-expanded` 才是语义来源。

## 用法
需要把设置项、说明或分组内容收纳起来时，用标题承载摘要，让用户按需展开。

```tsx
import { Accordion } from '@xunserver/xui'

<Accordion.Root selectionMode="single" defaultValue="shipping">
  <Accordion.Item value="shipping">
    <Accordion.Header><Accordion.Trigger>Shipping</Accordion.Trigger></Accordion.Header>
    <Accordion.Content>Ships today.</Accordion.Content>
  </Accordion.Item>
</Accordion.Root>
```

内容较重时可以把 Accordion 放进 Panel.Body，由 Panel 提供唯一的滚动区域。

服务端安全（Server-safe）： 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/accordion` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## 属性
### `Accordion.Root (single)`

属性类型：`AccordionSingleRootProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `selectionMode` | 单开或多开模式；单开时一次只展开一个面板。 | `'single'` | — |
| `allowCollapse` | 单开模式下是否允许再次点击已展开项，使所有面板收起。 | `boolean` | — |
| `value` | 受控展开的面板值；单开时是一个值，多开时是值数组。 | `string` | — |
| `defaultValue` | 非受控用法下初始展开的面板值。 | `string` | — |
| `onValueChange` | 展开项变化时返回下一个值。 | `((value: string) => void)` | — |
| `disabled` | 禁用控件并阻止交互。 | `boolean` | — |
| `orientation` | 组件的布局方向。 | `'horizontal' \| 'vertical'` | — |
| `className` | 追加到元素上的类名。 | `string` | — |
| `children` | 组件内部渲染的子内容。 | `ReactNode` | — |

### `Accordion.Root (multiple)`

属性类型：`AccordionMultipleRootProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `selectionMode` | 单开或多开模式；单开时一次只展开一个面板。 | `'multiple'` | — |
| `value` | 受控展开的面板值；单开时是一个值，多开时是值数组。 | `string[]` | — |
| `defaultValue` | 非受控用法下初始展开的面板值。 | `string[]` | — |
| `onValueChange` | 展开项变化时返回下一个值。 | `((value: string[]) => void)` | — |
| `disabled` | 禁用控件并阻止交互。 | `boolean` | — |
| `orientation` | 组件的布局方向。 | `'horizontal' \| 'vertical'` | — |
| `className` | 追加到元素上的类名。 | `string` | — |
| `children` | 组件内部渲染的子内容。 | `ReactNode` | — |

### `Accordion.Item`

属性类型：`AccordionItemProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `value` | 受控展开的面板值；单开时是一个值，多开时是值数组。 | `string` | — |
| `disabled` | 禁用控件并阻止交互。 | `boolean` | — |

同时接受原生 `<div>` 属性：`id`、`className`、`style`、`role`、`onClick`、`children`。

### `Accordion.Header`

属性类型：`AccordionHeaderProps`。渲染为 `<h3>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<h3>` 属性

| 参数 | 说明 |
| --- | --- |
| `id` | 元素 id。 |
| `className` | 追加的类名。 |
| `children` | 元素子内容。 |

### `Accordion.Trigger`

属性类型：`AccordionTriggerProps`。渲染为 `<button>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `render` | 用于替代默认元素渲染组件的元素。 | `ReactElement<Record<string, unknown>>` | — |

同时接受原生 `<button>` 属性：`type`、`name`、`value`、`disabled`、`form`、`onClick`、`onFocus`、`onBlur`、`className`、`children`。

### `Accordion.Indicator`

属性类型：`AccordionIndicatorProps`。渲染为 `<span>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<span>` 属性

| 参数 | 说明 |
| --- | --- |
| `id` | 元素 id。 |
| `className` | 追加的类名。 |
| `style` | 内联样式。 |
| `children` | 元素子内容。 |

### `Accordion.Content`

属性类型：`AccordionContentProps`。渲染为 `<div>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<div>` 属性

| 参数 | 说明 |
| --- | --- |
| `id` | 元素 id。 |
| `className` | 追加的类名。 |
| `style` | 内联样式。 |
| `role` | ARIA 角色。 |
| `onClick` | 点击事件处理器。 |
| `children` | 元素子内容。 |

## 无障碍
键盘与辅助技术说明由本片段 frontmatter 生成，并渲染在组件页面上。

**键盘**

- **Enter / Space**：展开或收起当前面板。
- **Arrow keys**：在面板标题之间移动焦点。

**语义说明**

- 标题按钮通过 aria-expanded 暴露展开状态；面板与标题保持关联。

## 主题定制
类名、数据属性和 CSS 变量由 frontmatter 生成，并对照构建后的样式表校验。

**类名**

- `.x-accordion`
- `.x-accordion-content`
- `.x-accordion-header`
- `.x-accordion-indicator`
- `.x-accordion-item`
- `.x-accordion-trigger`

**数据属性**

- `data-disabled`
- `data-state`

**CSS 变量**

- `--accordion-bg`
- `--accordion-trigger-hover-bg`

## 示例
### 基础用法

单开手风琴：三个同级设置区，使用薄分隔线而非独立卡片。

已发布源码：[`docs/examples/accordion/basic.tsx`](../examples/accordion/basic.tsx)。

```tsx
import { Accordion } from '@xunserver/xui'

export default function AccordionBasic() {
  return (
    <div data-testid="example-accordion-basic" style={{ width: '100%', maxWidth: 520 }}>
      <Accordion.Root selectionMode="single" defaultValue="general">
        <Accordion.Item value="general">
          <Accordion.Header>
            <Accordion.Trigger>
              <span>General</span>
              <Accordion.Indicator />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>Strategy name, owner, and description.</Accordion.Content>
        </Accordion.Item>
        <Accordion.Item value="execution">
          <Accordion.Header>
            <Accordion.Trigger>
              <span>Execution</span>
              <Accordion.Indicator />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>Order type, venue, and size.</Accordion.Content>
        </Accordion.Item>
        <Accordion.Item value="risk">
          <Accordion.Header>
            <Accordion.Trigger>
              <span>Risk limits</span>
              <Accordion.Indicator />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>Daily loss and exposure limits.</Accordion.Content>
        </Accordion.Item>
      </Accordion.Root>
    </div>
  )
}
```

### 多项展开

多开模式：允许同时展开多个面板，便于对照阅读。

已发布源码：[`docs/examples/accordion/multiple.tsx`](../examples/accordion/multiple.tsx)。

```tsx
import { Accordion } from '@xunserver/xui'

export default function AccordionMultiple() {
  return (
    <div data-testid="example-accordion-multiple" style={{ width: '100%', maxWidth: 520 }}>
      <Accordion.Root selectionMode="multiple" defaultValue={['shipping', 'returns']}>
        <Accordion.Item value="shipping">
          <Accordion.Header>
            <Accordion.Trigger>
              Shipping
              <Accordion.Indicator>+</Accordion.Indicator>
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>Ships today.</Accordion.Content>
        </Accordion.Item>
        <Accordion.Item value="returns">
          <Accordion.Header>
            <Accordion.Trigger>Returns</Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>Thirty-day returns.</Accordion.Content>
        </Accordion.Item>
        <Accordion.Item value="fees">
          <Accordion.Header>
            <Accordion.Trigger>Fees</Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>No account fees.</Accordion.Content>
        </Accordion.Item>
      </Accordion.Root>
    </div>
  )
}
```

### 状态对照

打开、关闭、禁用与 allowCollapse 收起行为。

已发布源码：[`docs/examples/accordion/states.tsx`](../examples/accordion/states.tsx)。

```tsx
import { Accordion } from '@xunserver/xui'

export default function AccordionStates() {
  return (
    <div data-testid="example-accordion-states" style={{ width: '100%', maxWidth: 520 }}>
      <Accordion.Root selectionMode="single" defaultValue="open" allowCollapse>
        <Accordion.Item value="open">
          <Accordion.Header>
            <Accordion.Trigger>
              <span>Open section</span>
              <Accordion.Indicator />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>
            This section starts open. The indicator rotates but the title stays on the same axis.
          </Accordion.Content>
        </Accordion.Item>
        <Accordion.Item value="closed">
          <Accordion.Header>
            <Accordion.Trigger>
              <span>Closed section</span>
              <Accordion.Indicator />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>Closed content.</Accordion.Content>
        </Accordion.Item>
        <Accordion.Item value="disabled" disabled>
          <Accordion.Header>
            <Accordion.Trigger>
              <span>Disabled section</span>
              <Accordion.Indicator />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>Disabled content.</Accordion.Content>
        </Accordion.Item>
      </Accordion.Root>
    </div>
  )
}
```

### 设置内容

面板内组合 Field、Input、Textarea 与 Switch，标题与指示器保持稳定。

已发布源码：[`docs/examples/accordion/settings.tsx`](../examples/accordion/settings.tsx)。

```tsx
import { useState } from 'react'
import { Accordion, Field, Input, Switch, Textarea } from '@xunserver/xui'

export default function AccordionSettings() {
  // Accordion has no keepMounted API at the ce807e4 baseline; the application
  // owns the field state so closing and reopening a section preserves it.
  const [displayName, setDisplayName] = useState('Mean reversion')
  const [description, setDescription] = useState('Daily reversion strategy.')
  return (
    <div data-testid="example-accordion-settings" style={{ width: '100%', maxWidth: 520 }}>
      <Accordion.Root selectionMode="single" defaultValue="general" allowCollapse>
        <Accordion.Item value="general">
          <Accordion.Header>
            <Accordion.Trigger>
              <span>General settings</span>
              <Accordion.Indicator />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>
            <div style={{ display: 'grid', gap: 12 }}>
              <Field.Root>
                <Field.Label>Display name</Field.Label>
                <Input
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
              />
                <Field.Description>Shown in the strategy list.</Field.Description>
              </Field.Root>
              <Field.Root>
                <Field.Label>Description</Field.Label>
                <Textarea
                rows={3}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />
              </Field.Root>
            </div>
          </Accordion.Content>
        </Accordion.Item>
        <Accordion.Item value="execution">
          <Accordion.Header>
            <Accordion.Trigger>
              <span>Execution parameters</span>
              <Accordion.Indicator />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>
            <div style={{ display: 'grid', gap: 12 }}>
              <Field.Root>
                <Field.Label>Quantity</Field.Label>
                <Input defaultValue="120" inputMode="decimal" />
              </Field.Root>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Switch defaultChecked />
                <span>Auto refresh</span>
              </label>
            </div>
          </Accordion.Content>
        </Accordion.Item>
        <Accordion.Item value="risk">
          <Accordion.Header>
            <Accordion.Trigger>
              <span>Risk limits</span>
              <Accordion.Indicator />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>
            <Field.Root>
              <Field.Label>Daily loss limit</Field.Label>
              <Input defaultValue="2,500.00" inputMode="decimal" />
              <Field.Description>Orders pause when the limit is reached.</Field.Description>
            </Field.Root>
          </Accordion.Content>
        </Accordion.Item>
      </Accordion.Root>
    </div>
  )
}
```

### 窄容器与长内容

10 个分组、长标题和长正文在 320px 的 Panel 内独立滚动。

已发布源码：[`docs/examples/accordion/dense.tsx`](../examples/accordion/dense.tsx)。

```tsx
import { Accordion, Panel } from '@xunserver/xui'

const groups = Array.from({ length: 10 }, (_, index) => ({
  value: `group-${index + 1}`,
  title: `Group ${index + 1}: advanced execution parameters and risk controls`,
  body: `Long section content for group ${index + 1}. `.repeat(12),
}))

export default function AccordionDense() {
  return (
    <div data-testid="example-accordion-dense" style={{ maxWidth: 320, height: 260 }}>
      <Panel.Root style={{ height: '100%' }}>
        <Panel.Header>Dense sections</Panel.Header>
        <Panel.Body>
          <Accordion.Root selectionMode="single" defaultValue="group-1" allowCollapse>
            {groups.map((group) => (
              <Accordion.Item key={group.value} value={group.value}>
                <Accordion.Header>
                  <Accordion.Trigger>
                    <span>{group.title}</span>
                    <Accordion.Indicator />
                  </Accordion.Trigger>
                </Accordion.Header>
                <Accordion.Content>{group.body}</Accordion.Content>
              </Accordion.Item>
            ))}
          </Accordion.Root>
        </Panel.Body>
      </Panel.Root>
    </div>
  )
}
```

## 相关组件
相关组件列在组件页面上。

- [面包屑](./breadcrumb.md) — 以当前页面结尾的语义化链接路径。
- [折叠面板](./collapsible.md) — 带有明确触发器和内容的单项折叠区域。
- [分页](./pagination.md) — 带省略号、上一页和下一页控件的分页导航。
- [标签页](./tabs.md) — 使用字符串标识和手动或自动激活的标签列表与面板。
