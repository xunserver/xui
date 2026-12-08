---
name: Textarea
nameZh: 多行文本框
slug: textarea
category: forms
package: "@xui/react"
importPath: "@xui/react/textarea"
stability: stable
since: 1.0.0-rc.0
summary: 采用 XUI 控件外观的原生多行文本输入控件。
parts:
  - name: Textarea
    props: TextareaProps
    element: textarea
examples:
  - id: basic
    title: 基础用法
    description: 使用原生 textarea 输入多行文本。
  - id: states
    title: 状态
    description: 展示禁用与只读状态。
propDefaults: {}
a11y:
  keyboard:
    - keys: 原生文本输入
      descriptionZh: 使用浏览器的多行文本编辑键盘行为。
  notes:
    - 必须通过 Field 或 aria-label 提供标签；错误说明要与控件关联。
theming:
  classes:
    - .xui-textarea
  dataAttributes:
    - data-disabled
    - data-invalid
  cssVariables:
    - --textarea-bg
    - --textarea-border
    - --textarea-fg
related:
  - field
  - input
  - input-group
  - number-field
contentLocale: zh-CN
whenToUse:
  - 需要输入多行文本（备注、描述、消息）时使用。
  - 需要原生 textarea 的换行、选区和表单行为时使用。
  - 需要与 Field 组合标签、说明和错误时使用。
notes:
  - 单行文本用 Input；固定选项用 Select；数字用 NumberField。
  - Textarea 是原生控件，值通过 value/defaultValue 与原生 onChange 控制。
  - 需要限制长度时同时展示剩余字数，不要只依赖 maxLength。
  - 允许用户调整高度时要保证布局不会破坏相邻内容。
keywords:
  - 多行文本框
  - 文本域
  - textarea
  - multiline
  - text
---

## Overview

Textarea 是采用 XUI 外观的原生多行文本控件，保留原生换行、选区和表单行为。

## Usage

输入多行文本时使用；单行文本用 Input，固定选项用 Select。

```tsx
import { Textarea } from '@xui/react'

<Textarea aria-label="Notes" rows={3} />
```

Server-safe: 可以从 `@xui/react` 导入命名空间，或从 `@xui/react/textarea` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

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
