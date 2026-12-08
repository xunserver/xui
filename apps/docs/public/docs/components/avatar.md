---
name: "Avatar"
nameZh: "头像"
slug: "avatar"
category: "display"
package: "@xui/react"
importPath: "@xui/react/avatar"
stability: "stable"
since: "1.0.0-rc.0"
summary: "用户头像，支持首字母回退、三种尺寸和两种形状。"
parts:
  - name: "Avatar"
    props: "AvatarProps"
    element: "div"
examples:
  - id: "basic"
propDefaults: 
  size: "md"
  shape: "circle"
a11y:
  keyboard:
    - "Avatar is not focusable."
  notes:
    - "Provide alt with the image and name for the initials fallback."
theming:
  classes:
    - ".xui-avatar"
    - ".xui-avatar-fallback"
    - ".xui-avatar-image"
  dataAttributes:
    - "data-shape"
    - "data-size"
  cssVariables:
    - "--avatar-bg"
    - "--avatar-fg"
related:
  - "badge"
  - "card"
  - "kbd"
  - "separator"
---

## Overview

Avatar shows a person or entity image and falls back to initials from `name`.

## Usage

```tsx
import { Avatar } from '@xui/react'

<Avatar name="Ada Lovelace" />
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/avatar`. Only components that own browser state need a client boundary.

## Props

### `Avatar`

属性类型：`AvatarProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `src` | 图片地址。 | `string` | — |
| `alt` | 图片的替代文本。 | `string` | — |
| `name` | 随表单提交的字段名。 | `string` | — |
| `size` | 控件尺寸。 | `'sm' \| 'md' \| 'lg'` | `md` |
| `shape` | 元素的视觉形状。 | `'circle' \| 'square'` | `circle` |
| `onError` | 图片加载失败时调用。 | `ReactEventHandler<HTMLImageElement>` | — |

同时接受原生 `<div>` 属性：`id`、`className`、`style`、`role`、`onClick`、`children`。

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**键盘**

- **Avatar is not focusable.**：待补充。

**语义说明**

- 待补充。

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

### basic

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
