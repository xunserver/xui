---
name: Kbd
nameZh: 键盘按键
slug: kbd
category: display
package: "@xui/react"
importPath: "@xui/react/kbd"
stability: stable
since: 1.0.0-rc.0
summary: 使用等宽字体呈现的键盘按键标签。
parts:
  - name: Kbd
    props: KbdProps
    element: kbd
examples:
  - id: basic
    title: 基础用法
    description: 用等宽样式展示单个按键和组合键。
propDefaults: {}
a11y:
  keyboard:
    - keys: 不可聚焦
      descriptionZh: 按键标签本身不进入 Tab 顺序。
  notes:
    - Kbd 只表达文本；快捷键行为需要由应用真正实现。
theming:
  classes:
    - .xui-kbd
  dataAttributes: []
  cssVariables:
    - --kbd-bg
    - --kbd-border
related:
  - badge
  - avatar
  - card
  - separator
contentLocale: zh-CN
whenToUse:
  - 需要在文档或提示中展示键盘按键时使用。
  - 需要让按键名称使用等宽字体、与正文区分时使用。
  - 需要组合键（如 Ctrl + K）保持清晰可读时使用。
notes:
  - Kbd 是说明文本，不监听键盘事件，也不注册快捷键。
  - 按键名称应与平台实际行为一致，不要在 macOS 与 Windows 之间混用文案。
  - 不要把 Kbd 当作按钮；需要可点击操作时用 Button。
  - 读屏器会把 Kbd 当普通文本；必要时在上下文中补充“按”或“快捷键”说明。
keywords:
  - 键盘按键
  - 快捷键
  - kbd
  - key
  - shortcut
---

## Overview

Kbd 用等宽样式展示键盘按键或组合键，是说明文本，不监听键盘事件，也不注册快捷键。

## Usage

在文档或提示中展示按键时使用；可点击操作仍用 Button。

```tsx
import { Kbd } from '@xui/react'

<Kbd>Ctrl</Kbd> + <Kbd>K</Kbd>
```

Server-safe: 可以从 `@xui/react` 导入命名空间，或从 `@xui/react/kbd` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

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
