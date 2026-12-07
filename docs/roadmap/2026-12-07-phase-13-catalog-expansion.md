# XUI Phase 13 组件目录扩展路线图

- 日期：2026-12-07
- 基线：`e48557c`，Phase 7 已验收，DataGrid Beta 独立管理。
- 状态：需求提案。优先级表示投入顺序，每波启动与发布均由对应 ADR 和验收决定。
- ADR 进展（2026-12-07，Proposed）：W1 日期与自由输入值契约见 [COMP-002](../adr/COMP-002-date-and-free-input-value-contract.md)；G1 编辑、范围选择与剪贴板见 [DATA-001](../adr/DATA-001-datagrid-editing-and-clipboard.md)。

## 1. 基线与范围

以 [实际根导出](../../packages/react/src/index.ts)、[包导出表](../../packages/react/package.json) 和 [Phase 7 验收](../reviews/2026-12-07-phase-7-acceptance.md) 为准。Core 45 按公共组件族计数，共 44 个组件子路径，加根入口的 VisuallyHidden。Radio 属于 RadioGroup，复合组件的部件随其组件族计数。包的 47 个 export keys 还包括根、CSS 和 package.json。

| 类别 | 已提供 |
| --- | --- |
| 操作（5） | Button、IconButton、ButtonGroup、Toggle、ToggleGroup |
| 表单与选择（11） | Field、Input、Textarea、InputGroup、NumberField、NativeSelect、Select、Combobox、Checkbox、RadioGroup（含 Radio）、Switch |
| 浮层（7） | Tooltip、Popover、DropdownMenu、ContextMenu、Dialog、AlertDialog、Drawer |
| 导航（5） | Tabs、Accordion、Collapsible、Breadcrumb、Pagination |
| 反馈（6） | Alert、Toast、Progress、Spinner、Skeleton、EmptyState |
| 展示（6） | Badge、Avatar、Card、Kbd、Separator、DescriptionList |
| 桌面布局（3） | Toolbar、Panel、Resizable |
| 数据与可访问性（2） | Table、VisuallyHidden |

[冻结架构](../architecture.md) §18.4 延后 MultiSelect、TagInput、Creatable、Freeform、VirtualizedCombobox。§23 将其中前两项与日期、树、编辑器、上传、命令、颜色、预览、导航及引导列为 v1 Core 延后或独立能力。§28 定义的 DataGrid Beta 已有固定行高与行虚拟化、排序、行选择、列宽/可见性/顺序/固定、粘性表头、键盘导航、受控状态和手动/服务端操作集成。当前网格还提供逐单元格实时订阅，见 GRID-001。编辑、范围、剪贴板、分组、树形行和双轴测量均需另行批准。Table 继续提供语义化 HTML 表格。Docking、浮动/弹出窗口和 Workspace 由独立架构治理；表单状态管理、路由、取数、应用状态、图表和交易业务仍按 §23 排除。

## 2. 官方目录调研与桌面缺口

对照范围为调研时的官方 React 目录及其链接文档。目录中的示例、源码配方、扩展包和商业能力分别记录。

| 目录 | 对照结论 |
| --- | --- |
| Ant Design | 发布 DatePicker、Calendar、TimePicker、Tree、TreeSelect、ColorPicker、Upload、Tour。Select 以 multiple/tags 模式和长列表能力覆盖多选及部分自由输入。Table 有编辑示例、树形数据与虚拟表格，可观察交互，产品级网格语义仍须独立验证。Cascader、Transfer、Mentions、Splitter 也体现桌面工作流需求。[组件目录](https://ant.design/components/overview/) · [Select](https://ant.design/components/select/) · [Table](https://ant.design/components/table/) |
| Material UI 与 MUI X | Material UI Autocomplete 有 multiple、freeSolo、可创建及虚拟化示例。MUI X 的日期/时间选择器和基本树交互在 Community，范围选择器、树重排/懒加载/虚拟化是 Pro。Data Grid Community 提供编辑、虚拟化和动态行高；树形数据是 Pro，单元格范围选择、粘贴及分组聚合是 Premium，基础复制应单独比较。自动行高与列虚拟化并用可能导致横向滚动时行高变化。[Material UI 目录](https://mui.com/material-ui/all-components/) · [Autocomplete](https://mui.com/material-ui/react-autocomplete/) · [日期/时间](https://mui.com/x/react-date-pickers/) · [Tree View](https://mui.com/x/react-tree-view/) · [Data Grid tiers](https://mui.com/x/react-data-grid/) · [Tree data](https://mui.com/x/react-data-grid/tree-data/) · [Cell selection](https://mui.com/x/react-data-grid/cell-selection/) · [Clipboard](https://mui.com/x/react-data-grid/clipboard/) · [Row height](https://mui.com/x/react-data-grid/row-height/) |
| Chakra UI | 目录提供 Date Picker、Calendar、Tree View、Combobox、Tags Input、Color Picker、File Upload、Command 和 Hover Card。Rich Text Editor 是由 CLI 安装的 Tiptap 源码片段。关联的 Ark UI 提供 headless Tour，应单独计入引擎比较。[组件目录](https://chakra-ui.com/docs/components/concepts/overview) · [Command](https://chakra-ui.com/docs/components/command) · [编辑器片段](https://chakra-ui.com/docs/components/rich-text-editor) · [Ark UI Tour](https://ark-ui.com/docs/components/tour) |
| shadcn/ui 与 Radix | shadcn/ui 提供可复制的 Calendar、Combobox、Command、Hover Card、Navigation Menu、Menubar。Date Picker 是 Calendar 与 Popover 的组合，Data Table 是 Table 与 TanStack Table 的配方。Radix Primitives 发布 Hover Card、Navigation Menu、Menubar 等无样式行为原语。shadcn/ui 提供 Base UI 与 Radix 变体，部分条目还提供 React Aria 变体，选型时需明确实际依赖。[shadcn/ui 目录](https://ui.shadcn.com/docs/components) · [Date Picker](https://ui.shadcn.com/docs/components/date-picker) · [Command](https://ui.shadcn.com/docs/components/command) · [Data Table](https://ui.shadcn.com/docs/components/data-table) · [Radix Primitives 目录](https://www.radix-ui.com/primitives/docs/overview/introduction) |
| Mantine | Core 有 MultiSelect、TagsInput、Tree、TreeSelect、ColorPicker、HoverCard、Menubar、Tour，另有 ScrollArea、Cascader、Mentions 和 OverflowList。日期/时间在 Dates 扩展，Dropzone、Spotlight、Tiptap 也各有扩展包。[Core 目录](https://mantine.dev/core/button/) · [TreeSelect](https://mantine.dev/core/tree-select/) · [Tour](https://mantine.dev/core/tour/) · [Dates 目录](https://mantine.dev/dates/getting-started/) · [Dropzone](https://mantine.dev/x/dropzone/) · [Spotlight](https://mantine.dev/x/spotlight/) · [Tiptap](https://mantine.dev/x/tiptap/) |

延后清单之外，桌面应用还面临以下缺口。各项评级用于筛选后续需求，当前波次只含下表明确纳入的范围。

| 缺口 | 优先级、产品建议与 ADR 入口 |
| --- | --- |
| 应用级快捷键冲突、可发现性、焦点恢复 | P0。命令面板验证单一可配置快捷键、冲突让位和回焦；跨窗口快捷键注册与持久化待独立需求。由 OVERLAY 命令 ADR 决定。 |
| 窄面板工具栏溢出、长列表滚动区、树中重排 | P1 候选。先用 Toolbar、DropdownMenu、原生滚动和 Tree 快捷操作写配方。若键盘访问或持久化布局出现可复现缺口，再分别以 LAYOUT/PRIM ADR 评估 OverflowList、ScrollArea 或拖放引擎，并优先复用 surface、focus 与间距。 |
| 级联选择、穿梭列表、行内编辑、Mentions、Slider、Segmented Control | P2 候选。先验证 TreeSelect、双列表配方、应用内 Field/Popover 和 ToggleGroup 能否覆盖真实场景。需新增公共行为时提交 SELECT/FORM/CHOICE ADR，复用控件尺寸、选中态与焦点角色，比较原生控件、现有 Radix/Ariakit 与专用引擎的键盘成本。 |
| 网格筛选、明细行、撤销/重做、导出和枢轴 | 筛选 P1 候选，其余 P2。先由调用方提供服务端筛选与导出配方；以编辑失败与批量操作记录评估撤销需求。新增网格语义须走 GRID ADR，复用行、表头和状态角色，比较现有模型与 TanStack Table，并独立测实时更新成本。[MUI X 功能目录](https://mui.com/x/react-data-grid/) |
| 工作区停靠、浮窗与跨窗口状态 | P2 独立架构议题。优先 Panel/Resizable/Tabs 配方并收集真实多窗口案例。重新纳入须 ARCH/LAYOUT ADR，比较原生窗口和独立工作区引擎的焦点、主题同步与生命周期成本。 |

## 3. 优先级、依赖与产品决策

**P0** 解锁高频桌面录入、检索与键盘工作流，且可复用现有 Core 行为。**P1** 解锁已知规模、层级或导航场景，依赖 P0 语义或额外的无障碍与性能证据。**P2** 等待明确采用方、包归属或组合风险证据。W1 → W2 → W3 是能力依赖顺序。网格 G1 → G2 可与 Core 并行。每行 ADR 是 §63 所需的新建或修订议题，同族可合并，但须逐项记录决策。

令牌列描述可复用的语义角色而非新增变量。共同底座采用现有 foreground、surface/raised/sunken、muted、border、primary、focus-ring、control-height、radius、shadow 和语义状态，沿用 CSS 层与 density。候选新角色只有在公司主题和两套内置主题证明现有角色无法表达含义时才进入 DS ADR。所有依赖候选仅供评估。

### W1 · P0 日期和集合输入

| 项目与产品建议 | §63 ADR、选型与代价 | 令牌复用与候选 |
| --- | --- | --- |
| Calendar。先提供独立的单日选择与月导航，供 DatePicker 复用。明确日历日期与瞬间值的边界，范围、日程和多日历系统按采用证据扩展。 | 新 COMP/FORM 日期 ADR。比较 React Aria 的完整日期与无障碍能力和 React DayPicker 的日历网格能力；后者需验证与输入及本地化的组合成本。 | surface、primary、muted、focus-ring、control-height；选中和当天可叠加，先验证边框与文字区分。 |
| DatePicker。先支持单日键入、弹层选择、清除、min/max 和禁用日期。建议采用与时区无关的民用日期，明确部分输入、错误和提交时机。 | 同一日期 ADR 单独决策值与表单语义。比较 React Aria 的日期字段/日历组合与已有 Field/Popover + DayPicker，权衡解析、焦点和体积。 | Field 边框、danger、focus-ring、raised、shadow-floating；共用 Calendar 状态。 |
| TimePicker。与日期值独立，先支持时/分、12/24 小时、本地化与步长；时区转换和日期时间联合选择留待需求。 | 同一日期 ADR 记录时间约束。比较原生 time（体积低、桌面外观与键盘由浏览器控制）与 React Aria TimeField（分段交互统一、集成更重）。 | 控件高度、focus-ring、danger、muted；优先复用 Field 和日期弹层。 |
| MultiSelect。支持受控多值、过滤、逐项删除和表单提交，保留已选值并区分输入文字；验证窄面板溢出。 | 修订 PRIM-003 并新增 SELECT 多值决策。先试 Ariakit 多值与现有交互兼容性，比较 React Aria 组合的集合与焦点成本。 | Field、Combobox 选中态、Badge 视觉角色与删除焦点；先比较换行和汇总两种密度表现。 |
| TagInput。独立的字符串列表场景，建议显式提交、去重规则可预期、回退删除和粘贴分隔策略有文档。 | SELECT/FORM 多值 ADR。比较原生文本输入加可访问删除控件与集合引擎，优先简单场景复用 Field。 | 与 MultiSelect 共用标签表面、边框、焦点和错误角色。 |
| Creatable。建议作为集合选择的可选能力，应用决定创建成功、失败与返回标识。先验证与 MultiSelect 的重复提交、异步失败和重试。 | 修订 PRIM-003，SELECT ADR 记录创建与选择的区别。比较 Ariakit 下的显式创建选项与 Downshift，后者需另行验证浮层。 | 选项表面、primary、danger、muted、Progress。 |
| Freeform。建议作为单值 Combobox 模式，区分已选选项和任意字符串，明确失焦、Enter、Escape 和清除。 | 修订 PRIM-003，SELECT ADR 记录自由文本提交与现有选值的兼容性。先复用 Ariakit，比较 Native Input + datalist 在可控外观及提示方面的局限。 | 复用 Field 和 Combobox，错误和建议区分沿用现有角色。 |

### W2 · P0 命令与 P1 层级、规模、桌面导航

| 优先级和产品建议 | §63 ADR、选型与代价 | 令牌复用与候选 |
| --- | --- | --- |
| P0 CommandPalette。在 W1 输入边界确定后可独立交付。应用提供命令、分组、权限和执行结果；支持搜索、键盘执行、空状态，防止全局快捷键覆盖编辑场景。 | 新 OVERLAY/PRIM 命令 ADR。比较 Dialog + Ariakit 与 cmdk。前者复用焦点/输入约束，后者自带命令交互但增加依赖并需验证冲突。 | Dialog、Combobox、Kbd、EmptyState、focus-ring、shadow-modal。 |
| P1 Tree。先交付受控展开、单选和稳定节点标识。懒加载、勾选传播和多选在采用前明确失败态和父子选择语义。 | 新 PRIM/COMP 层级 ADR。比较 React Aria Tree 与 Ark UI Tree View 的焦点、键盘和受控加载；复用 Collapsible 的外观，评估其缺少集合导航的成本。 | surface、muted、primary、focus-ring、密度高度；层级缩进优先复用间距。 |
| P1 TreeSelect。依赖 Tree 和 W1 的选择语义。先做单选、可搜索并保留祖先路径，之后才考虑多选和级联。 | 同一层级 ADR 加 SELECT 决策。比较复用已验证的 Tree/Combobox 与 Ark/Cascader 类方案，重点验证树弹层与输入的键盘接管。 | Tree 与 Combobox 角色、raised、shadow-floating、Field 错误角色。 |
| P1 VirtualizedCombobox。建议作为 Combobox 的可选大集合能力，依赖现有选择契约。过滤和数据获取由应用提供。 | 修订 PRIM-003，新增 SELECT 性能决策。比较 TanStack Virtual、React Aria Virtualizer 与应用侧虚拟化配方；新增 Core 依赖须有收益及打包证据。 | 沿用 Combobox 行高、focus-ring、选中态；先验证长标签的固定高度策略。 |
| P1 Menubar。优先桌面应用命令菜单，含子菜单、方向导航和离开回焦。 | 新 OVERLAY/NAV ADR，扩展 PRIM-001/002；Radix 优先，比较 Toolbar+DropdownMenu 在跨顶级菜单移动和子菜单焦点方面的缺口。 | 复用 Toolbar、菜单项、浮层阴影及焦点。 |
| P1 NavigationMenu。仅在多层导航案例确认后作为公共组件推进，保留链接语义与路由器无关。 | 同一 NAV ADR 单列链接导航。先验证 nav + disclosure 配方，Radix Navigation Menu 可降低跨面板行为成本。 | Breadcrumb/链接前景、Popover surface、当前项与焦点角色。 |
| P1 HoverCard。建议先交付非必要信息预览，重要信息由普通链接或显式触发的 Popover 可达。验证停留、离开及触屏替代路径。 | 扩展 PRIM-001/002 与 OVERLAY 预览 ADR。比较 Radix Hover Card 与现有 Tooltip/Popover 配方的指针跨边界和键盘访问。 | raised、shadow-floating、radius-overlay、muted；沿用现有浮层动效。 |

### W3 · P1 文件选择与 P2 专用组件

| 优先级和产品建议 | §63 ADR、选型与代价 | 令牌复用与候选 |
| --- | --- | --- |
| P1 FileUploader。先支持文件选择和拖放、限制与拒绝原因、移除；应用拥有网络传输、取消、重试和进度。 | 新 FORM/COMP 文件 ADR。比较原生 file input、react-dropzone 与 Ark File Upload。保留原生键盘入口，按复杂验证和拖放收益决定依赖。 | Field、Progress、Alert、danger/success、border；拖入优先复用 primary 和边框。 |
| P2 ColorPicker。先验证品牌/视觉编辑需求，建议先限定 sRGB、带有效格式校验的文本输入；透明度与更多色域待确认。 | 新 FORM/COMP 颜色 ADR。原生 color 简洁但外观差异大，Ark 或 React Aria 提供分通道交互但需额外包与键盘验证。 | Field、focus-ring、border；棋盘背景先验证现有 surface/muted，颜色值是用户数据。 |
| P2 Coachmark。先验证单步、可关闭和缺锚点时的可恢复性，默认用 Popover 配方。交互内容可键盘进入，是否模态由使用场景决定。 | 新 OVERLAY 引导 ADR，复用 Popover/Dialog；只有现有行为不足才比较 Ark Tour 单步模式。 | raised、shadow-floating、focus-ring；验证遮罩现有角色。 |
| P2 Tour。Coachmark 案例通过后再决定上一步/下一步、跳过、完成、目标丢失与减少动态效果。进度持久化由应用负责。 | 同一引导 ADR，比较 Ark Tour 的目标/遮罩状态管理与分步配方，权衡焦点和应用生命周期集成。 | Coachmark、Dialog 遮罩、Progress、focus-ring；仅在证实区分不足时提出 spotlight 角色。 |
| P2 RichTextEditor。建议独立扩展或配方，首版需求限格式、列表、链接、撤销、只读、粘贴及可持久化文档边界；协作、媒体、提及与云服务单独评估。 | 新 ARCH/COMP 编辑器 ADR。比较 Tiptap/ProseMirror 与 Lexical 的文档格式、IME、历史记录、依赖体积与 SSR 取舍。采用方须确认受信渲染与内容清洗责任。 | Field、Toolbar、Toggle、foreground、focus-ring、danger；先复用正文选择和 pressed 角色。 |

### G1 / G2 · DataGrid 独立 Beta

格级功能均须修订 [GRID-001](../adr/GRID-001-data-grid-engine.md) 或新增配套 GRID ADR，经 §63 单独批准。G1 验证行/列稳定标识与选择语义，G2 验证升级后的行模型和测量兼容性。禁止把引擎依赖引入 Core。

| 波次、优先级与产品建议 | §63 ADR 决策及引擎取舍 | 令牌复用与候选 |
| --- | --- | --- |
| G1 P0 cell editing。先做单元格级编辑和只读列，明确提交、取消、校验、服务端拒绝及实时更新冲突。 | 编辑 ADR 比较现有模型 + XUI Field 与 TanStack Table 的行模型适配，须测更新分配成本；MUI X Community 作交互基准，整体引入会改变样式与边界。 | Field、grid 行、focus-ring、danger；待保存复用 Progress。 |
| G1 P0 range selection。首版单矩形，支持鼠标与 Shift 键盘扩展，明确排序/过滤、固定列、隐藏列及滚动时的选择归属。 | 选择 ADR 比较现有网格交互与商业网格方案；TanStack Virtual 提供可见范围，选择语义由 XUI 契约决定。 | primary、focus-ring、border；公司主题无法区分选择边缘与焦点时评估范围填充/边框角色。 |
| G1 P0 clipboard。依赖范围选择和编辑，先只读 TSV 复制，再支持受控粘贴。产品需确认批量原子性，建议错误整批拒绝并报告坐标。 | 剪贴板 ADR 比较浏览器 clipboard events 与 async API 的权限和回退差异，商业网格仅作行为参照。 | 复用 range 与行/单元格错误角色，使用 Alert/Toast 反馈失败。 |
| G2 P1 column virtualization。先在固定行高模式提供宽表优化，确保固定列、列宽改变、键盘跨视口及 ARIA 索引连续。 | 虚拟化 ADR 先验证现有 TanStack Virtual 横轴，比较更换整网格引擎的焦点和迁移成本。 | 复用 grid 表头/单元格、固定列分隔与 focus-ring。 |
| G2 P1 grouping / aggregation。先有限客户端分组与明确的内置聚合，定义缺失值及组合排序/过滤语义。服务端聚合由调用方提供。 | 数据模型 ADR 对照现有实现与 TanStack Table 的行模型、分配和缓存；对比 MUI X Premium 功能范围。 | raised、muted、border-strong、密度高度；汇总呈现复用文字与边框层级。 |
| G2 P1 TreeGrid。先做受控展开与父子键盘导航，Tree 可提供语义参考。分组行与业务层级分别验证，首版组合需明确。 | 树形网格 ADR 评估 TanStack Table 扩展行与现有行模型，比较 ARIA treegrid 映射及实时更新成本。 | 重用 grid 行和 Tree 缩进/焦点；先沿用固定行高。 |
| G2 P2 dynamic row height。先验证稳定测量与滚动锚点，默认固定行高；建议单独开放动态模式与列虚拟化的组合，前提是跨列测量证据通过。 | 虚拟化 ADR 比较 TanStack Virtual 实测、调用方可预测高度，以及固定高度加详情配方；基准记录换列时行高/滚动跳动。 | 控件密度与现有行高为最小尺寸，沿用表格间距、边框和文字。 |

## 4. 各波验收

每波均交付下表的功能、键盘/可访问性、视觉状态证据，并通过共同门禁。交互以 [WAI-ARIA APG](https://www.w3.org/WAI/ARIA/apg/patterns/) 对应模式为参照。键盘实测要断言焦点可见与返回位置，检查可访问名称、角色、状态、关系和动态播报，另记录桌面屏幕阅读器关键路径。指针、Tab 与 Escape 的行为需要在嵌套浮层与长内容中验证。

| 波次 | 功能和键盘/可访问性场景 | 视觉状态矩阵 |
| --- | --- | --- |
| W1 | 受控状态更新、表单重置、月末/闰日、至少两种 locale 与 12/24 小时、日期跨浏览器时区一致、禁用与越界、Field label/description/error。日历方向键、Home/End、翻月、Enter 选择、Escape 回焦。多值空/重复/删除、IME 组合、粘贴、创建失败重试、自由值提交和原生表单值均有测试。 | 日期今日/选中/禁用/越界，输入空/部分/有效/错误/只读/禁用；集合打开、空、选中、溢出、创建中/失败。 |
| W2 | Command 在文本编辑/IME 中让位，键盘过滤、执行且关闭回焦；Tree 导航使用方向键、Home/End、展开、选择与可读层级；TreeSelect 验证过滤祖先和 Esc；10,000 项虚拟集合中验证 DOM 窗口有界，离屏活跃项滚动后可读且可选。Menubar 子菜单、NavigationMenu 链接与 HoverCard 指针过渡/键盘或触屏替代入口均测试。 | 命令空/结果/高亮/失败，树折叠/展开/选中/禁用，长列表首中尾及空；菜单打开/当前/子菜单/碰撞，预览开关与边缘放置。 |
| W3 | 文件选择键盘可达，拖放与选择同样校验数量、类型和大小，拒绝、移除及进度可读。颜色可仅用文本和键盘编辑且报告错误；引导支持跳过、缺锚点与焦点恢复；编辑器重开内容可往返、撤销、IME、粘贴、只读、工具栏名称/pressed 与焦点。仅验收已获批准的 P2 组件。 | 上传初始/拖入/拒绝/进度/完成，颜色文本错误和 swatch，编辑器空/编辑/只读/工具栏按下，引导首次/中间/最后/缺锚点与减少动态效果。 |
| G1 | Enter/F2 进入，Escape 撤销，Tab/Shift+Tab 顺序，校验失败后焦点可找回；Shift+方向键扩展范围并滚动，复制边界及转义明确，粘贴可验证只读、无效和服务端拒绝；编辑器原生剪贴板仍可用。回归已有选择、排序、固定列及实时更新。 | 浏览/编辑/待保存/失败，单格与多格范围内外边界、焦点与固定列交叠，粘贴成功和错误。 |
| G2 | 横向滚动跨窗口、列重排/固定/隐藏后的聚焦及 ARIA 索引；分组/聚合值和排序可复算，treegrid 展开层级/方向键可验证；动态测量在内容、密度和宽度变化后检查锚点。保留现有 100,000 行 benchmark；ADR 预先指定宽表负载与 DOM、滚动、实时更新预算，分别记录新增模式及默认模式基线。 | 宽表两端、固定列/粘性表头、分组/汇总、树展开/折叠/空分支，行测量前后与横向滚动。 |

**共同门禁**

- 视觉证据覆盖 trading-dark、trading-light、company 三主题与 compact、default、comfortable 三密度的 3 × 3。为每个适用状态保存截图及关键计算样式断言，涵盖 idle、hover、真实键盘 focus-visible、active/selected、disabled 和各波特定状态。验证字体、边框、对比度、控件高度、窄面板溢出与嵌套/自定义 portal 的主题密度继承。需要时记录 RTL、forced colors 与 reduced motion。使用 `tests/browser/visual.spec.ts` 的 evidence 约定及批准的 baseline。
- 每波在 Next RSC production fixture 验证 server 页面可引用公共入口、静态内容可 SSR、交互经 client boundary 正常 hydrate。禁止模块顶层访问浏览器全局。确需浏览器环境的扩展记录首次可用和可用降级。Grid 额外验证固定表头及首屏交互恢复。
- 每波通过 `pnpm verify`、`pnpm test:browser`、`pnpm test:visual:evidence`；G1/G2 加 `pnpm bench:data-grid:check` 及新模式负载。依照 [CI](../../.github/workflows/ci.yml)、[RSC 测试](../../tests/architecture/rsc-boundary.test.ts) 与 [公共导出测试](../../tests/architecture/public-surface.test.ts) 记录结果。复用 Vite、Next RSC、无 Tailwind、company fixture；实际 pack 后用干净消费者验证公开声明、ESM 与 CSS，pnpm pack dry-run 是基础门禁。
- Core 新公共组件若获准，检查根/子路径、React peer、CSS 入口与 sideEffects，并验证仅使用 Core 基础组件的消费者不会承担可选专用引擎成本。扩展按 ADR 验证独立入口及依赖；配方用公开入口验证。DataGrid 继续验证独立包、现有消费者兼容和 CSS 分层。公开声明、props 和 CSS 不暴露引擎契约或交易 token，CSS 遵循既有层级。发布前按 §55/§59 审核兼容性、文档和 Changeset。

## 5. §63 决策顺序

1. 先审 W1 的日期值、选择语义与 Core 扩展范围，同时审 G1 的提交、范围、粘贴及 Beta 兼容承诺。为每项记录目标场景、替代方案、拒绝理由及验收证据。
2. 用 W1 的 Field、Combobox 和集合语义验证 W2。优先 CommandPalette，其余按树、规模、桌面导航使用证据立项。W3 先做文件选择与传输归属决策，再确认其余项目的采用方、配方或扩展归属。
3. G2 先评估固定行高列虚拟化及独立的分组/树形数据需求。用性能和屏幕阅读器结果决定动态测量与其他模式可组合的范围。
4. 跨越冻结边界时，先增修 ADR，再做影响分析，审批后更新架构。影响分析至少包括公开类型和版本、包依赖及许可证、SSR/RSC、语义 token、无障碍、性能与迁移。之后才确定实现设计、代码和发布。维持现有冻结约束直至该流程完成。
