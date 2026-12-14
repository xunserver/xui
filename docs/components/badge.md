---
name: Badge
nameZh: 徽标
slug: badge
category: display
package: "@xunserver/xui"
importPath: "@xunserver/xui/badge"
stability: stable
since: 1.0.0-rc.0
summary: 紧凑的状态标签，支持五种语气。
parts:
  - name: Badge
    props: BadgeProps
    element: span
examples:
  - id: basic
    title: 基础用法
    description: 在文本旁展示不同语气的状态徽标。
  - id: long
    title: 长文本与计数
    description: 长中文、长英文和计数徽标保持稳定高度。
propDefaults:
  tone: neutral
a11y:
  keyboard:
    - keys: Not focusable
      descriptionZh: 徽标本身不进入 Tab 顺序。
  notes:
    - 状态不能只靠颜色表达，徽标文字应说明含义。
theming:
  classes:
    - .x-badge
  dataAttributes:
    - data-tone
  cssVariables:
    - --badge-bg
    - --badge-border
    - --badge-fg
related:
  - avatar
  - card
  - kbd
  - separator
contentLocale: zh-CN
whenToUse:
  - 需要在名称、图标或列表项旁展示简短状态时使用。
  - 需要用五种语气表达成功、警告、危险、信息或中性状态时使用。
  - 需要在不增加交互的前提下补充计数或分类时使用。
notes:
  - Badge 是静态文本，不可点击；需要交互时使用按钮或链接。
  - 高度固定为 20px、字号 11px、细圆角与 6px 水平内边距；长文本不强行变高。
  - 不要把长句塞进 Badge；超过几个词的状态应改用 Alert 或正文说明。
  - 颜色之外还应提供文字，避免只靠语气区分状态。
  - 计数徽标要说明计数含义，避免读屏器只读到一个数字。
  - "#80 的 `info` 语气映射到现有公开 union 的 `primary`；不新增 `info` prop 值。"
keywords:
  - 徽标
  - 状态
  - 标签
propsZh:
  tone: 语义语气，用于表达成功、警告、危险、信息或中性状态。
---

## Overview

Badge 是紧凑的静态状态标签，支持 `neutral/primary/success/warning/danger` 五种语气，用于在名称或列表项旁补充状态、分类或计数。它使用 20px 高、11px 字号和低饱和语义表面，不可点击，也不表达交互。

## Usage

在文本旁补充简短状态或计数；较长说明改用 Alert 或正文。

```tsx
import { Badge } from '@xunserver/xui'

<Badge tone="success">Filled</Badge>
```

Server-safe: 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/badge` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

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
