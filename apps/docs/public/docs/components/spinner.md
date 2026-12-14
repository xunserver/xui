---
name: Spinner
nameZh: 加载指示器
slug: spinner
category: feedback
package: "@xunserver/xui"
importPath: "@xunserver/xui/spinner"
stability: stable
since: 1.0.0-rc.0
summary: 带可访问标签的紧凑加载指示器。
parts:
  - name: Spinner
    props: SpinnerProps
    element: span
examples:
  - id: basic
    title: 基础用法
    description: 展示一个带可访问标签的紧凑加载指示器。
  - id: sizes
    title: 三种尺寸
    description: 并排展示 sm、md、lg 尺寸，并配合同一行加载文字。
  - id: scenes
    title: 加载场景
    description: 独立面板、行内文字和按钮加载三种场景，按钮尺寸保持稳定。
propDefaults:
  size: md
a11y:
  keyboard:
    - keys: Not focusable
      descriptionZh: 加载指示器本身不进入 Tab 顺序。
  notes:
    - Spinner 通过 label 播报状态；不要让它成为唯一且无文本的加载信号。
theming:
  classes:
    - .x-spinner
    - .x-spinner-indicator
  dataAttributes:
    - data-size
  cssVariables:
    - --spinner-fg
    - --spinner-track
related:
  - alert
  - toast
  - progress
  - skeleton
contentLocale: zh-CN
whenToUse:
  - 需要表达“正在加载”但没有具体进度时使用。
  - 需要紧凑的加载指示器、并带可访问标签时使用。
  - 需要与 Skeleton 区分：Spinner 表达活动，Skeleton 表达结构。
notes:
  - Spinner 不可聚焦；不要把它当作按钮或可取消操作。
  - 必须提供 label，让读屏器知道正在加载什么。
  - 已知进度时用 Progress，而不是无限旋转的 Spinner。
  - 避免同时出现多个 Spinner；优先表达一个整体加载状态。
keywords:
  - 加载指示器
  - 加载
propsZh:
  label: 加载指示器的可访问名称，说明正在加载什么。
---

## 概述
Spinner 是紧凑的加载指示器，通过 `label` 播报正在加载什么。它不可聚焦，也不表达具体进度。

## 用法
无法预知进度时使用；已知完成比例时用 Progress。

```tsx
import { Spinner } from '@xunserver/xui'

<Spinner label="Loading positions" />
```

服务端安全（Server-safe）： 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/spinner` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## 属性
### `Spinner`

属性类型：`SpinnerProps`。渲染为 `<span>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `size` | 控件尺寸。 | `'sm' \| 'md' \| 'lg'` | `md` |
| `label` | 加载指示器的可访问名称，说明正在加载什么。 | `string` | — |

同时接受原生 `<span>` 属性：`id`、`className`、`style`、`children`。

## 无障碍
键盘与辅助技术说明由本片段 frontmatter 生成，并渲染在组件页面上。

**键盘**

- **Not focusable**：加载指示器本身不进入 Tab 顺序。

**语义说明**

- Spinner 通过 label 播报状态；不要让它成为唯一且无文本的加载信号。

## 主题定制
类名、数据属性和 CSS 变量由 frontmatter 生成，并对照构建后的样式表校验。

**类名**

- `.x-spinner`
- `.x-spinner-indicator`

**数据属性**

- `data-size`

**CSS 变量**

- `--spinner-fg`
- `--spinner-track`

## 示例
### 基础用法

展示一个带可访问标签的紧凑加载指示器。

已发布源码：[`docs/examples/spinner/basic.tsx`](../examples/spinner/basic.tsx)。

```tsx
import { Spinner } from '@xunserver/xui'

export default function SpinnerBasic() {
  return (
    <div data-testid="example-spinner-basic">
      <Spinner label="Loading positions" />
    </div>
  )
}
```

### 三种尺寸

并排展示 sm、md、lg 尺寸，并配合同一行加载文字。

已发布源码：[`docs/examples/spinner/sizes.tsx`](../examples/spinner/sizes.tsx)。

```tsx
import { Spinner } from '@xunserver/xui'

export default function SpinnerSizes() {
  return (
    <div
      data-testid="example-spinner-sizes"
      style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}
    >
      <Spinner size="sm" label="Loading compact view" />
      <Spinner label="Loading positions" />
      <Spinner size="lg" label="Loading blotter" />
      <span style={{ fontSize: 'var(--x-font-size-sm)', color: 'var(--x-muted-foreground)' }}>
        Syncing positions…
      </span>
    </div>
  )
}
```

### 加载场景

独立面板、行内文字和按钮加载三种场景，按钮尺寸保持稳定。

已发布源码：[`docs/examples/spinner/scenes.tsx`](../examples/spinner/scenes.tsx)。

```tsx
import { Button, Spinner } from '@xunserver/xui'

import { useLocale } from '@xunserver/xui'

// Shared docs examples keep Chinese copy as escapes so English artifacts
// never embed CJK while both locales render the same components.
const p2Copy = {
  zh: {
      records: '\u6b63\u5728\u52a0\u8f7d\u8bb0\u5f55',
      recordsText: '\u6b63\u5728\u52a0\u8f7d\u8bb0\u5f55…',
      panel: '\u6b63\u5728\u52a0\u8f7d\u8be6\u60c5\u9762\u677f',
      saving: '\u4fdd\u5b58\u4e2d',
      cancel: '\u53d6\u6d88',
    },
  en: {
      records: 'Loading records',
      recordsText: 'Loading records…',
      panel: 'Loading position panel',
      saving: 'Saving',
      cancel: 'Cancel',
    },
} as const

function useP2Copy() {
  return useLocale().startsWith('zh') ? p2Copy.zh : p2Copy.en
}

export default function SpinnerScenes() {
  const t = useP2Copy()
  return (
    <div data-testid="example-spinner-scenes" style={{ display: 'grid', gap: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <Spinner size="sm" label={t.records} />
        <span style={{ fontSize: 'var(--x-font-size-sm)' }}>{t.recordsText}</span>
      </div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: 96,
          border: '1px solid var(--x-divider, var(--x-border))',
          borderRadius: 'var(--x-radius-control)',
          backgroundColor: 'var(--x-surface-sunken)',
        }}
      >
        <Spinner size="lg" label={t.panel} />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <Button loading>{t.saving}</Button>
        <Button variant="outline">{t.cancel}</Button>
      </div>
    </div>
  )
}
```

## 相关组件
相关组件列在组件页面上。

- [警告提示](./alert.md) — 内联状态提示，支持五种语气和可选操作。
- [进度条](./progress.md) — 确定或不确定的进度指示器。
- [骨架屏](./skeleton.md) — 内容加载期间的占位形状。
- [轻提示](./toast.md) — 由 Toast.Provider 管理的瞬时通知队列。
