---
name: Kbd
nameZh: 键盘按键
slug: kbd
category: display
package: "@xunserver/xui"
importPath: "@xunserver/xui/kbd"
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
  - id: platforms
    title: 平台组合键
    description: macOS 与 Windows/Linux 的组合键，以及 PageDown 等长键名。
propDefaults: {}
a11y:
  keyboard:
    - keys: Not focusable
      descriptionZh: 按键标签本身不进入 Tab 顺序。
  notes:
    - Kbd 只表达文本；快捷键行为需要由应用真正实现。
theming:
  classes:
    - .x-kbd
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
  - 视觉高度固定为 20px、字号 11px，使用等宽字体、细边界和浅填充；按键文字居中。
  - 按键名称应与平台实际行为一致，不要在 macOS 与 Windows 之间混用文案。
  - 不要把 Kbd 当作按钮；需要可点击操作时用 Button。
  - PageDown、Backspace 等长键名保持自然宽度，不导致基线错位。
  - 读屏器会把 Kbd 当普通文本；必要时在上下文中补充“按”或“快捷键”说明。
keywords:
  - 键盘按键
  - 快捷键
---

## 概述
Kbd 用等宽样式展示键盘按键或组合键，视觉高度 20px、字号 11px、细边界与浅填充。它是说明文本，不监听键盘事件，也不注册快捷键。

## 用法
在文档或提示中展示按键时使用；可点击操作仍用 Button。

```tsx
import { Kbd } from '@xunserver/xui'

<Kbd>Ctrl</Kbd> + <Kbd>K</Kbd>
```

服务端安全（Server-safe）： 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/kbd` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## 属性
### `Kbd`

属性类型：`KbdProps`。渲染为 `<kbd>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<kbd>` 属性

| 参数 | 说明 |
| --- | --- |
| `className` | 追加的类名。 |
| `children` | 元素子内容。 |

## 无障碍
键盘与辅助技术说明由本片段 frontmatter 生成，并渲染在组件页面上。

**键盘**

- **Not focusable**：按键标签本身不进入 Tab 顺序。

**语义说明**

- Kbd 只表达文本；快捷键行为需要由应用真正实现。

## 主题定制
类名、数据属性和 CSS 变量由 frontmatter 生成，并对照构建后的样式表校验。

**类名**

- `.x-kbd`

**数据属性**

_None._

**CSS 变量**

- `--kbd-bg`
- `--kbd-border`

## 示例
### 基础用法

用等宽样式展示单个按键和组合键。

已发布源码：[`docs/examples/kbd/basic.tsx`](../examples/kbd/basic.tsx)。

```tsx
import { Kbd } from '@xunserver/xui'

export default function KbdBasic() {
  return (
    <div data-testid="example-kbd-basic">
      <Kbd>Ctrl</Kbd> + <Kbd>K</Kbd>
    </div>
  )
}
```

### 平台组合键

macOS 与 Windows/Linux 的组合键，以及 PageDown 等长键名。

已发布源码：[`docs/examples/kbd/platforms.tsx`](../examples/kbd/platforms.tsx)。

```tsx
import { Kbd } from '@xunserver/xui'

export default function KbdPlatforms() {
  return (
    <div
      data-testid="example-kbd-platforms"
      style={{ display: 'grid', gap: 8, justifyItems: 'start' }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        <span>macOS</span>
        <Kbd>⌘</Kbd>
        <span aria-hidden="true">+</span>
        <Kbd>K</Kbd>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        <span>Windows / Linux</span>
        <Kbd>Ctrl</Kbd>
        <span aria-hidden="true">+</span>
        <Kbd>K</Kbd>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        <Kbd>PageDown</Kbd>
        <Kbd>Backspace</Kbd>
        <Kbd>Shift</Kbd>
        <span aria-hidden="true">+</span>
        <Kbd>Enter</Kbd>
      </div>
    </div>
  )
}
```

## 相关组件
相关组件列在组件页面上。

- [头像](./avatar.md) — 用户头像，支持首字母回退、三种尺寸和两种形状。
- [徽标](./badge.md) — 紧凑的状态标签，支持五种语气。
- [卡片](./card.md) — 由页眉、标题、描述、内容和页脚组成的表面容器。
- [分割线](./separator.md) — 水平或垂直分隔线，可选择装饰性语义。
