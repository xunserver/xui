---
name: Card
nameZh: 卡片
slug: card
category: display
package: "@xui/react"
importPath: "@xui/react/card"
stability: stable
since: 1.0.0-rc.0
summary: 由页眉、标题、描述、内容和页脚组成的表面容器。
parts:
  - name: Card.Root
    props: CardRootProps
    element: div
  - name: Card.Header
    props: CardHeaderProps
    element: div
  - name: Card.Title
    props: CardTitleProps
    element: h3
  - name: Card.Description
    props: CardDescriptionProps
    element: p
  - name: Card.Content
    props: CardContentProps
    element: div
  - name: Card.Footer
    props: CardFooterProps
    element: div
examples:
  - id: basic
    title: 基础用法
    description: 用页眉、正文和页脚组织一组相关内容。
propDefaults: {}
a11y:
  keyboard:
    - keys: 不可聚焦
      descriptionZh: 卡片本身不进入 Tab 顺序；焦点来自其内容。
  notes:
    - 卡片本身不需要角色；标题层级应与页面结构一致。
theming:
  classes:
    - .xui-card
    - .xui-card-content
    - .xui-card-description
    - .xui-card-footer
    - .xui-card-header
    - .xui-card-title
  dataAttributes: []
  cssVariables:
    - --card-bg
    - --card-border
related:
  - badge
  - avatar
  - kbd
  - separator
contentLocale: zh-CN
whenToUse:
  - 需要把相关内容组织成一个有边界的表面时使用。
  - 需要页眉、标题、描述、正文和页脚等固定区域时使用。
  - 需要在高密度布局中分隔同级信息块时使用。
notes:
  - Card 是表面容器，不是可点击组件；需要整卡点击时把链接或按钮放进标题或独立区域。
  - 不要用 Card 做页面主布局；布局交给 Tailwind 或 Panel。
  - 一个卡片只表达一个主题，不要把多个无关任务塞进同一张卡。
  - 需要可折叠内容时用 Collapsible，需要模态内容时用 Dialog。
keywords:
  - 卡片
  - 容器
  - 表面
  - card
  - surface
  - content
---

## Overview

Card 是有边界的表面容器，通常由页眉、标题、描述、正文和页脚组成。它只组织内容，不是可点击组件。

## Usage

把一组相关内容放进同一张卡片；页面主布局交给 Tailwind 或 Panel。

```tsx
import { Card } from '@xui/react'

<Card.Root>
  <Card.Header><Card.Title>Account</Card.Title></Card.Header>
  <Card.Content>Balance</Card.Content>
</Card.Root>
```

Server-safe: 可以从 `@xui/react` 导入命名空间，或从 `@xui/react/card` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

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
