---
name: EmptyState
nameZh: 空状态
slug: empty-state
category: feedback
package: "@xunserver/xui"
importPath: "@xunserver/xui/empty-state"
stability: stable
since: 1.0.0-rc.0
summary: 由标题、描述和操作组成的空结果状态。
parts:
  - name: EmptyState.Root
    props: EmptyStateRootProps
    element: div
  - name: EmptyState.Title
    props: EmptyStateTitleProps
    element: h2
  - name: EmptyState.Description
    props: EmptyStateDescriptionProps
    element: p
  - name: EmptyState.Actions
    props: EmptyStateActionsProps
    element: div
examples:
  - id: basic
    title: 基础用法
    description: 在没有结果时解释原因，并提供一个下一步操作。
  - id: with-icon
    title: 图标与多个操作
    description: 用图标强化空状态，并提供清除筛选和新建两个操作。
  - id: search
    title: 搜索无结果
    description: 说明没有匹配结果，并提供清除筛选的真实操作。
  - id: no-permission
    title: 无权限
    description: 使用无权限文案，不虚构授权操作。
propDefaults: {}
a11y:
  keyboard:
    - keys: Tab
      descriptionZh: 按正常顺序聚焦空状态中的操作。
  notes:
    - 空状态标题应说明结果为空；操作使用普通按钮或链接语义。
theming:
  classes:
    - .x-empty-state
    - .x-empty-state-actions
    - .x-empty-state-description
    - .x-empty-state-title
  dataAttributes: []
  cssVariables:
    - --empty-state-fg
related:
  - alert
  - toast
  - progress
  - spinner
contentLocale: zh-CN
whenToUse:
  - 列表、搜索或数据区域没有结果、需要解释原因时使用。
  - 需要给用户一个明确的下一步（创建、清除筛选、重试）时使用。
  - 需要把空状态与加载状态、错误状态区分开时使用。
notes:
  - 加载中不要用 EmptyState；用 Skeleton 或 Spinner 表达。
  - 请求失败应使用错误提示或 Alert，并说明失败原因。
  - 空状态不是营销位置；文案应简短、直接说明为什么为空。
  - 提供的操作必须真的能解决问题，不要放无效按钮。
keywords:
  - 空状态
  - 无结果
  - 占位
---

## 概述
EmptyState 解释列表、搜索或数据区域为什么为空，并给出一个明确的下一步操作。它把空状态与加载、错误状态区分开。

## 用法
没有结果时使用；加载中用 Skeleton 或 Spinner，请求失败用错误提示或 Alert。

```tsx
import { EmptyState } from '@xunserver/xui'

<EmptyState.Root>
  <EmptyState.Title>No positions</EmptyState.Title>
  <EmptyState.Description>Open a position to begin.</EmptyState.Description>
</EmptyState.Root>
```

服务端安全（Server-safe）： 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/empty-state` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## 属性
### `EmptyState.Root`

属性类型：`EmptyStateRootProps`。渲染为 `<div>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<div>` 属性

| 参数 | 说明 |
| --- | --- |
| `id` | 元素 id。 |
| `className` | 追加的类名。 |
| `style` | 内联样式。 |
| `role` | ARIA 角色。 |
| `onClick` | 点击事件处理器。 |
| `children` | 元素子内容。 |

### `EmptyState.Title`

属性类型：`EmptyStateTitleProps`。渲染为 `<h2>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<h2>` 属性

| 参数 | 说明 |
| --- | --- |
| `id` | 元素 id。 |
| `className` | 追加的类名。 |
| `children` | 元素子内容。 |

### `EmptyState.Description`

属性类型：`EmptyStateDescriptionProps`。渲染为 `<p>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<p>` 属性

| 参数 | 说明 |
| --- | --- |
| `id` | 元素 id。 |
| `className` | 追加的类名。 |
| `children` | 元素子内容。 |

### `EmptyState.Actions`

属性类型：`EmptyStateActionsProps`。渲染为 `<div>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<div>` 属性

| 参数 | 说明 |
| --- | --- |
| `id` | 元素 id。 |
| `className` | 追加的类名。 |
| `style` | 内联样式。 |
| `role` | ARIA 角色。 |
| `onClick` | 点击事件处理器。 |
| `children` | 元素子内容。 |

## 无障碍
键盘与辅助技术说明由本片段 frontmatter 生成，并渲染在组件页面上。

**键盘**

- **Tab**：按正常顺序聚焦空状态中的操作。

**语义说明**

- 空状态标题应说明结果为空；操作使用普通按钮或链接语义。

## 主题定制
类名、数据属性和 CSS 变量由 frontmatter 生成，并对照构建后的样式表校验。

**类名**

- `.x-empty-state`
- `.x-empty-state-actions`
- `.x-empty-state-description`
- `.x-empty-state-title`

**数据属性**

_None._

**CSS 变量**

- `--empty-state-fg`

## 示例
### 基础用法

在没有结果时解释原因，并提供一个下一步操作。

已发布源码：[`docs/examples/empty-state/basic.tsx`](../examples/empty-state/basic.tsx)。

```tsx
import { Button, EmptyState } from '@xunserver/xui'

export default function EmptyStateBasic() {
  return (
    <div data-testid="example-empty-state-basic">
      <EmptyState.Root>
        <EmptyState.Title>No positions</EmptyState.Title>
        <EmptyState.Description>Open a position to begin.</EmptyState.Description>
        <EmptyState.Actions>
          <Button size="sm">New order</Button>
        </EmptyState.Actions>
      </EmptyState.Root>
    </div>
  )
}
```

### 图标与多个操作

用图标强化空状态，并提供清除筛选和新建两个操作。

已发布源码：[`docs/examples/empty-state/with-icon.tsx`](../examples/empty-state/with-icon.tsx)。

```tsx
import { Button, EmptyState } from '@xunserver/xui'

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.4 15.4 4.1 4.1" strokeLinecap="round" />
    </svg>
  )
}

export default function EmptyStateWithIcon() {
  return (
    <div data-testid="example-empty-state-with-icon">
      <EmptyState.Root>
        <SearchIcon />
        <EmptyState.Title>No matching orders</EmptyState.Title>
        <EmptyState.Description>
          No orders match the current symbol and status filters.
        </EmptyState.Description>
        <EmptyState.Actions>
          <Button size="sm">Clear filters</Button>
          <Button size="sm" variant="outline">
            New order
          </Button>
        </EmptyState.Actions>
      </EmptyState.Root>
    </div>
  )
}
```

### 搜索无结果

说明没有匹配结果，并提供清除筛选的真实操作。

已发布源码：[`docs/examples/empty-state/search.tsx`](../examples/empty-state/search.tsx)。

```tsx
import { useState } from 'react'
import { Button, EmptyState } from '@xunserver/xui'

import { useLocale } from '@xunserver/xui'

// Shared docs examples keep Chinese copy as escapes so English artifacts
// never embed CJK while both locales render the same components.
const p2Copy = {
  zh: {
      title: '\u672a\u627e\u5230\u5339\u914d\u7ed3\u679c',
      description: '\u5c1d\u8bd5\u5176\u4ed6\u5173\u952e\u8bcd\u6216\u6e05\u9664\u7b5b\u9009\u3002',
      clear: '\u6e05\u9664\u7b5b\u9009',
      searchAgain: '\u91cd\u65b0\u641c\u7d22',
      records: ['AAPL · \u4e70\u5165 100', 'MSFT · \u5356\u51fa 40', 'NVDA · \u4e70\u5165 25'],
      restored: '\u5df2\u6062\u590d 3 \u6761\u6a21\u62df\u8bb0\u5f55\u3002',
      empty: '\u5f53\u524d\u7b5b\u9009\u6ca1\u6709\u5339\u914d\u8bb0\u5f55\u3002',
    },
  en: {
      title: 'No matching results',
      description: 'Try another keyword or clear the filter.',
      clear: 'Clear filters',
      searchAgain: 'Search again',
      records: ['AAPL · Buy 100', 'MSFT · Sell 40', 'NVDA · Buy 25'],
      restored: 'Restored 3 simulated records.',
      empty: 'No records match the current filter.',
    },
} as const

function useP2Copy() {
  return useLocale().startsWith('zh') ? p2Copy.zh : p2Copy.en
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.4 15.4 4.1 4.1" strokeLinecap="round" />
    </svg>
  )
}

export default function EmptyStateSearch() {
  const t = useP2Copy()
  const [filtered, setFiltered] = useState(true)

  return (
    <div data-testid="example-empty-state-search">
      {filtered ? (
        <EmptyState.Root>
          <SearchIcon />
          <EmptyState.Title>{t.title}</EmptyState.Title>
          <EmptyState.Description>{t.description}</EmptyState.Description>
          <EmptyState.Actions>
            <Button
              size="sm"
              data-testid="empty-state-clear"
              onClick={() => setFiltered(false)}
            >
              {t.clear}
            </Button>
          </EmptyState.Actions>
        </EmptyState.Root>
      ) : (
        <div data-testid="empty-state-results">
          <ul style={{ margin: '0 0 12px', paddingInlineStart: 20, display: 'grid', gap: 6 }}>
            {t.records.map((record) => (
              <li key={record}>{record}</li>
            ))}
          </ul>
          <p role="status" style={{ margin: '0 0 12px', color: 'var(--x-muted-foreground)' }}>
            {t.restored}
          </p>
          <Button size="sm" variant="outline" onClick={() => setFiltered(true)}>
            {t.searchAgain}
          </Button>
        </div>
      )}
    </div>
  )
}
```

### 无权限

使用无权限文案，不虚构授权操作。

已发布源码：[`docs/examples/empty-state/no-permission.tsx`](../examples/empty-state/no-permission.tsx)。

```tsx
import { EmptyState } from '@xunserver/xui'

import { useLocale } from '@xunserver/xui'

// Shared docs examples keep Chinese copy as escapes so English artifacts
// never embed CJK while both locales render the same components.
const p2Copy = {
  zh: {
      title: '\u65e0\u6743\u67e5\u770b\u6b64\u5185\u5bb9',
      description: '\u8bf7\u5411\u5de5\u4f5c\u533a\u6240\u6709\u8005\u7533\u8bf7\u67e5\u770b\u8fd9\u4e9b\u8bb0\u5f55\u7684\u6743\u9650\u3002',
    },
  en: {
      title: 'You do not have access',
      description: 'Ask a workspace owner for permission to view these records.',
    },
} as const

function useP2Copy() {
  return useLocale().startsWith('zh') ? p2Copy.zh : p2Copy.en
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <rect x="5" y="10" width="14" height="10" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    </svg>
  )
}

export default function EmptyStateNoPermission() {
  const t = useP2Copy()
  return (
    <div data-testid="example-empty-state-no-permission">
      <EmptyState.Root>
        <LockIcon />
        <EmptyState.Title>{t.title}</EmptyState.Title>
        <EmptyState.Description>{t.description}</EmptyState.Description>
      </EmptyState.Root>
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
