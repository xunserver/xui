---
name: Switch
nameZh: 开关
slug: switch
category: forms
package: "@xunserver/xui"
importPath: "@xunserver/xui/switch"
stability: stable
since: 1.0.0-rc.0
summary: 具有开关语义的持久化开关控件。
parts:
  - name: Switch
    props: SwitchProps
    element: button
examples:
  - id: basic
    title: 基础用法
    description: 用标签关联一个立即生效的开关。
  - id: states
    title: 状态
    description: 展示开启、关闭与禁用状态。
propDefaults: {}
a11y:
  keyboard:
    - keys: Space
      descriptionZh: 切换开关状态。
  notes:
    - 使用 role=switch 和 aria-checked；标签应说明开启后的效果。
theming:
  classes:
    - .x-switch
    - .x-switch-thumb
  dataAttributes:
    - data-disabled
    - data-invalid
  cssVariables:
    - --switch-bg
    - --switch-thumb
related:
  - field
  - input
  - input-group
  - textarea
contentLocale: zh-CN
whenToUse:
  - 需要立即生效的持久开关（如启用通知）时使用。
  - 需要 switch 语义而不是“选择”语义时使用。
  - 需要受控或非受控的布尔状态时使用。
notes:
  - Switch 使用 role=switch，没有不确定状态；部分选中用 Checkbox 的 mixed。
  - 需要用户点击“保存”后才生效的选项用 Checkbox。
  - 标签必须与开关关联，并说明开启后的效果。
  - 切换应立即反馈；异步失败时要回滚并提示。
  - RTL 方向下选中滑块向左移动，LTR/RTL 的两种状态都保持在轨道内。
keywords:
  - 开关
  - 切换
  - 启用
propsZh:
  checked: 受控的开启状态。
  defaultChecked: 非受控用法下的初始开启状态。
  onCheckedChange: 开启状态变化时返回下一个状态。
---

## Overview

Switch 是立即生效的持久开关，使用 `role="switch"` 和 `aria-checked`，没有不确定状态。

## Usage

需要立即切换持久设置时使用；需要保存后才生效的选择用 Checkbox。

```tsx
import { Switch } from '@xunserver/xui'

<Switch aria-label="Live updates" defaultChecked />
```

Server-safe: 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/switch` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## Props

<!-- generated:props -->

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

## Examples

<!-- generated:examples -->

## Related

Related components are listed on the component page.
