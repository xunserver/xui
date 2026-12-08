---
name: Progress
nameZh: 进度条
slug: progress
category: feedback
package: "@xui/react"
importPath: "@xui/react/progress"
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
propDefaults:
  max: "100"
a11y:
  keyboard:
    - keys: 不可聚焦
      descriptionZh: 进度条本身不进入 Tab 顺序。
  notes:
    - 使用 progressbar 语义，并提供 label 与当前值；不确定状态不要伪造百分比。
theming:
  classes:
    - .xui-progress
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
  - progress
  - loading
  - determinate
propsZh:
  value: 当前进度值；省略时表示不确定进度。
  max: 进度最大值。
  label: 进度的可访问名称。
---

## Overview

Progress 展示确定或不确定的任务进度。省略 `value` 表示不确定进度，`label` 提供可访问名称。

## Usage

需要展示任务完成比例或活动状态时使用；不要把 Progress 当作评分或容量。

```tsx
import { Progress } from '@xui/react'

<Progress value={60} max={100} label="Upload" />
```

Server-safe: 可以从 `@xui/react` 导入命名空间，或从 `@xui/react/progress` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## Props

### `Progress`

属性类型：`ProgressProps`。渲染为 `<progress>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `value` | 当前进度值；省略时表示不确定进度。 | `number` | — |
| `max` | 进度最大值。 | `number` | `100` |
| `label` | 进度的可访问名称。 | `string` | — |

同时接受原生 `<progress>` 属性：`value`、`max`、`className`、`children`。

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**键盘**

- **不可聚焦**：进度条本身不进入 Tab 顺序。

**语义说明**

- 使用 progressbar 语义，并提供 label 与当前值；不确定状态不要伪造百分比。

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**类名**

- `.xui-progress`

**数据属性**

- `data-state`

**CSS 变量**

- `--progress-bar`
- `--progress-track`

## Examples

### 基础用法

展示确定进度和不确定进度。

已发布源码：[`docs/examples/progress/basic.tsx`](../examples/progress/basic.tsx)。

```tsx
import { Progress } from '@xui/react'

export default function ProgressBasic() {
  return (
    <div data-testid="example-progress-basic">
      <Progress value={60} max={100} label="Upload progress" />
      <Progress label="Indeterminate progress" />
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [警告提示](./alert.md) — 内联状态提示，支持五种语气和可选操作。
- [骨架屏](./skeleton.md) — 内容加载期间的占位形状。
- [加载指示器](./spinner.md) — 带可访问标签的紧凑加载指示器。
- [轻提示](./toast.md) — 由 Toast.Provider 管理的瞬时通知队列。
