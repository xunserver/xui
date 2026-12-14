---
name: Progress
nameZh: 进度条
slug: progress
category: feedback
package: "@xunserver/xui"
importPath: "@xunserver/xui/progress"
stability: stable
since: 1.0.0-rc.0
summary: 确定或不确定的进度指示器。
parts:
  - name: Progress
    props: ProgressProps
    element: progress
examples:
  - id: basic
    title: 基础用法
    description: 展示确定进度和不确定进度。
  - id: values
    title: 进度值
    description: 并排展示 0%、25%、60% 和 100% 的填充状态。
  - id: low
    title: 低百分比与分数
    description: 展示 0%、1%、5%、99%、100% 与 3/12，避免低值伪装。
propDefaults:
  max: "100"
a11y:
  keyboard:
    - keys: Not focusable
      descriptionZh: 进度条本身不进入 Tab 顺序。
  notes:
    - 使用 progressbar 语义，并提供 label 与当前值；不确定状态不要伪造百分比。
theming:
  classes:
    - .x-progress
  dataAttributes:
    - data-state
  cssVariables:
    - --progress-bar
    - --progress-track
related:
  - alert
  - toast
  - spinner
  - skeleton
contentLocale: zh-CN
whenToUse:
  - 需要展示任务完成比例时使用确定进度。
  - 无法预知完成时间、但仍需表达“正在进行”时使用不确定进度。
  - 需要让读屏器读取进度值和标签时使用。
notes:
  - 不确定进度不要伪造百分比；省略 value 即可。
  - Progress 不可聚焦；不要把它当作唯一的状态通知，必要时配合文本。
  - 需要可取消的长时间任务时，取消操作应放在 Progress 外部。
  - 不要用 Progress 表示评分或容量；它是任务进度。
keywords:
  - 进度条
  - 加载
  - 进度
propsZh:
  value: 当前进度值；省略时表示不确定进度。
  max: 进度最大值。
  label: 进度的可访问名称。
---

## 概述
Progress 展示确定或不确定的任务进度。省略 `value` 表示不确定进度，`label` 提供可访问名称。

## 用法
需要展示任务完成比例或活动状态时使用；不要把 Progress 当作评分或容量。

```tsx
import { Progress } from '@xunserver/xui'

<Progress value={60} max={100} label="Upload" />
```

服务端安全（Server-safe）： 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/progress` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## 属性
### `Progress`

属性类型：`ProgressProps`。渲染为 `<progress>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `value` | 当前进度值；省略时表示不确定进度。 | `number` | — |
| `max` | 进度最大值。 | `number` | `100` |
| `label` | 进度的可访问名称。 | `string` | — |

同时接受原生 `<progress>` 属性：`value`、`max`、`className`、`children`。

## 无障碍
键盘与辅助技术说明由本片段 frontmatter 生成，并渲染在组件页面上。

**键盘**

- **Not focusable**：进度条本身不进入 Tab 顺序。

**语义说明**

- 使用 progressbar 语义，并提供 label 与当前值；不确定状态不要伪造百分比。

## 主题定制
类名、数据属性和 CSS 变量由 frontmatter 生成，并对照构建后的样式表校验。

**类名**

- `.x-progress`

**数据属性**

- `data-state`

**CSS 变量**

- `--progress-bar`
- `--progress-track`

## 示例
### 基础用法

展示确定进度和不确定进度。

已发布源码：[`docs/examples/progress/basic.tsx`](../examples/progress/basic.tsx)。

```tsx
import { Progress } from '@xunserver/xui'

export default function ProgressBasic() {
  return (
    <div data-testid="example-progress-basic">
      <Progress value={60} max={100} label="Upload progress" />
      <Progress label="Indeterminate progress" />
    </div>
  )
}
```

### 进度值

并排展示 0%、25%、60% 和 100% 的填充状态。

已发布源码：[`docs/examples/progress/values.tsx`](../examples/progress/values.tsx)。

```tsx
import { Progress } from '@xunserver/xui'

const values = [0, 25, 60, 100]

export default function ProgressValues() {
  return (
    <div data-testid="example-progress-values" style={{ display: 'grid', gap: 12 }}>
      {values.map((value) => (
        <div key={value} style={{ display: 'grid', gap: 4 }}>
          <span style={{ fontSize: 'var(--x-font-size-sm)', color: 'var(--x-muted-foreground)' }}>
            {value}% complete
          </span>
          <Progress value={value} max={100} label={`${value}% complete`} />
        </div>
      ))}
      <Progress label="Reconciling ledger" />
    </div>
  )
}
```

### 低百分比与分数

展示 0%、1%、5%、99%、100% 与 3/12，避免低值伪装。

已发布源码：[`docs/examples/progress/low.tsx`](../examples/progress/low.tsx)。

```tsx
import { Progress } from '@xunserver/xui'

import { useLocale } from '@xunserver/xui'

// Shared docs examples keep Chinese copy as escapes so English artifacts
// never embed CJK while both locales render the same components.
const p2Copy = {
  zh: {
      complete: (value: number | string) => `\u5b8c\u6210 ${value}%`,
      steps: '3 / 12 \u6b65',
      indeterminate: '\u4e0d\u786e\u5b9a',
      ledger: '\u6b63\u5728\u6838\u5bf9\u8d26\u672c',
    },
  en: {
      complete: (value: number | string) => `${value}% complete`,
      steps: '3 of 12 steps',
      indeterminate: 'Indeterminate',
      ledger: 'Reconciling ledger',
    },
} as const

function useP2Copy() {
  return useLocale().startsWith('zh') ? p2Copy.zh : p2Copy.en
}

const values = [0, 1, 5, 25, 60, 99, 100]

export default function ProgressLow() {
  const t = useP2Copy()
  return (
    <div data-testid="example-progress-low" style={{ display: 'grid', gap: 10, maxWidth: 260 }}>
      {values.map((value) => (
        <div key={value} style={{ display: 'grid', gap: 4 }}>
          <span style={{ fontSize: 'var(--x-font-size-xs)', color: 'var(--x-muted-foreground)' }}>
            {`${value}%`}
          </span>
          <Progress value={value} max={100} label={t.complete(value)} />
        </div>
      ))}
      <div style={{ display: 'grid', gap: 4 }}>
        <span style={{ fontSize: 'var(--x-font-size-xs)', color: 'var(--x-muted-foreground)' }}>
          {t.steps}
        </span>
        <Progress value={3} max={12} label={t.steps} />
      </div>
      <div style={{ display: 'grid', gap: 4 }}>
        <span style={{ fontSize: 'var(--x-font-size-xs)', color: 'var(--x-muted-foreground)' }}>
          {t.indeterminate}
        </span>
        <Progress label={t.ledger} />
      </div>
    </div>
  )
}
```

## 相关组件
相关组件列在组件页面上。

- [警告提示](./alert.md) — 内联状态提示，支持五种语气和可选操作。
- [骨架屏](./skeleton.md) — 内容加载期间的占位形状。
- [加载指示器](./spinner.md) — 带可访问标签的紧凑加载指示器。
- [轻提示](./toast.md) — 由 Toast.Provider 管理的瞬时通知队列。
