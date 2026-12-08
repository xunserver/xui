---
name: ToggleGroup
nameZh: 切换按钮组
slug: toggle-group
category: actions
package: "@xui/react"
importPath: "@xui/react/toggle-group"
stability: stable
since: 1.0.0-rc.0
summary: 把切换按钮组合成单选或多选。
parts:
  - name: ToggleGroup.Root (single)
    props: ToggleGroupSingleProps
    element: div
  - name: ToggleGroup.Root (multiple)
    props: ToggleGroupMultipleProps
    element: div
  - name: ToggleGroup.Item
    props: ToggleGroupItemProps
    element: button
examples:
  - id: basic
    title: 基础用法
    description: 单选切换按钮组，一次只有一个按钮处于按下状态。
  - id: multiple
    title: 多选
    description: 多选模式，允许同时按下多个按钮。
propDefaults: {}
a11y:
  keyboard:
    - keys: 方向键
      descriptionZh: 在组内移动焦点。
    - keys: Enter / Space
      descriptionZh: 切换当前项的按下状态。
  notes:
    - 每个切换项使用 aria-pressed；组应有可访问名称。
theming:
  classes:
    - .xui-toggle-group
    - .xui-toggle-group-item
  dataAttributes:
    - data-orientation
    - data-size
    - data-variant
  cssVariables:
    - --toggle-bg
    - --toggle-border
    - --toggle-fg
related:
  - button
  - icon-button
  - button-group
  - toggle
contentLocale: zh-CN
whenToUse:
  - 需要把一组切换按钮组织成单选或多选时使用。
  - 需要方向键在组内移动、并保持按下状态时使用。
  - 需要与 Tabs 区分：ToggleGroup 表达状态，不切换面板。
notes:
  - 单选模式只允许一个按下项；多选模式允许任意数量。
  - ToggleGroup 不管理面板内容；需要切换视图时用 Tabs。
  - 每个切换项都需要可访问名称，只有图标时尤其重要。
  - 不要把 ToggleGroup 当作工具栏；需要漫游焦点的操作组用 Toolbar。
keywords:
  - 切换按钮组
  - 多选
  - 单选
  - toggle group
  - segmented
  - pressed
propsZh:
  value: 受控的按下项；单选时是一个值，多选时是值数组。
  defaultValue: 非受控用法下的初始按下项。
  onValueChange: 按下项变化时返回下一个值。
---

## Overview

ToggleGroup 把切换按钮组织成单选或多选，支持方向键移动和按下状态。它不管理面板内容。

## Usage

需要一组可保持按下状态的操作时使用；需要切换视图时用 Tabs。

```tsx
import { ToggleGroup } from '@xui/react'

<ToggleGroup.Root type="single" defaultValue="left">
  <ToggleGroup.Item value="left">Left</ToggleGroup.Item>
</ToggleGroup.Root>
```

Server-safe: 可以从 `@xui/react` 导入命名空间，或从 `@xui/react/toggle-group` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## Props

### `ToggleGroup.Root (single)`

属性类型：`ToggleGroupSingleProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `type` | 原生输入类型。 | `'single'` | — |
| `value` | 受控的按下项；单选时是一个值，多选时是值数组。 | `string` | — |
| `defaultValue` | 非受控用法下的初始按下项。 | `string` | — |
| `onValueChange` | 按下项变化时返回下一个值。 | `((value: string) => void)` | — |

同时接受原生 `<div>` 属性：`id`、`className`、`style`、`role`、`onClick`、`children`。

### `ToggleGroup.Root (multiple)`

属性类型：`ToggleGroupMultipleProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `type` | 原生输入类型。 | `'multiple'` | — |
| `value` | 受控的按下项；单选时是一个值，多选时是值数组。 | `string[]` | — |
| `defaultValue` | 非受控用法下的初始按下项。 | `string[]` | — |
| `onValueChange` | 按下项变化时返回下一个值。 | `((value: string[]) => void)` | — |

同时接受原生 `<div>` 属性：`id`、`className`、`style`、`role`、`onClick`、`children`。

### `ToggleGroup.Item`

属性类型：`ToggleGroupItemProps`。渲染为 `<button>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `value` | 受控的按下项；单选时是一个值，多选时是值数组。 | `string` | — |
| `variant` | 视觉变体。 | `'primary' \| 'secondary' \| 'outline' \| 'ghost' \| 'danger'` | — |
| `size` | 控件尺寸。 | `'xs' \| 'sm' \| 'md' \| 'lg'` | — |

同时接受原生 `<button>` 属性：`type`、`name`、`value`、`disabled`、`form`、`onClick`、`onFocus`、`onBlur`、`className`、`children`。

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**键盘**

- **方向键**：在组内移动焦点。
- **Enter / Space**：切换当前项的按下状态。

**语义说明**

- 每个切换项使用 aria-pressed；组应有可访问名称。

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**类名**

- `.xui-toggle-group`
- `.xui-toggle-group-item`

**数据属性**

- `data-orientation`
- `data-size`
- `data-variant`

**CSS 变量**

- `--toggle-bg`
- `--toggle-border`
- `--toggle-fg`

## Examples

### 基础用法

单选切换按钮组，一次只有一个按钮处于按下状态。

已发布源码：[`docs/examples/toggle-group/basic.tsx`](../examples/toggle-group/basic.tsx)。

```tsx
import { ToggleGroup } from '@xui/react'

export default function ToggleGroupBasic() {
  return (
    <div data-testid="example-toggle-group-basic">
      <ToggleGroup.Root type="single" defaultValue="left" aria-label="Alignment">
        <ToggleGroup.Item value="left">Left</ToggleGroup.Item>
        <ToggleGroup.Item value="center">Center</ToggleGroup.Item>
        <ToggleGroup.Item value="right">Right</ToggleGroup.Item>
      </ToggleGroup.Root>
    </div>
  )
}
```

### 多选

多选模式，允许同时按下多个按钮。

已发布源码：[`docs/examples/toggle-group/multiple.tsx`](../examples/toggle-group/multiple.tsx)。

```tsx
import { ToggleGroup } from '@xui/react'

export default function ToggleGroupMultiple() {
  return (
    <div data-testid="example-toggle-group-multiple">
      <ToggleGroup.Root type="multiple" defaultValue={['bold', 'italic']} aria-label="Text style">
        <ToggleGroup.Item value="bold">Bold</ToggleGroup.Item>
        <ToggleGroup.Item value="italic">Italic</ToggleGroup.Item>
        <ToggleGroup.Item value="underline">Underline</ToggleGroup.Item>
      </ToggleGroup.Root>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [按钮](./button.md) — 主要操作控件，提供五种变体和四种尺寸。
- [按钮组](./button-group.md) — 把相关按钮组合成水平或垂直的一组控件。
- [图标按钮](./icon-button.md) — 方形操作控件，必须提供可访问名称。
- [切换按钮](./toggle.md) — 带按下状态的双态操作按钮。
