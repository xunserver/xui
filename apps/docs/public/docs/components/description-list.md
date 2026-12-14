---
name: DescriptionList
nameZh: 描述列表
slug: description-list
category: display
package: "@xunserver/xui"
importPath: "@xunserver/xui/description-list"
stability: stable
since: 1.0.0-rc.0
summary: 语义化的术语与描述配对列表。
parts:
  - name: DescriptionList.Root
    props: DescriptionListRootProps
    element: dl
  - name: DescriptionList.Term
    props: DescriptionListTermProps
    element: dt
  - name: DescriptionList.Description
    props: DescriptionListDescriptionProps
    element: dd
examples:
  - id: basic
    title: 基础用法
    description: 展示一组术语与描述配对的只读信息。
  - id: detail
    title: 详情键值
    description: 八组详情，包含 Badge、Kbd、链接、长 ID 和空值。
propDefaults: {}
a11y:
  keyboard:
    - keys: Not focusable
      descriptionZh: 描述列表本身不进入 Tab 顺序。
  notes:
    - 使用原生 dl/dt/dd 结构，让读屏器正确关联术语与描述。
theming:
  classes:
    - .x-description-list
    - .x-description-list-description
    - .x-description-list-term
  dataAttributes: []
  cssVariables:
    - --description-list-term-fg
related:
  - badge
  - avatar
  - card
  - kbd
contentLocale: zh-CN
whenToUse:
  - 需要展示只读的术语与值配对（如订单摘要、账户信息）时使用。
  - 需要语义化的 dl/dt/dd 结构而不是表格时使用。
  - 需要在详情面板或卡片中排列多组键值时使用。
notes:
  - DescriptionList 是只读展示，不承载输入或编辑。
  - 需要可排序、可比较的多列数据时用 Table；需要批量数据时用 DataGrid。
  - 术语与描述必须一一对应，不要用空 dd 占位。
  - term 使用 12px muted foreground，description 使用 13px foreground；值可以组合 Badge、Kbd 和链接。
  - 宽详情区保持两列对齐，窄区自然堆叠；布局仍由外部容器控制，不要把 DescriptionList 当作网格系统。
keywords:
  - 描述列表
  - 键值
  - 详情
---

## 概述
DescriptionList 用语义化的 `dl`、`dt`、`dd` 展示只读的术语与描述配对。term 为 12px muted foreground，description 为 13px foreground；宽区两列对齐，窄区自然堆叠，适合订单摘要、账户信息等键值场景。

## 用法
需要只读的键值展示时使用；可排序、可比较的多列数据用 Table。

```tsx
import { DescriptionList } from '@xunserver/xui'

<DescriptionList.Root>
  <DescriptionList.Term>Symbol</DescriptionList.Term>
  <DescriptionList.Description>AAPL</DescriptionList.Description>
</DescriptionList.Root>
```

服务端安全（Server-safe）： 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/description-list` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## 属性
### `DescriptionList.Root`

属性类型：`DescriptionListRootProps`。渲染为 `<dl>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<dl>` 属性

| 参数 | 说明 |
| --- | --- |
| `className` | 追加的类名。 |
| `children` | 元素子内容。 |

### `DescriptionList.Term`

属性类型：`DescriptionListTermProps`。渲染为 `<dt>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<dt>` 属性

| 参数 | 说明 |
| --- | --- |
| `className` | 追加的类名。 |
| `children` | 元素子内容。 |

### `DescriptionList.Description`

属性类型：`DescriptionListDescriptionProps`。渲染为 `<dd>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<dd>` 属性

| 参数 | 说明 |
| --- | --- |
| `className` | 追加的类名。 |
| `children` | 元素子内容。 |

## 无障碍
键盘与辅助技术说明由本片段 frontmatter 生成，并渲染在组件页面上。

**键盘**

- **Not focusable**：描述列表本身不进入 Tab 顺序。

**语义说明**

- 使用原生 dl/dt/dd 结构，让读屏器正确关联术语与描述。

## 主题定制
类名、数据属性和 CSS 变量由 frontmatter 生成，并对照构建后的样式表校验。

**类名**

- `.x-description-list`
- `.x-description-list-description`
- `.x-description-list-term`

**数据属性**

_None._

**CSS 变量**

- `--description-list-term-fg`

## 示例
### 基础用法

展示一组术语与描述配对的只读信息。

已发布源码：[`docs/examples/description-list/basic.tsx`](../examples/description-list/basic.tsx)。

```tsx
import { DescriptionList } from '@xunserver/xui'

export default function DescriptionListBasic() {
  return (
    <div data-testid="example-description-list-basic">
      <DescriptionList.Root>
        <DescriptionList.Term>Symbol</DescriptionList.Term>
        <DescriptionList.Description>AAPL</DescriptionList.Description>
        <DescriptionList.Term>Quantity</DescriptionList.Term>
        <DescriptionList.Description>10</DescriptionList.Description>
      </DescriptionList.Root>
    </div>
  )
}
```

### 详情键值

八组详情，包含 Badge、Kbd、链接、长 ID 和空值。

已发布源码：[`docs/examples/description-list/detail.tsx`](../examples/description-list/detail.tsx)。

```tsx
import { Badge, DescriptionList, Kbd } from '@xunserver/xui'

export default function DescriptionListDetail() {
  return (
    <div data-testid="example-description-list-detail">
      <DescriptionList.Root>
        <DescriptionList.Term>Strategy</DescriptionList.Term>
        <DescriptionList.Description>
          <a href="#components">Mean reversion</a>
        </DescriptionList.Description>
        <DescriptionList.Term>Strategy ID</DescriptionList.Term>
        <DescriptionList.Description>
          STR-001-8F3A9C1E7B2D4F6A8C0E2B4D6F8A0C2E
        </DescriptionList.Description>
        <DescriptionList.Term>Status</DescriptionList.Term>
        <DescriptionList.Description>
          <Badge tone="success">Running</Badge>
        </DescriptionList.Description>
        <DescriptionList.Term>Created</DescriptionList.Term>
        <DescriptionList.Description>2026-12-01 09:30</DescriptionList.Description>
        <DescriptionList.Term>Updated</DescriptionList.Term>
        <DescriptionList.Description>2026-12-14 13:45</DescriptionList.Description>
        <DescriptionList.Term>Frequency</DescriptionList.Term>
        <DescriptionList.Description>
          <Kbd>⌘</Kbd> + <Kbd>K</Kbd>
        </DescriptionList.Description>
        <DescriptionList.Term>Version</DescriptionList.Term>
        <DescriptionList.Description>3.4.0</DescriptionList.Description>
        <DescriptionList.Term>Notes</DescriptionList.Term>
        <DescriptionList.Description>—</DescriptionList.Description>
      </DescriptionList.Root>
    </div>
  )
}
```

## 相关组件
相关组件列在组件页面上。

- [头像](./avatar.md) — 用户头像，支持首字母回退、三种尺寸和两种形状。
- [徽标](./badge.md) — 紧凑的状态标签，支持五种语气。
- [卡片](./card.md) — 由页眉、标题、描述、内容和页脚组成的表面容器。
- [键盘按键](./kbd.md) — 使用等宽字体呈现的键盘按键标签。
