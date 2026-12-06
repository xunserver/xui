# XUI Phase 1–3 基线审查报告

- 审查对象：`xunserver/xui` `main@d9c7ebc`（PR #6 / #7 / #8 已合并）
- 审查方式：只读静态对照；未运行测试、未改代码、未评论 PR
- 对照依据：`docs/architecture.md`（Architecture Freeze）、三个 `2026-09-16-phase-{1,2,3}` scope、三个 implementation plan、`docs/adr/DS-001`、`docs/adr/PRIM-001`
- 快照：从 `d9c7ebc` 导出到临时目录后阅读

---

## 0. 结论摘要

Phase 1（主题/token/CSS 分层）质量扎实，DoD 基本全部有对应证据。Phase 2 的内部基建在单元/契约层面成立，但“§19 共享 overlay 原语”没有成为 Phase 3 组件的实际底座。Phase 3 五个组件的公开面、类名、状态、组合方式与 scope 大体一致，但有三类问题会在 Phase 4/5 被成倍复制：

1. 公开的 `Popover.Content` / `Dialog.Content` props 直接复制了 Radix 的 Content API，违反 ARCH-010 / §9.3（**blocker**）。
2. 复合组件命名空间对象定义在 `'use client'` 模块内，Server Component 无法解引用；RSC 夹具只验证了 Button/VisuallyHidden（**major**）。
3. Phase 2 的 Portal/Position/Focus/Dismiss/Layer/Presence/ScrollLock 原语没有任何生产组件使用，Phase 3 实际直接压在引擎高层 Dialog/Popover 上（**major**）。

另有 Field/Button 的若干契约与 a11y 缺陷（**major**）。总体判断：**先修问题，再扩张**。Phase 4 恰好会大量复用 Field、Button、Overlay，现在修成本最低。

---

## 1. 发现清单

### Blocker

#### B1. 公开 overlay props 直接暴露行为引擎 API（ARCH-010 / §9.3）

- 位置：
  - `packages/react/src/popover/popover.tsx:61-74`（`collisionPadding`、`onEscapeKeyDown`、`onPointerDownOutside`、`onFocusOutside`、`onInteractOutside`、`onOpenAutoFocus`、`onCloseAutoFocus`）
  - `packages/react/src/dialog/dialog.tsx:56-63`（同上六个回调）
  - `popover.tsx:23`、`dialog.tsx:23`（`modal?: boolean`）
- 为什么重要：这些名字、签名和语义就是 Radix 的 `Popover.Content` / `Dialog.Content` props。公开 `.d.ts` 属于产品契约（§54），因此用户会直接依赖引擎 API；一旦按 PRIM-001 替换引擎，这些 prop 就要么破坏用户代码，要么被迫在适配层长期兼容。PR #8 声称“No engine types, engine props … are public”，与实际类型不一致。
- 为什么现有测试没抓住：`tests/architecture/public-surface.test.ts:38-55` 只扫声明闭包里是否出现 `@radix-ui`、`DismissableLayer` 这类**类型名**；这些 prop 的类型是本地定义的 `Event`/`KeyboardEvent` 函数，所以扫描通过。`tests/architecture/phase-3-contract.test.ts:57-64` 也只检查公开模块没有直接 import 引擎。
- 建议修法：把引擎回调从公开类型中移除；若确实需要，定义 XUI 自己的语义（如 `onDismiss`、`onOpenAutoFocus` 可保留但必须由 XUI 命名、文档化并用 XUI 类型表达），在 `internal/overlay/*` 里适配。契约测试改为断言公开导出类型的 **prop key 集合**，而不只是 grep 类型名。`modal` 也不应出现在 Dialog 公开面（§20 明确 Dialog 是 modal task surface）。

### Major

#### M1. 复合组件命名空间无法被 Server Component 使用

- 位置：`packages/react/src/field/field.tsx:151-156`、`dialog/dialog.tsx:152-162`、`popover/popover.tsx:113-118`（命名空间对象定义在 `'use client'` 模块内）；`packages/react/README.md:160-163` 已承认；`fixtures/next-rsc/app/page.tsx:1-11` 只服务端渲染 Button/VisuallyHidden；`tests/browser/next-rsc.spec.ts:8-14` 未测复合组件。
- 为什么重要：Next/React 对 client module 的对象导出无法在 Server Component 上做属性访问（“cannot dot into a client module”）。因此 `<Field.Root>`、`<Dialog.Root>`、`<Popover.Root>` 在 Server Component 中不可用；这会在 Phase 4/5 的 Select/Tabs/Menu/Checkbox 上重复出现，并与 §52“消费者不应为修复打包而加 `'use client'`”的意图冲突。
- 建议修法：把命名空间对象移到 **server-safe 的 index 模块**（`field/index.ts`、`dialog/index.ts`、`popover/index.ts`）里构造，由各 part 的 client 引用组成；各 part 仍保持独立导出。并在 `next-rsc` 的 Server page 中真正渲染一个复合 part（如 `<Field.Root>`），把这条 DoD 变成可执行证据。

#### M2. §19 共享 overlay 原语是死代码，Phase 3 并未使用它们

- 位置：`packages/react/src/internal/overlay/modal.tsx:5`、`floating.tsx:5` 直接使用 `EngineDialog` / `EnginePopover`；`internal/overlay/{portal,position,focus,dismiss,layer,presence,scroll-lock}.tsx` 只被 `internal/overlay/index.ts` 再导出，没有任何组件 import；`packages/react/README.md:111-112` 与 Phase 3 scope 均声称 Popover 使用这些适配器。
- 为什么重要：架构 §3/§19 的 “XUI Infrastructure → XUI Components” 分层没有落地；公开组件直接依赖引擎高层组件，引擎替换面比 ADR 描述更大；“Phase 3 验证了 portal/position/dismiss/presence/focus”这条结论实际验证的是 Radix 的 Dialog/Popover。共享原语也没有行为测试，只有模块加载测试。
- 建议修法：二选一并写进 ADR/scope：
  1. 用共享原语实现 `FloatingOverlay` / `ModalOverlay`，让公开组件真正落在 §19 层上；或
  2. 明确接受“引擎高层集成是唯一底座”，删除未使用的原语（或降级为测试工具），并修正 README/DoD 的表述。

#### M3. `invalid` 为 true 但没有 `Field.Error` 时，`aria-describedby` 指向不存在的 id

- 位置：`packages/react/src/input/input.tsx:35-41`（`invalid ? field?.errorId : undefined` 无条件加入）；`field/field.tsx:132-137`（`Field.Error` 只在被渲染时才存在）。
- 为什么重要：`<Field.Root invalid><Input /></Field.Root>` 是合法且常见的用法，此时 input 的 `aria-describedby` 是一个悬空 id；与 description 已经做了注册/存在性检查不同，error 没有。
- 建议修法：像 `registerDescription` 一样注册 error 的出现；或在 `Field.Root` 用显式的 error 存在性状态（而不是 `invalid`）决定是否把 `errorId` 放进 `aria-describedby`。补一条“invalid 但无 Error”的测试。

#### M4. `Input` 显式 `id` 覆盖后，`Field.Label` 的 `htmlFor` 失联

- 位置：`packages/react/src/field/field.tsx:97-103`（`htmlFor={htmlFor ?? field.controlId}`）；`input/input.tsx:29`（`resolvedId = id ?? field?.controlId`）；`tests/components/field.test.tsx:82-102` 只断言 input id，未断言 label。
- 为什么重要：`<Field.Root><Field.Label>Email</Field.Label><Input id="custom" /></Field.Root>` 会得到 `label[for=":r1:-control"]` 与 `input#custom`，label 不再关联控件。这是公开 API 允许的操作，且属于点击 label 无法聚焦输入的直接可感知 bug。
- 建议修法：由 Field 跟踪控件的实际 id（注册机制），或明确禁止 `Input` 覆盖 id 并在类型/文档中说明；补 label 关联测试。

#### M5. `Field.Description` 的关联依赖 effect，SSR 首屏缺少 `aria-describedby`

- 位置：`packages/react/src/field/field.tsx:43-47`、`:116`（`useEffect` 注册 description）；`input/input.tsx:35-41`；`tests/browser/next-rsc.spec.ts:8-14` 未断言 describedby。
- 为什么重要：服务端渲染时 effect 不执行，`hasDescription` 为 false，SSR HTML 的 input 没有 `aria-describedby`；水合后才补上。这与“SSR/hydration 已验证”的 DoD 证据不匹配，也是可访问性缺口（读屏在首屏/无 JS 时拿不到描述）。
- 建议修法：要么把 description/error 的关联改为不依赖客户端状态的显式契约（例如 `Field.Root` 接受描述并由它统一下发 id），要么明确记录“描述关联在水合后生效”并加 SSR 断言防止回归。

#### M6. `Field.Root` 的 `id` 被当作 control id，而不是根元素 id

- 位置：`packages/react/src/field/field.tsx:18-23`、`:36-39`、`:76-83`。
- 为什么重要：`FieldRootProps extends ComponentPropsWithoutRef<'div'>`，但 `id` 被解构后从未落到根 div 上，而是成为 `controlId`。这与 native `id` 语义冲突（ARCH-008），也容易造成 id 冲突；README 未记录这一行为（只在内部 implementation plan 里写了“the control id base”）。
- 建议修法：改名为 `controlId`（或 `htmlFor` 基名）并文档化；若保留 `id`，应同时把它应用到根 div 并说明二者关系。

#### M7. `Button` 在 `render` 路径下 `disabled` 不阻止激活

- 位置：`packages/react/src/button/button.tsx:65-72`（render 分支只设 `aria-disabled`/`data-disabled`）。
- 为什么重要：`<Button render={<a href="/x" />} disabled>` 仍然可点击、可回车导航；视觉上变灰但行为未禁用。`aria-disabled` 只是语义提示，不会阻止交互。native 分支行为正确（真 `disabled`），两条路径不一致。
- 建议修法：在 render 路径复用 loading 的激活拦截（capture + keydown），并考虑 `tabIndex={-1}`；补 `render` + `disabled` 的单元/浏览器测试。

#### M8. `Button` 的 ref 类型固定为 `HTMLButtonElement`，与 `render={<a/>}` 冲突

- 位置：`packages/react/src/button/button.tsx:26`（`forwardRef<HTMLButtonElement, ButtonProps>`）；`tests/consumer/public-api.tsx:14` 没有 ref 用例；`tests/components/button.test.tsx:76-100` 用运行时对象绕过类型。
- 为什么重要：组合 API 是 Phase 3 的核心卖点，但 `<Button render={<a href="/x" />} ref={anchorRef}>` 在消费者侧是类型错误。`render` 可以渲染任意元素，ref 类型却只允许 button。
- 建议修法：把公开 ref 类型收敛为 `Ref<HTMLElement>`，或用泛型/多态签名；在 consumer typecheck 里加一个 anchor ref 的正例。

#### M9. CSS 层级顺序依赖导入顺序，常见顺序会反转优先级

- 位置：`packages/react/src/styles.css:10`；`packages/react/README.md:12-19`；`packages/theme/README.md:5-15`；`tests/architecture/css-layers.test.ts:43-49` 只检查夹具里的顺序。
- 为什么重要：`@layer` 顺序由**第一次声明**决定。若消费者先 `@import "tailwindcss"`（Tailwind v4 最常见写法），Tailwind 的 `utilities` 已注册，随后 XUI 的 `xui.components` 会被追加到 `utilities` 之后，导致 XUI 默认样式反过来压过 Tailwind utilities，直接违反 §8.4“utilities naturally override XUI defaults”。目前完全依赖文档约定，且失败是静默的。
- 建议修法：把导入顺序变成强约束（文档显著位置 + 可选构建期检测/警告），或调整分层方案使优先级不依赖导入顺序；至少加一个“Tailwind 先导入”的负向测试来记录预期行为。

### Minor

- **m1. 嵌套 Dialog 的 backdrop 层级**：`styles.css:239`（overlay z-index 40）与 `:249`（content z-index 50）导致子 Dialog 的 overlay 永远在父 Dialog content 之下，父内容不会被压暗。建议改为按层分配的 z-index，或不写死 z-index 而依赖 portal 顺序。
- **m2. 文档化的 `data-state` / `data-side` / `data-align` 是引擎产出的**：`README.md:117,150` 将其列为公开状态，但 XUI 不自己发这些属性；`components.spec.ts:72` 只测了 `data-side`，`data-state` 没有断言。要么由 XUI 显式输出，要么在契约中标注为非稳定，避免引擎替换时破坏 §55。
- **m3. 测试缺口**：没有自动化 a11y 扫描（§56 要求“automated checks plus explicit assertions”）；没有 `Button` loading/disabled + `render` 的行为测试；没有 `data-state` 断言；没有 Dialog 外部点击关闭测试（README 声称 outside press）；没有复合组件的 Server Component 测试。建议至少补前两项和 M3/M4/M7 的回归测试。
- **m4. 构建/测试的隐式前置**：`tests/architecture/public-surface.test.ts:39-42` 读取 `packages/react/dist/index.d.ts`，单独跑 `pnpm test` 需要先 build；`packages/react/package.json:46` 的包级 `build` 不执行 `scripts/copy-css.mjs`，只跑包级 build 会缺 `dist/styles.css`。建议根脚本统一，或包级 build 直接包含 copy-css。
- **m5. 多个 `Field.Description` 的注册状态是布尔值**：`field.tsx:43-47`，卸载其中一个会把 `hasDescription` 置 false，即使另一个仍存在。建议改为计数。
- **m6. `Button` 会丢弃消费者的 `aria-busy` / `data-loading`**：`button.tsx:46-48` 在非 loading 时显式写入 `undefined`；loading 时也会丢掉消费者的 `onClickCapture`。建议只在需要时覆盖，或组合而非替换。
- **m7. Popover content 是普通 div，README 却示例用 `aria-label`**：无 role 的 div 上的 `aria-label` 在部分 AT 中不会被暴露。建议文档给出 `role` 指引或提供默认语义。

---

## 2. 需求符合性核对

### Phase 1（Design Foundation）— 基本通过

| Scope 要求 | 结论 |
| --- | --- |
| reference / semantic / domain token 三层 | 通过（`tokens.css` / `trading-*.css`） |
| trading-dark 默认、trading-light opt-in、嵌套作用域 | 通过（CSS 级联，浏览器测试） |
| compact/default/comfortable + xs/sm/md/lg | 通过 |
| typography / motion token | 通过 |
| CSS layers、无 `!important`、无全局 reset | 通过（仅 M9 的导入顺序风险） |
| `@xui/tailwind` 命名空间桥、无通用名 | 通过 |
| 四个夹具 + packed CSS | 通过 |
| 无 React 组件、无 component-local 变量 | 通过 |

### Phase 2（Internal Infrastructure）— 基本通过，但分层证据偏弱

| Scope 要求 | 结论 |
| --- | --- |
| 仅公开 `VisuallyHidden` | 通过 |
| `render` 组合 + mergeProps/mergeRefs + 受控状态 | 通过（单测） |
| 引擎适配器唯一入口、无算法实现 | 通过（contract test） |
| §19 Portal/Position/Focus/Dismiss/Presence/Layer/ScrollLock | 文件存在、可加载，但未被生产组件使用（M2），行为覆盖不足 |
| 允许的 Context 主题、无视觉 token | 通过 |
| 不导出 as/asChild/component、不发布内部包 | 通过 |

### Phase 3（First Validation Components）— 功能通过，契约未达 freeze 标准

| Scope 要求 | 结论 |
| --- | --- |
| 仅五个组件、Dialog 九件套、Field 四件套 | 通过 |
| Button 变体/尺寸/loading/type=button/render | 功能通过；`disabled`+render（M7）、ref 类型（M8） |
| Input 原生 API、无 label/error/prefix/suffix | 通过 |
| Field 拥有 label/description/error/ID/ARIA | 部分：M3/M4/M5/M6 |
| Popover 使用 Phase 2 portal/position/dismiss/presence/focus | **未满足**（M2） |
| Dialog Title a11y、focus trap/restore、scroll lock、嵌套层 | 通过（浏览器测试） |
| 组件局部变量映射语义 token | 通过 |
| 结构类 + data-* 状态 | 通过，但 `data-state` 为引擎产出且未测（m2） |
| 子路径导出、无通配内部路径 | 通过 |
| RSC/client 边界 | 部分：复合命名空间不可服务端使用（M1） |
| 四夹具、packed artifact、a11y 断言 | 大体通过；a11y 扫描与若干 SSR/复合场景缺失（m3） |

---

## 3. ARCH-001–020 核对

| ID | 结论 | 说明 |
| --- | --- | --- |
| ARCH-001 | 通过 | 无 buy/sell 等业务语义，consumer 类型负例覆盖 |
| ARCH-002 | 通过 | trading 只在 theme |
| ARCH-003 | 通过 | `@xui/tailwind` 可选、无依赖 |
| ARCH-004 | 通过 | 组件 CSS 预编译 |
| ARCH-005 | 通过 | semantic token 为公开契约 |
| ARCH-006 | 通过 | CSS 变量 + cascade；导入顺序风险见 M9 |
| ARCH-007 | 通过 | context 无视觉 token |
| ARCH-008 | 部分 | Input 原生；`Field.Root id` 语义被改写（M6） |
| ARCH-009 | 通过 | 无自实现交互算法 |
| ARCH-010 | **不通过** | 公开 overlay props 复制引擎 API（B1） |
| ARCH-011 | 通过 | open/value/checked/pressed 词汇一致 |
| ARCH-012 | 通过 | 无 Box/Stack/Flex DSL |
| ARCH-013 | 通过 | 无 blanket memoization |
| ARCH-014 | 通过 | 无表单/数据职责 |
| ARCH-015 | 部分 | 文档化的 `data-state` 等由引擎产出（m2） |
| ARCH-016 | 通过 | 无 docking |
| ARCH-017 | 通过 | DataGrid 独立 stub |
| ARCH-018 | 通过 | 无实时 store |
| ARCH-019 | 部分 | 有键盘/ARIA 断言；M3/M4/M5 是可访问性缺陷 |
| ARCH-020 | 部分 | 证据齐全度高；但 M2 的“共享原语验证”与 PR 表述不一致 |

---

## 4. 测试质量评估

**做得好的部分**

- 架构契约测试覆盖面广：包图、导出图、CSS 分层、token 完整性、对比度、domain token 隔离、changeset/CI、consumer 类型负例、packed artifact。
- 浏览器测试跑在四个夹具上，覆盖 focus trap/restore、Escape、嵌套 overlay、scroll lock、portal、主题/密度、Tailwind 覆盖、no-tailwind 绘制。
- packed artifact 测试真正安装 tarball 并 import，不只测 workspace。

**主要缺口**

1. 契约测试偏字符串扫描：`public-surface` 抓不到“引擎 prop 名”（B1），`phase-3-contract` 只查公开模块的直接 import。
2. 没有自动化 a11y 扫描（axe/pa11y），与 §56 “automated checks plus explicit assertions” 不完全一致。
3. SSR 断言不足：`next-rsc.spec.ts` 只查 class 存在，未断言 `aria-describedby`（M5 会漏过），也没有在 Server Component 中渲染复合组件（M1）。
4. 组件单测偏实现细节：Dialog 只测导出形状；Popover 只测关闭态；Button 未测 loading/disabled + render。
5. 若干文档承诺无测试：outside press、`data-state`、`modal={false}` 的后果。

---

## 5. 建议修复顺序

1. **B1（引擎 props 外泄）**：先冻结公开 prop 面，再加“导出类型 prop key 集合”契约测试。这是唯一会阻止扩张的问题。
2. **M1（复合组件 RSC）**：在 `field/dialog/popover` 的 index 层构造命名空间，并在 next-rsc Server page 真正渲染；这决定 Phase 4/5 所有复合组件的打包形态。
3. **M2（共享 overlay 层）**：决定“原语实现”还是“高层集成”并写进 ADR；不要让死代码继续被 README 宣称。
4. **M3–M8**：作为 Phase 3 的小型修正 PR（Field a11y/ID、Button disabled/ref）。
5. **M9 + minors**：可进入 Phase 8 hardening，但 M9 建议尽早补文档/检测，因为它是静默失败。

---

## 6. 总体结论

**先修问题，暂缓目录扩张。**

Phase 1 可以作为稳定基线；Phase 2 的内部机制（render/merge/state/context）可用，但 §19 共享层目前是名义上的；Phase 3 的组件功能与视觉契约完成度高，公开 API 的“干净度”尚未达到 Architecture Freeze 要求的水平。B1 与 M1、M2 都具有“复制扩散”性质：Phase 4 的 Checkbox/Select/Combobox、Phase 5 的 Menu/Tabs/AlertDialog 会立刻继承同样的模式。建议在进入 Phase 4 前先完成 B1 与 M1/M2 的决策与修正；M3–M8 可与 Phase 4 并行修，但不应晚于 Phase 4 合并。
