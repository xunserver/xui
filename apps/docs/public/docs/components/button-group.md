---
name: ButtonGroup
nameZh: 按钮组
slug: button-group
category: actions
package: "@xui/react"
importPath: "@xui/react/button-group"
stability: stable
since: 1.0.0-rc.0
summary: 把相关按钮组合成水平或垂直的一组控件。
parts:
  - name: ButtonGroup
    props: ButtonGroupProps
    element: div
examples:
  - id: basic
    title: 基础用法
    description: 把相关按钮贴合排列成一组，共享边框和间距。
propDefaults:
  orientation: horizontal
a11y:
  keyboard:
    - keys: Tab
      descriptionZh: 按正常顺序在组内按钮之间移动。
  notes:
    - 按钮组应通过可见标题或 aria-label 说明这组操作的用途。
theming:
  classes:
    - .xui-button-group
  dataAttributes:
    - data-orientation
  cssVariables: []
related:
  - button
  - icon-button
  - toggle
  - toggle-group
contentLocale: zh-CN
whenToUse:
  - 需要把几个紧密相关的操作排成一组、共享间距和边框时使用。
  - 需要水平或垂直排列一组按钮时使用 orientation。
  - 需要让用户感知“这些操作属于同一组”时使用。
notes:
  - ButtonGroup 只负责布局，不改变按钮语义，也不管理选中状态。
  - 不要在同一组里混入不相关或危险层级不一致的按钮。
  - 需要保持按下状态时用 ToggleGroup；需要菜单时用 DropdownMenu。
  - 组内仍应有清晰的主次层级，不要因为贴合排列就全部使用 primary。
keywords:
  - 按钮组
  - 分组
  - 工具栏
  - button group
  - segmented
  - actions
propsZh:
  orientation: 按钮组的排列方向：水平或垂直。
---

## Overview

ButtonGroup 把相关按钮贴合排列成水平或垂直的一组，共享边框和间距。它只负责布局，不改变按钮语义，也不管理选中状态。

## Usage

把同一组紧密相关的操作放在一起；需要按下状态时用 ToggleGroup，需要菜单时用 DropdownMenu。

```tsx
import { Button, ButtonGroup } from '@xui/react'

<ButtonGroup>
  <Button>Day</Button>
  <Button>Week</Button>
</ButtonGroup>
```

Server-safe: 可以从 `@xui/react` 导入命名空间，或从 `@xui/react/button-group` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## Props

### `ButtonGroup`

属性类型：`ButtonGroupProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `orientation` | 按钮组的排列方向：水平或垂直。 | `'horizontal' \| 'vertical'` | `horizontal` |

同时接受原生 `<div>` 属性：`id`、`className`、`style`、`role`、`onClick`、`children`。

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**键盘**

- **Tab**：按正常顺序在组内按钮之间移动。

**语义说明**

- 按钮组应通过可见标题或 aria-label 说明这组操作的用途。

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**类名**

- `.xui-button-group`

**数据属性**

- `data-orientation`

**CSS 变量**

_None._

## Examples

### 基础用法

把相关按钮贴合排列成一组，共享边框和间距。

已发布源码：[`docs/examples/button-group/basic.tsx`](../examples/button-group/basic.tsx)。

```tsx
import { Button, ButtonGroup } from '@xui/react'

export default function ButtonGroupBasic() {
  return (
    <div data-testid="example-button-group-basic">
      <ButtonGroup aria-label="Range">
        <Button>Day</Button>
        <Button>Week</Button>
        <Button>Month</Button>
      </ButtonGroup>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [按钮](./button.md) — 主要操作控件，提供五种变体和四种尺寸。
- [图标按钮](./icon-button.md) — 方形操作控件，必须提供可访问名称。
- [切换按钮](./toggle.md) — 带按下状态的双态操作按钮。
- [切换按钮组](./toggle-group.md) — 把切换按钮组合成单选或多选。
