---
name: Alert
nameZh: 警告提示
slug: alert
category: feedback
package: "@xunserver/xui"
importPath: "@xunserver/xui/alert"
stability: stable
since: 1.0.0-rc.0
summary: 内联状态提示，支持五种语气和可选操作。
parts:
  - name: Alert.Root
    props: AlertRootProps
    element: div
  - name: Alert.Title
    props: AlertTitleProps
    element: p
  - name: Alert.Description
    props: AlertDescriptionProps
    element: p
  - name: Alert.Action
    props: AlertActionProps
    element: div
examples:
  - id: basic
    title: 基础用法
    description: 在页面内展示一条带标题和说明的状态提示。
  - id: tones
    title: 五种语气
    description: 用不同语气区分信息、成功、警告、危险和中性提示。
  - id: error
    title: 错误与操作
    description: 在危险提示中说明原因，并提供一个明确的下一步操作。
  - id: long
    title: 长文与窄容器
    description: 五种语气的长说明在窄容器中自然换行，操作不覆盖文字。
propDefaults:
  tone: neutral
a11y:
  keyboard:
    - keys: Tab
      descriptionZh: 按正常顺序聚焦提示中的操作。
  notes:
    - 紧急提示应使用合适的 live region 语义；普通说明不要抢占读屏器焦点。
theming:
  classes:
    - .x-alert
    - .x-alert-action
    - .x-alert-description
    - .x-alert-title
  dataAttributes:
    - data-tone
  cssVariables:
    - --alert-accent
    - --alert-bg
    - --alert-border
    - --alert-dialog-bg
    - --alert-dialog-border
related:
  - toast
  - progress
  - spinner
  - skeleton
contentLocale: zh-CN
whenToUse:
  - 需要在页面内持续展示状态、警告或说明，且不打断当前任务时使用。
  - 需要五种语气区分信息、成功、警告、危险和中性提示时使用。
  - 需要在提示中放一个明确操作（如重试、查看详情）时使用。
notes:
  - 短暂反馈用 Toast；需要用户确认的错误用 AlertDialog，不要用 Alert 代替。
  - Alert 是内联内容，不会自动消失；需要关闭时由应用提供关闭按钮。
  - 危险语气只用于真正需要用户注意的风险，不要用它表达普通强调。
  - 提示中的操作仍是普通可聚焦控件，不要嵌套另一个交互区域。
keywords:
  - 警告提示
  - 提示
  - 状态
propsZh:
  tone: 语义语气：信息、成功、警告、危险或中性。
---

## Overview

Alert 是页面内的状态提示，支持信息、成功、警告、危险和中性五种语气，并可附带一个操作。它不会自动消失，也不会打断当前任务。

## Usage

在表单、设置或数据区域旁持续展示说明或风险时使用 Alert；短暂反馈交给 Toast。

```tsx
import { Alert } from '@xunserver/xui'

<Alert.Root tone="warning">
  <Alert.Title>Session expiring</Alert.Title>
  <Alert.Description>Your session ends in five minutes.</Alert.Description>
</Alert.Root>
```

Server-safe: 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/alert` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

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
