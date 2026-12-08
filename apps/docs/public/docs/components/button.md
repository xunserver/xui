---
name: Button
nameZh: 按钮
slug: button
category: actions
package: "@xui/react"
importPath: "@xui/react/button"
stability: stable
since: 1.0.0-rc.0
summary: 主要操作控件，提供五种变体和四种尺寸。
parts:
  - name: Button
    props: ButtonProps
    element: button
examples:
  - id: basic
    title: 基础用法
    description: 最简的主操作按钮，使用默认的 secondary 变体。
  - id: variants
    title: 五种变体
    description: 用不同变体表达操作层级；primary 只留给当前区域最重要的动作。
  - id: states
    title: 禁用与加载
    description: 展示禁用和加载状态；加载时保留宽度并阻止重复提交。
propDefaults:
  variant: secondary
  size: md
a11y:
  keyboard:
    - keys: Enter / Space
      descriptionZh: 触发按钮的默认操作。
  notes:
    - 加载状态会设置 aria-busy 并阻止激活。
    - 只有图标的按钮必须提供可访问名称。
theming:
  classes:
    - .xui-button
  dataAttributes:
    - data-disabled
    - data-loading
    - data-size
    - data-variant
  cssVariables:
    - --button-bg
    - --button-border
    - --button-fg
related:
  - icon-button
  - button-group
  - toggle
  - toggle-group
contentLocale: zh-CN
whenToUse:
  - 提交表单、确认操作或触发即时动作时使用；一个区域通常只放一个主要按钮。
  - 需要在 primary、secondary、outline、ghost、danger 之间表达操作层级时使用。
  - 需要 xs、sm、md、lg 四档尺寸匹配工具栏、表单或面板密度时使用。
  - 操作需要加载反馈时使用 loading，而不是禁用后另加说明文案。
notes:
  - 只有图标的按钮请用 IconButton，它强制提供可访问名称并保持方形点击区。
  - 多个相关操作需要贴合排列时用 ButtonGroup；需要保持按下状态时用 Toggle。
  - danger 只用于删除、清空等破坏性操作，不要用它表达普通强调。
  - 不要用 Button 模拟链接；需要导航时使用链接元素或通过 render 组合路由组件。
  - 同一视觉层级不要堆叠多个 primary，否则用户无法判断主操作。
keywords:
  - 按钮
  - 主按钮
  - 操作
  - submit
  - action
  - primary
  - danger
  - loading
propsZh:
  variant: 视觉层级。primary 表示当前区域的主操作，danger 只用于破坏性动作。
  size: 控件高度与内边距档位，用于匹配工具栏、表单或面板密度。
  loading: 显示加载状态并阻止重复激活；按钮宽度保持不变。
  render: 用指定元素替代默认的 button，例如组合路由链接。
---

## Overview

Button 是标准操作控件。它默认渲染原生 `button`，需要与路由链接等元素组合时通过 `render` 替换。

## Usage

最常见的用法是放置一个主操作按钮。默认变体是 secondary，需要强调时显式使用 primary。

```tsx
import { Button } from '@xui/react'

<Button variant="primary">Save changes</Button>
```

Server-safe: 可以从 `@xui/react` 导入命名空间，或从 `@xui/react/button` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## Props

### `Button`

属性类型：`ButtonProps`。渲染为 `<button>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `variant` | 视觉层级。primary 表示当前区域的主操作，danger 只用于破坏性动作。 | `'primary' \| 'secondary' \| 'outline' \| 'ghost' \| 'danger'` | `secondary` |
| `size` | 控件高度与内边距档位，用于匹配工具栏、表单或面板密度。 | `'xs' \| 'sm' \| 'md' \| 'lg'` | `md` |
| `loading` | 显示加载状态并阻止重复激活；按钮宽度保持不变。 | `boolean` | — |
| `data-loading` | 把元素标记为加载中，供样式和状态查询使用。 | `string` | — |
| `render` | 用指定元素替代默认的 button，例如组合路由链接。 | `ReactElement<Record<string, unknown>>` | — |

同时接受原生 `<button>` 属性：`type`、`name`、`value`、`disabled`、`form`、`onClick`、`onFocus`、`onBlur`、`className`、`children`。

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**键盘**

- **Enter / Space**：触发按钮的默认操作。

**语义说明**

- 加载状态会设置 aria-busy 并阻止激活。
- 只有图标的按钮必须提供可访问名称。

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**类名**

- `.xui-button`

**数据属性**

- `data-disabled`
- `data-loading`
- `data-size`
- `data-variant`

**CSS 变量**

- `--button-bg`
- `--button-border`
- `--button-fg`

## Examples

### 基础用法

最简的主操作按钮，使用默认的 secondary 变体。

已发布源码：[`docs/examples/button/basic.tsx`](../examples/button/basic.tsx)。

```tsx
import { Button } from '@xui/react'

export default function ButtonBasic() {
  return (
    <div data-testid="example-button-basic">
      {/* 主操作按钮 */}
      <Button>Save changes</Button>
    </div>
  )
}
```

### 五种变体

用不同变体表达操作层级；primary 只留给当前区域最重要的动作。

已发布源码：[`docs/examples/button/variants.tsx`](../examples/button/variants.tsx)。

```tsx
import { Button } from '@xui/react'

export default function ButtonVariants() {
  return (
    <div data-testid="example-button-variants" style={{ display: 'grid', gap: 12 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        <Button variant="primary">Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="danger">Danger</Button>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
        <Button size="xs">Extra small</Button>
        <Button size="sm">Small</Button>
        <Button size="md">Medium</Button>
        <Button size="lg">Large</Button>
      </div>
    </div>
  )
}
```

### 禁用与加载

展示禁用和加载状态；加载时保留宽度并阻止重复提交。

已发布源码：[`docs/examples/button/states.tsx`](../examples/button/states.tsx)。

```tsx
import { Button } from '@xui/react'

export default function ButtonStates() {
  return (
    <div data-testid="example-button-states" style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      <Button loading>Saving</Button>
      <Button disabled>Disabled</Button>
      <Button variant="outline" loading>
        Loading outline
      </Button>
      <Button variant="danger" disabled>
        Disabled danger
      </Button>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [按钮组](./button-group.md) — 把相关按钮组合成水平或垂直的一组控件。
- [图标按钮](./icon-button.md) — 方形操作控件，必须提供可访问名称。
- [切换按钮](./toggle.md) — 带按下状态的双态操作按钮。
- [切换按钮组](./toggle-group.md) — 把切换按钮组合成单选或多选。
