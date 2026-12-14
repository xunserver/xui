---
name: Avatar
nameZh: 头像
slug: avatar
category: display
package: "@xunserver/xui"
importPath: "@xunserver/xui/avatar"
stability: stable
since: 1.0.0-rc.0
summary: 用户头像，支持首字母回退、三种尺寸和两种形状。
parts:
  - name: Avatar
    props: AvatarProps
    element: div
examples:
  - id: basic
    title: 基础用法
    description: 展示图片头像和首字母回退，覆盖不同尺寸与形状。
  - id: matrix
    title: 尺寸与形状
    description: sm、md、lg 与圆形、方形组合，尺寸固定不随密度变化。
propDefaults:
  size: md
  shape: circle
a11y:
  keyboard:
    - keys: Not focusable
      descriptionZh: 头像本身不进入 Tab 顺序。
  notes:
    - 图片需要 alt；装饰性头像应使用空 alt 或从辅助技术隐藏。
theming:
  classes:
    - .x-avatar
    - .x-avatar-fallback
    - .x-avatar-image
  dataAttributes:
    - data-shape
    - data-size
  cssVariables:
    - --avatar-bg
    - --avatar-fg
related:
  - badge
  - card
  - kbd
  - separator
contentLocale: zh-CN
whenToUse:
  - 需要在列表、评论或账户区域展示用户或实体身份时使用。
  - 没有图片或图片加载失败时，需要首字母或占位回退时使用。
  - 需要用三种尺寸和两种形状匹配不同密度时使用。
notes:
  - 提供 alt 描述图片内容；首字母回退应能从名称得到稳定缩写。
  - sm/md/lg 固定为 20/28/36px，与密度无关；尺寸变化不改变 API。
  - Avatar 本身不可聚焦、不可点击；需要打开账户菜单时把 Avatar 放进按钮或链接。
  - 纯装饰头像应设置空 alt 或从辅助技术隐藏，避免重复朗读姓名。
  - "图片使用 object-fit: cover 填满容器；回退使用中性低饱和背景和可读前景。"
  - 已知限制：图片失败后更换 src 不会重试，仍停留在首字母回退（与 ce807e4 一致）；尺寸保持稳定。
  - 不要在 Avatar 中承载关键状态；状态标签用 Badge 或独立文本。
keywords:
  - 头像
  - 用户
  - 首字母
propsZh:
  src: 头像图片地址。
  alt: 图片替代文本；没有图片时用于生成首字母回退。
  size: 头像尺寸档位。
  shape: 头像形状，例如圆形或方形。
  onError: 图片加载失败时调用，通常会触发首字母回退。
---

## Overview

Avatar 展示用户或实体身份。图片缺失或加载失败时可以回退到首字母；支持固定为 20/28/36px 的三种尺寸和圆形、方形两种形状。它本身不可聚焦，也不承载点击行为。

## Usage

在列表、评论或账户区域展示身份；需要点击时把 Avatar 放进按钮或链接。

```tsx
import { Avatar } from '@xunserver/xui'

<Avatar name="Ada Lovelace" />
```

Server-safe: 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/avatar` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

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
