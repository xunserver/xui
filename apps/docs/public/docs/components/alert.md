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

## 概述
Alert 是页面内的状态提示，支持信息、成功、警告、危险和中性五种语气，并可附带一个操作。它不会自动消失，也不会打断当前任务。

## 用法
在表单、设置或数据区域旁持续展示说明或风险时使用 Alert；短暂反馈交给 Toast。

```tsx
import { Alert } from '@xunserver/xui'

<Alert.Root tone="warning">
  <Alert.Title>Session expiring</Alert.Title>
  <Alert.Description>Your session ends in five minutes.</Alert.Description>
</Alert.Root>
```

服务端安全（Server-safe）： 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/alert` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## 属性
### `Alert.Root`

属性类型：`AlertRootProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `tone` | 语义语气：信息、成功、警告、危险或中性。 | `'neutral' \| 'info' \| 'success' \| 'warning' \| 'danger'` | `neutral` |

同时接受原生 `<div>` 属性：`id`、`className`、`style`、`role`、`onClick`、`children`。

### `Alert.Title`

属性类型：`AlertTitleProps`。渲染为 `<p>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<p>` 属性

| 参数 | 说明 |
| --- | --- |
| `id` | 元素 id。 |
| `className` | 追加的类名。 |
| `children` | 元素子内容。 |

### `Alert.Description`

属性类型：`AlertDescriptionProps`。渲染为 `<p>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<p>` 属性

| 参数 | 说明 |
| --- | --- |
| `id` | 元素 id。 |
| `className` | 追加的类名。 |
| `children` | 元素子内容。 |

### `Alert.Action`

属性类型：`AlertActionProps`。渲染为 `<div>`。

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

- **Tab**：按正常顺序聚焦提示中的操作。

**语义说明**

- 紧急提示应使用合适的 live region 语义；普通说明不要抢占读屏器焦点。

## 主题定制
类名、数据属性和 CSS 变量由 frontmatter 生成，并对照构建后的样式表校验。

**类名**

- `.x-alert`
- `.x-alert-action`
- `.x-alert-description`
- `.x-alert-title`

**数据属性**

- `data-tone`

**CSS 变量**

- `--alert-accent`
- `--alert-bg`
- `--alert-border`
- `--alert-dialog-bg`
- `--alert-dialog-border`

## 示例
### 基础用法

在页面内展示一条带标题和说明的状态提示。

已发布源码：[`docs/examples/alert/basic.tsx`](../examples/alert/basic.tsx)。

```tsx
import { Alert, Button } from '@xunserver/xui'

export default function AlertBasic() {
  return (
    <div data-testid="example-alert-basic">
      <Alert.Root tone="warning">
        <Alert.Title>Session expiring</Alert.Title>
        <Alert.Description>Your session ends in five minutes.</Alert.Description>
        <Alert.Action>
          <Button size="sm">Stay signed in</Button>
        </Alert.Action>
      </Alert.Root>
    </div>
  )
}
```

### 五种语气

用不同语气区分信息、成功、警告、危险和中性提示。

已发布源码：[`docs/examples/alert/tones.tsx`](../examples/alert/tones.tsx)。

```tsx
import { Alert } from '@xunserver/xui'

export default function AlertTones() {
  return (
    <div data-testid="example-alert-tones" style={{ display: 'grid', gap: 8 }}>
      {(['neutral', 'info', 'success', 'warning', 'danger'] as const).map((tone) => (
        <Alert.Root key={tone} tone={tone}>
          <Alert.Title>{tone}</Alert.Title>
          <Alert.Description>The {tone} tone.</Alert.Description>
        </Alert.Root>
      ))}
    </div>
  )
}
```

### 错误与操作

在危险提示中说明原因，并提供一个明确的下一步操作。

已发布源码：[`docs/examples/alert/error.tsx`](../examples/alert/error.tsx)。

```tsx
import { Alert, Button } from '@xunserver/xui'

export default function AlertError() {
  return (
    <div data-testid="example-alert-error">
      <Alert.Root tone="danger">
        <Alert.Title>Order rejected</Alert.Title>
        <Alert.Description>
          Buying power is 1,240 short for this order. Reduce the quantity or add funds.
        </Alert.Description>
        <Alert.Action>
          <Button size="sm" variant="outline">
            Review limits
          </Button>
        </Alert.Action>
      </Alert.Root>
    </div>
  )
}
```

### 长文与窄容器

五种语气的长说明在窄容器中自然换行，操作不覆盖文字。

已发布源码：[`docs/examples/alert/long.tsx`](../examples/alert/long.tsx)。

```tsx
import { Alert, Button } from '@xunserver/xui'

import { useLocale } from '@xunserver/xui'

// Shared docs examples keep Chinese copy as escapes so English artifacts
// never embed CJK while both locales render the same components.
const p2Copy = {
  zh: {
      tones: [
        ['neutral', '\u5f53\u524d\u4f7f\u7528\u9ed8\u8ba4\u914d\u7f6e', '\u6b64\u5de5\u4f5c\u533a\u6ca1\u6709\u81ea\u5b9a\u4e49\u8986\u76d6\u9879\u3002'],
        ['info', '\u53d1\u73b0\u65b0\u7248\u672c', '\u91cd\u65b0\u52a0\u8f7d\u540e\u53ef\u4f7f\u7528\u65b0\u7684\u6267\u884c\u5f15\u64ce\u3002'],
        ['success', '\u914d\u7f6e\u5df2\u4fdd\u5b58', '\u65b0\u7684\u7b56\u7565\u8bbe\u7f6e\u5df2\u751f\u6548\u3002'],
        ['warning', '\u8fde\u63a5\u5373\u5c06\u8fc7\u671f', '\u4f1a\u8bdd\u5c06\u5728\u4e94\u5206\u949f\u540e\u7ed3\u675f\uff0c\u8bf7\u4fdd\u5b58\u5de5\u4f5c\u6216\u7ee7\u7eed\u767b\u5f55\u3002'],
        [
          'danger',
          '\u540c\u6b65\u5931\u8d25',
          '\u65e0\u6cd5\u8fde\u63a5\u884c\u60c5\u670d\u52a1\uff0c\u8bf7\u68c0\u67e5\u7f51\u7edc\u5e76\u786e\u8ba4\u4ea4\u6613\u573a\u6240\u53ef\u7528\u540e\u91cd\u8bd5\u3002',
        ],
      ],
      retry: '\u91cd\u8bd5',
    },
  en: {
      tones: [
        ['neutral', 'Using the default profile', 'There are no custom overrides for this workspace.'],
        ['info', 'Update available', 'Reload to use the new execution engine.'],
        ['success', 'Settings saved', 'The new strategy settings are active.'],
        ['warning', 'Connection expiring', 'This session ends in five minutes. Save your work or continue.'],
        [
          'danger',
          'Sync failed',
          'The market data service is unreachable. Check the network, confirm the venue is available, and retry the operation.',
        ],
      ],
      retry: 'Retry',
    },
} as const

function useP2Copy() {
  return useLocale().startsWith('zh') ? p2Copy.zh : p2Copy.en
}

export default function AlertLong() {
  const t = useP2Copy()
  return (
    <div data-testid="example-alert-long" style={{ display: 'grid', gap: 8, maxWidth: 420 }}>
      {t.tones.map(([tone, title, body]) => (
        <Alert.Root key={tone} tone={tone}>
          <Alert.Title>{title}</Alert.Title>
          <Alert.Description>{body}</Alert.Description>
          {tone === 'danger' ? (
            <Alert.Action>
              <Button size="sm" variant="outline">
                {t.retry}
              </Button>
            </Alert.Action>
          ) : null}
        </Alert.Root>
      ))}
    </div>
  )
}
```

## 相关组件
相关组件列在组件页面上。

- [进度条](./progress.md) — 确定或不确定的进度指示器。
- [骨架屏](./skeleton.md) — 内容加载期间的占位形状。
- [加载指示器](./spinner.md) — 带可访问标签的紧凑加载指示器。
- [轻提示](./toast.md) — 由 Toast.Provider 管理的瞬时通知队列。
