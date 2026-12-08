---
name: "ToggleGroup"
nameZh: "切换按钮组"
slug: "toggle-group"
category: "actions"
package: "@xui/react"
importPath: "@xui/react/toggle-group"
stability: "stable"
since: "1.0.0-rc.0"
summary: "把切换按钮组合成单选或多选。"
parts:
  - name: "ToggleGroup.Root (single)"
    props: "ToggleGroupSingleProps"
    element: "div"
  - name: "ToggleGroup.Root (multiple)"
    props: "ToggleGroupMultipleProps"
    element: "div"
  - name: "ToggleGroup.Item"
    props: "ToggleGroupItemProps"
    element: "button"
examples:
  - id: "basic"
  - id: "multiple"
propDefaults: {}
a11y:
  keyboard:
    - "Arrow keys move between items; Enter and Space toggle."
  notes:
    - "Single mode allows one pressed item; multiple mode allows any number."
theming:
  classes:
    - ".xui-toggle-group"
    - ".xui-toggle-group-item"
  dataAttributes:
    - "data-orientation"
    - "data-size"
    - "data-variant"
  cssVariables:
    - "--toggle-bg"
    - "--toggle-border"
    - "--toggle-fg"
related:
  - "button"
  - "icon-button"
  - "button-group"
  - "toggle"
---

## Overview

ToggleGroup coordinates pressed items. Single mode keeps one value; multiple mode keeps an array of values.

## Usage

```tsx
import { ToggleGroup } from '@xui/react'

<ToggleGroup.Root type="single" defaultValue="left">
  <ToggleGroup.Item value="left">Left</ToggleGroup.Item>
</ToggleGroup.Root>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/toggle-group`. Only components that own browser state need a client boundary.

## Props

### `ToggleGroup.Root (single)`

属性类型：`ToggleGroupSingleProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `type` | 原生输入类型。 | `'single'` | — |
| `value` | 当前值。 | `string` | — |
| `defaultValue` | 非受控用法下的初始值。 | `string` | — |
| `onValueChange` | 选中值变化时返回下一个值。 | `((value: string) => void)` | — |

同时接受原生 `<div>` 属性：`id`、`className`、`style`、`role`、`onClick`、`children`。

### `ToggleGroup.Root (multiple)`

属性类型：`ToggleGroupMultipleProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `type` | 原生输入类型。 | `'multiple'` | — |
| `value` | 当前值。 | `string[]` | — |
| `defaultValue` | 非受控用法下的初始值。 | `string[]` | — |
| `onValueChange` | 选中值变化时返回下一个值。 | `((value: string[]) => void)` | — |

同时接受原生 `<div>` 属性：`id`、`className`、`style`、`role`、`onClick`、`children`。

### `ToggleGroup.Item`

属性类型：`ToggleGroupItemProps`。渲染为 `<button>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `value` | 当前值。 | `string` | — |
| `variant` | 视觉变体。 | `'primary' \| 'secondary' \| 'outline' \| 'ghost' \| 'danger'` | — |
| `size` | 控件尺寸。 | `'xs' \| 'sm' \| 'md' \| 'lg'` | — |

同时接受原生 `<button>` 属性：`type`、`name`、`value`、`disabled`、`form`、`onClick`、`onFocus`、`onBlur`、`className`、`children`。

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**键盘**

- **Arrow keys move between items; Enter and Space toggle.**：待补充。

**语义说明**

- 待补充。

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

### basic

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

### multiple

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
