---
name: IconButton
nameZh: 图标按钮
slug: icon-button
category: actions
package: "@xui/react"
importPath: "@xui/react/icon-button"
stability: stable
since: 1.0.0-rc.0
summary: 方形操作控件，必须提供可访问名称。
parts:
  - name: IconButton
    props: IconButtonProps
    element: button
examples:
  - id: basic
    title: 基础用法
    description: 只放图标，并通过 label 提供可访问名称。
  - id: states
    title: 禁用与加载
    description: 展示禁用和加载状态，点击区尺寸保持不变。
propDefaults:
  variant: secondary
  size: md
a11y:
  keyboard:
    - keys: Enter / Space
      descriptionZh: 激活图标按钮。
  notes:
    - label 提供可访问名称，图标本身不应作为唯一信息来源。
theming:
  classes:
    - .xui-icon-button
  dataAttributes:
    - data-disabled
    - data-loading
    - data-size
    - data-variant
  cssVariables:
    - --icon-button-bg
    - --icon-button-border
    - --icon-button-fg
related:
  - button
  - button-group
  - toggle
  - toggle-group
contentLocale: zh-CN
whenToUse:
  - 空间紧张、动作含义可由通用图标清楚表达时使用，例如关闭、更多、上一页。
  - 工具栏或表格行内需要方形点击区时使用。
  - 需要与 Button 共享变体和尺寸体系、但只放图标时使用。
notes:
  - 必须通过 label 或 aria-label 提供可访问名称；没有名称的图标按钮对屏幕阅读器不可用。
  - 首次出现或含义不直观的图标应配合 Tooltip，而不是只靠图形猜测。
  - 需要文字与图标并排时用 Button；需要保持按下状态时用 Toggle 或 ToggleGroup。
  - 不要把 IconButton 当作纯装饰元素；它始终是可聚焦、可激活的控件。
keywords:
  - 图标按钮
  - 图标
  - 关闭
  - 更多
  - icon
  - square
  - toolbar
propsZh:
  label: 必需的可访问名称，供屏幕阅读器读出图标按钮的用途。
  variant: 视觉层级，与 Button 的变体含义一致。
  size: 方形点击区尺寸，与 Button 的尺寸档位一致。
  loading: 显示加载状态并阻止重复激活。
---

## Overview

IconButton 是只放一个图标的紧凑按钮。必需的 `label` 属性为它提供可访问名称；没有名称的图标按钮不可用。

## Usage

图标按钮必须提供 `label`。下面是最小用法：

```tsx
import { IconButton } from '@xui/react'

<IconButton label="Close panel">×</IconButton>
```

Server-safe: 可以从 `@xui/react` 导入命名空间，或从 `@xui/react/icon-button` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## Props

### `IconButton`

属性类型：`IconButtonProps`。渲染为 `<button>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `label` | 必需的可访问名称，供屏幕阅读器读出图标按钮的用途。 | `string` | — |
| `variant` | 视觉层级，与 Button 的变体含义一致。 | `'primary' \| 'secondary' \| 'outline' \| 'ghost' \| 'danger'` | `secondary` |
| `size` | 方形点击区尺寸，与 Button 的尺寸档位一致。 | `'xs' \| 'sm' \| 'md' \| 'lg'` | `md` |
| `loading` | 显示加载状态并阻止重复激活。 | `boolean` | — |
| `data-loading` | 把元素标记为加载中，供样式和状态查询使用。 | `string` | — |
| `render` | 用于替代默认元素渲染组件的元素。 | `ReactElement<Record<string, unknown>>` | — |

同时接受原生 `<button>` 属性：`type`、`name`、`value`、`disabled`、`form`、`onClick`、`onFocus`、`onBlur`、`className`、`children`。

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**键盘**

- **Enter / Space**：激活图标按钮。

**语义说明**

- label 提供可访问名称，图标本身不应作为唯一信息来源。

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**类名**

- `.xui-icon-button`

**数据属性**

- `data-disabled`
- `data-loading`
- `data-size`
- `data-variant`

**CSS 变量**

- `--icon-button-bg`
- `--icon-button-border`
- `--icon-button-fg`

## Examples

### 基础用法

只放图标，并通过 label 提供可访问名称。

已发布源码：[`docs/examples/icon-button/basic.tsx`](../examples/icon-button/basic.tsx)。

```tsx
import { IconButton } from '@xui/react'

export default function IconButtonBasic() {
  return (
    <div data-testid="example-icon-button-basic">
      <IconButton label="Close panel">×</IconButton>
    </div>
  )
}
```

### 禁用与加载

展示禁用和加载状态，点击区尺寸保持不变。

已发布源码：[`docs/examples/icon-button/states.tsx`](../examples/icon-button/states.tsx)。

```tsx
import { IconButton } from '@xui/react'

export default function IconButtonStates() {
  return (
    <div data-testid="example-icon-button-states" style={{ display: 'flex', gap: 8 }}>
      <IconButton label="Refresh" variant="outline">
        ↻
      </IconButton>
      <IconButton label="Saving" loading>
        ↻
      </IconButton>
      <IconButton label="Delete" variant="danger" disabled>
        ×
      </IconButton>
      <IconButton label="Close" size="sm">
        ×
      </IconButton>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [按钮](./button.md) — 主要操作控件，提供五种变体和四种尺寸。
- [按钮组](./button-group.md) — 把相关按钮组合成水平或垂直的一组控件。
- [切换按钮](./toggle.md) — 带按下状态的双态操作按钮。
- [切换按钮组](./toggle-group.md) — 把切换按钮组合成单选或多选。
