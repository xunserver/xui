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

## Overview

Progress 展示确定或不确定的任务进度。省略 `value` 表示不确定进度，`label` 提供可访问名称。

## Usage

需要展示任务完成比例或活动状态时使用；不要把 Progress 当作评分或容量。

```tsx
import { Progress } from '@xunserver/xui'

<Progress value={60} max={100} label="Upload" />
```

Server-safe: 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/progress` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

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
