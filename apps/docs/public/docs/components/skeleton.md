---
name: Skeleton
nameZh: 骨架屏
slug: skeleton
category: feedback
package: "@xunserver/xui"
importPath: "@xunserver/xui/skeleton"
stability: stable
since: 1.0.0-rc.0
summary: 内容加载期间的占位形状。
parts:
  - name: Skeleton
    props: SkeletonProps
    element: div
examples:
  - id: basic
    title: 基础用法
    description: 在内容加载期间展示占位形状，保持布局稳定。
  - id: card
    title: 加载卡片
    description: 组合圆形、文本和矩形骨架，模拟一条正在加载的头寸。
  - id: list
    title: 列表占位
    description: 五行头像、主次文字与右侧数值占位，和真实行高一致。
propDefaults:
  shape: text
a11y:
  keyboard:
    - keys: Not focusable
      descriptionZh: 骨架屏从辅助技术中隐藏。
  notes:
    - Skeleton 本身 aria-hidden；加载状态需要单独的文本或 Spinner 播报。
theming:
  classes:
    - .x-skeleton
  dataAttributes:
    - data-shape
  cssVariables:
    - --skeleton-bg
    - --skeleton-highlight
related:
  - alert
  - toast
  - progress
  - spinner
contentLocale: zh-CN
whenToUse:
  - 内容正在加载、需要保持布局稳定时使用。
  - 需要占位形状接近最终内容、减少跳动时使用。
  - 需要与 Spinner 区分：Skeleton 表达结构，Spinner 表达活动。
notes:
  - Skeleton 对辅助技术隐藏；加载状态必须另外用文本或 Spinner 播报。
  - 占位形状应与真实内容大致一致，不要制造错误预期。
  - 加载完成后及时移除 Skeleton，避免与真实内容重叠。
  - 短于一帧的加载不要显示 Skeleton，避免闪烁。
keywords:
  - 骨架屏
  - 加载占位
---

## 概述
Skeleton 在内容加载期间提供占位形状，帮助保持布局稳定。它对辅助技术隐藏，加载状态需要另外播报。

## 用法
加载结构已知、希望减少布局跳动时使用；短暂加载不要显示 Skeleton。

```tsx
import { Skeleton } from '@xunserver/xui'

<Skeleton shape="rect" />
```

服务端安全（Server-safe）： 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/skeleton` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## 属性
### `Skeleton`

属性类型：`SkeletonProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `shape` | 元素的视觉形状。 | `'text' \| 'rect' \| 'circle'` | `text` |

同时接受原生 `<div>` 属性：`id`、`className`、`style`、`role`、`onClick`、`children`。

## 无障碍
键盘与辅助技术说明由本片段 frontmatter 生成，并渲染在组件页面上。

**键盘**

- **Not focusable**：骨架屏从辅助技术中隐藏。

**语义说明**

- Skeleton 本身 aria-hidden；加载状态需要单独的文本或 Spinner 播报。

## 主题定制
类名、数据属性和 CSS 变量由 frontmatter 生成，并对照构建后的样式表校验。

**类名**

- `.x-skeleton`

**数据属性**

- `data-shape`

**CSS 变量**

- `--skeleton-bg`
- `--skeleton-highlight`

## 示例
### 基础用法

在内容加载期间展示占位形状，保持布局稳定。

已发布源码：[`docs/examples/skeleton/basic.tsx`](../examples/skeleton/basic.tsx)。

```tsx
import { Skeleton } from '@xunserver/xui'

export default function SkeletonBasic() {
  return (
    <div data-testid="example-skeleton-basic">
      <Skeleton shape="text" />
      <Skeleton shape="rect" />
      <Skeleton shape="circle" />
    </div>
  )
}
```

### 加载卡片

组合圆形、文本和矩形骨架，模拟一条正在加载的头寸。

已发布源码：[`docs/examples/skeleton/card.tsx`](../examples/skeleton/card.tsx)。

```tsx
import { Skeleton } from '@xunserver/xui'

export default function SkeletonCard() {
  return (
    <div
      data-testid="example-skeleton-card"
      role="status"
      aria-busy="true"
      aria-label="Loading position"
      style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}
    >
      <Skeleton shape="circle" />
      <div style={{ display: 'grid', gap: 6, flex: '1 1 auto' }}>
        <Skeleton shape="text" style={{ width: '48%' }} />
        <Skeleton shape="text" style={{ width: '72%' }} />
        <Skeleton shape="rect" style={{ height: '3rem' }} />
      </div>
    </div>
  )
}
```

### 列表占位

五行头像、主次文字与右侧数值占位，和真实行高一致。

已发布源码：[`docs/examples/skeleton/list.tsx`](../examples/skeleton/list.tsx)。

```tsx
import { Skeleton } from '@xunserver/xui'

import { useLocale } from '@xunserver/xui'

// Shared docs examples keep Chinese copy as escapes so English artifacts
// never embed CJK while both locales render the same components.
const p2Copy = {
  zh: { label: '\u6b63\u5728\u52a0\u8f7d\u8bb0\u5f55' },
  en: { label: 'Loading records' },
} as const

function useP2Copy() {
  return useLocale().startsWith('zh') ? p2Copy.zh : p2Copy.en
}

export default function SkeletonList() {
  const t = useP2Copy()
  return (
    <div
      data-testid="example-skeleton-list"
      role="status"
      aria-busy="true"
      aria-label={t.label}
      style={{ display: 'grid', gap: 10, maxWidth: 420 }}
    >
      {Array.from({ length: 5 }, (_, index) => (
        <div
          key={index}
          style={{
            display: 'grid',
            gridTemplateColumns: '2.5rem minmax(0, 1fr) 3rem',
            alignItems: 'center',
            gap: 8,
            minHeight: 40,
          }}
        >
          <Skeleton shape="circle" />
          <div style={{ display: 'grid', gap: 4 }}>
            <Skeleton shape="text" style={{ width: `${58 + (index % 3) * 8}%` }} />
            <Skeleton shape="text" style={{ width: `${32 + (index % 2) * 6}%` }} />
          </div>
          <Skeleton shape="text" style={{ width: '100%' }} />
        </div>
      ))}
    </div>
  )
}
```

## 相关组件
相关组件列在组件页面上。

- [警告提示](./alert.md) — 内联状态提示，支持五种语气和可选操作。
- [进度条](./progress.md) — 确定或不确定的进度指示器。
- [加载指示器](./spinner.md) — 带可访问标签的紧凑加载指示器。
- [轻提示](./toast.md) — 由 Toast.Provider 管理的瞬时通知队列。
