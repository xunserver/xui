---
name: Avatar
nameZh: 头像
slug: avatar
category: display
package: "@xui/react"
importPath: "@xui/react/avatar"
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
propDefaults:
  size: md
  shape: circle
a11y:
  keyboard:
    - keys: 不可聚焦
      descriptionZh: 头像本身不进入 Tab 顺序。
  notes:
    - 图片需要 alt；装饰性头像应使用空 alt 或从辅助技术隐藏。
theming:
  classes:
    - .xui-avatar
    - .xui-avatar-fallback
    - .xui-avatar-image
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
  - Avatar 本身不可聚焦、不可点击；需要打开账户菜单时把 Avatar 放进按钮或链接。
  - 纯装饰头像应设置空 alt 或从辅助技术隐藏，避免重复朗读姓名。
  - 不要在 Avatar 中承载关键状态；状态标签用 Badge 或独立文本。
keywords:
  - 头像
  - 用户
  - 首字母
  - avatar
  - profile
  - initials
propsZh:
  src: 头像图片地址。
  alt: 图片替代文本；没有图片时用于生成首字母回退。
  size: 头像尺寸档位。
  shape: 头像形状，例如圆形或方形。
  onError: 图片加载失败时调用，通常会触发首字母回退。
---

## Overview

Avatar 展示用户或实体身份。图片缺失或加载失败时可以回退到首字母；支持三种尺寸和两种形状。它本身不可聚焦，也不承载点击行为。

## Usage

在列表、评论或账户区域展示身份；需要点击时把 Avatar 放进按钮或链接。

```tsx
import { Avatar } from '@xui/react'

<Avatar name="Ada Lovelace" />
```

Server-safe: 可以从 `@xui/react` 导入命名空间，或从 `@xui/react/avatar` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## Props

### `Avatar`

属性类型：`AvatarProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `src` | 头像图片地址。 | `string` | — |
| `alt` | 图片替代文本；没有图片时用于生成首字母回退。 | `string` | — |
| `name` | 随表单提交的字段名。 | `string` | — |
| `size` | 头像尺寸档位。 | `'sm' \| 'md' \| 'lg'` | `md` |
| `shape` | 头像形状，例如圆形或方形。 | `'circle' \| 'square'` | `circle` |
| `onError` | 图片加载失败时调用，通常会触发首字母回退。 | `ReactEventHandler<HTMLImageElement>` | — |

同时接受原生 `<div>` 属性：`id`、`className`、`style`、`role`、`onClick`、`children`。

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**键盘**

- **不可聚焦**：头像本身不进入 Tab 顺序。

**语义说明**

- 图片需要 alt；装饰性头像应使用空 alt 或从辅助技术隐藏。

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**类名**

- `.xui-avatar`
- `.xui-avatar-fallback`
- `.xui-avatar-image`

**数据属性**

- `data-shape`
- `data-size`

**CSS 变量**

- `--avatar-bg`
- `--avatar-fg`

## Examples

### 基础用法

展示图片头像和首字母回退，覆盖不同尺寸与形状。

已发布源码：[`docs/examples/avatar/basic.tsx`](../examples/avatar/basic.tsx)。

```tsx
import { Avatar } from '@xui/react'

export default function AvatarBasic() {
  return (
    <div data-testid="example-avatar-basic">
      <Avatar name="Ada Lovelace" size="md" />
      <Avatar name="Grace Hopper" size="lg" shape="square" />
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [徽标](./badge.md) — 紧凑的状态标签，支持五种语气。
- [卡片](./card.md) — 由页眉、标题、描述、内容和页脚组成的表面容器。
- [键盘按键](./kbd.md) — 使用等宽字体呈现的键盘按键标签。
- [分割线](./separator.md) — 水平或垂直分隔线，可选择装饰性语义。
