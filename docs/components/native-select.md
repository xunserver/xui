---
name: NativeSelect
nameZh: 原生选择器
slug: native-select
category: forms
package: "@xunserver/xui"
importPath: "@xunserver/xui/native-select"
stability: stable
since: 1.0.0-rc.0
summary: 采用 XUI 控件外观的原生 select 元素。
parts:
  - name: NativeSelect
    props: NativeSelectProps
    element: select
examples:
  - id: basic
    title: 基础用法
    description: 使用原生 select 语义展示一组固定选项。
  - id: states
    title: 状态
    description: 展示禁用与无效状态。
propDefaults: {}
a11y:
  keyboard:
    - keys: Native select
      descriptionZh: 使用浏览器的 select 键盘行为。
  notes:
    - 保留原生 select 语义；标签通过 Field 或 aria-label 提供。
theming:
  classes:
    - .xui-native-select
  dataAttributes:
    - data-disabled
    - data-invalid
  cssVariables:
    - --native-select-bg
    - --native-select-border
    - --native-select-fg
    - --native-select-icon
related:
  - field
  - input
  - input-group
  - textarea
contentLocale: zh-CN
whenToUse:
  - 需要原生 select 的平台行为（移动端滚轮、表单提交、自动填充）时使用。
  - 选项较少、无需自定义浮层时使用。
  - 需要在原生语义和 XUI 外观之间取得平衡时使用。
notes:
  - 需要自定义选项渲染、搜索过滤或复杂定位时用 Select 或 Combobox。
  - NativeSelect 仍是原生 select；值通过 value/defaultValue 与 onChange 控制。
  - 不要用原生 select 模拟多选以外的复杂交互；多选不属于当前公开契约。
  - 标签必须通过 Field 或 aria-label 关联。
keywords:
  - 原生选择器
  - 下拉
---

## Overview

NativeSelect 是采用 XUI 外观的原生 `select`，保留平台选择器、表单提交和自动填充行为。

## Usage

需要原生平台行为或移动端选择器时使用；需要自定义选项渲染或搜索过滤时用 Select 或 Combobox。

```tsx
import { NativeSelect } from '@xunserver/xui'

<NativeSelect aria-label="Side" defaultValue="buy">
  <option value="buy">Buy</option>
</NativeSelect>
```

Server-safe: 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/native-select` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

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
