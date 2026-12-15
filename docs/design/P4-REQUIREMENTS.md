# P4 高密度数据网格与模拟交易终端需求

**需求确认稿 · 2026-12-14**　[主单 #81](https://github.com/xunserver/xui/issues/81) · [持续改版 #53](https://github.com/xunserver/xui/issues/53) 保留开放。分支 `feat/p4-grid-terminal`，已核对 HEAD 与登记的 origin/main 基线 `5d2ce999990d53d77396937b6df602fb64682de9` 一致。本稿交项目经理确认，尚未实测，不含实现、PR 或 npm 发布。

## 谁要完成什么

- 中英文官网访客与组件集成者能从组件页运行 A、B，用单包公开入口复现密集表格，验证换肤、状态控制、键盘和大数据性能，无需官网私有样式。
- 长时间盯盘的桌面用户能在 C、D 区分方向、当前焦点、选中行和模拟流状态，换标的后核对多面板数值，取消或仅确认一次模拟委托，并恢复自己的布局。
- 自定义主题维护者及使用键盘、放大或减少动态效果的用户，在同样数据量下仍能读数、操作、识别异常并返回原位置。

以 [#77](https://github.com/xunserver/xui/issues/77) 的 [设计语言](DESIGN.md)、[语义变量](TOKENS.md)、[动效](MOTION.md) 为准。沿用 [#78 表单](P1-FORMS.md)、[#79 浮层反馈](P2-OVERLAYS.md)、[#80 桌面布局](P3-DESKTOP.md) 和 [P3 回归记录](../release/xui-2.0-p3/acceptance.md)。尺寸建议与最终基准有差异时逐项列值和原因。保留双语内容、既有示例和 Table 语义。

## 范围与验收边界

单包 `@xunserver/xui`，沿用 `/data-grid`、`/theme.css` 等子路径及 `x-` 前缀。以 [组件契约](../components/data-grid.md)、[类型](../../packages/xui/src/data-grid/types.ts)、[引擎边界](../adr/GRID-001-data-grid-engine.md) 和 [终端说明](../../examples/trading-terminal/README.md) 为依据。当前树缺少 ADR 引用的 docs/architecture.md，历史包名不作为迁移依据。Grid 独立于 Table，不泄露引擎类型。保留 .x-data-grid-*、data-x-theme、data-selected、data-focused、data-pinned 和现有 --data-grid-* 等钩子，主题走语义变量。

- DataGrid 全部已有 beta 能力：固定行高、行虚拟化、稳定 row id、排序、手动排序、行选择、列宽调整、列顺序、可见性、左右固定、sticky header、键盘导航、受控/部分受控/非受控状态、命令式 handle、实时单元格订阅、空态。
- 现有交易终端：TopToolbar、AppShell、StatusBar、PanelFrame、WatchlistPanel、ChartPanel、OrderBookPanel、OrderEntryPanel、BlotterPanel（Orders/Positions/Log）、LogPanel，以及现有 BuyButton、SellButton、PriceInput、PnLCell、OrderBook、OrderEntry、PositionPanel、StrategyEditor、SymbolPicker 的完整产品视觉。
- Grid 仍是通用数据网格：禁止把 BUY/SELL、行情涨跌、交易状态、币种、金融格式等业务语义硬编码进 Core。涨跌色、价格格式、盘口深度、模拟业务交互均归终端 demo/消费端。
- 保留公开 props、状态、命令式 handle、主题选择、自定义主题、现有公开样式钩子及 beta 能力边界；不新增过滤/分组/聚合/编辑/range selection/clipboard/TreeGrid/列虚拟化/动态行高，不改造数据模型或引擎架构，不实现真实行情、交易、订单路由、认证、券商接入、量化计算、图表引擎或 Dock/窗口系统。
- 官方 Grid 支持 trading-dark/trading-light 和既有三档 density；终端当前仅有 trading-dark 与 company 两个 skin，**保留这两种及现有偏好持久化**。本轮新增 trading-light 终端演示作为产品可见验收入口（应用层 skin，不新增 Core API），同时维持原有 company skin 的可替换性。现有终端无移动布局承诺，不要求新增移动端交易功能。

## DataGrid 统一视觉规范（建议数值，服从 #77）

| 项目 | 视觉目标 |
| --- | --- |
| 默认 rowHeight | 保持公开默认 32px；已有显式 24/28/32/40px 等合法固定高度不因 density 改变 |
| 默认 header | 32px 左右，现有公开 --data-grid-header-height 的可定制行为保留 |
| Header 字号 | 12px / medium(500–600)，普通句式；取消强制 uppercase、宽字距的工业表格质感 |
| 正文 | 12–13px，正常字重，数字 tabular-nums |
| Cell 水平 padding | 8px；狭窄列与自定义内容仍可按既有方式调整 |
| 图标/排序标志 | 12–14px，位置稳定，不因排序状态改变列宽 |
| 水平装饰分隔 | 1 CSS px、低对比度、精细 |
| 垂直分隔 | 默认克制；只在需要列识别、固定列边界或 hover/拖动手柄时加强 |
| resize handle | 视觉细线约 1px，桌面可命中范围目标 6–8px，遵守现有交互 |
| 焦点 | 明确可见的内侧标记/outline，必要对比度 >=3:1，不被 overflow 裁切 |
| 选中 | 低饱和 accent 混合表面及清楚的非仅颜色提示/语义 |
| 固定列边界 | 细线或极轻阴影，禁止每个 sticky cell 重阴影 |
| 滚动条 | 低噪声但可发现，保留系统可用性与键盘/指针操作 |

- 连续中性表面优先；header 仅稍高于 body 的层级，普通行保持清爽。现有 odd/even 差异若保留需轻微，不出现高对比斑马纹或每格粗网格。独立 Grid 可有必要外边界，嵌入 Panel 时避免双边框与重复圆角；不强制消费者额外包一层 Card。
- 状态优先级：常态/隔行→hover→selected→focused；selected 与 focus 独立存在，hover 不清除已选状态，固定列与非固定列同一行同背景。实时更新提示不得覆盖选中/焦点。
- 文字对比 >=4.5:1（普通文字），适用大文本及必要 UI 状态 >=3:1；装饰线不承担唯一识别。数字正负必须有符号、状态必须有文字/语义，不仅以红绿区分。
- 不给每个单元格添加常驻动效、阴影或独立层级特效；滚动、拖拽和高频行情不应有动画追赶。实时单元格可由应用演示短暂、局部的变化提示，建议 100–180ms 且不重排；不强制所有消费端闪烁，不引入新的公开 flash API。
- #77 已确定的语义 token 为最终依据，不另造全局颜色或独立字体。以上是 XUI 产品建议，不是 Linear 官方实测尺寸。

## 可运行演示与复验入口

以下共 58 项均待测。验收记录逐项填入通过、失败或 N/A，附实际观察、入口 URL、步骤、版本及证据路径。子情形无契约支持须列依据和替代覆盖，缺证或已知缺陷不能记为通过。A 承载 DG-A 至 D，B 承载 E 至 G，实时基础项也在 A 验证。C、D 共同承载 T01–12。入口以最终可运行链接补齐。

|演示|入口与操作|通过信号|
|---|---|---|
|A|中英文 DataGrid 页或 showcase，逐一运行 basic、columns、controlled、realtime、manual-sorting，再切换主题与密度|原五例及选择、固定、调宽、排序与重排、显隐、长标题、空态、固定行高、键盘焦点均可亲手验证|
|B|从展厅进入压力场景，滚动真实 100000 × 12 表，固定两边，拖宽、排序、选行、启停模拟更新|显示逻辑总量和 handle 可见范围，末行可达，更新前后身份正确，暂停后值稳定|
|C|终端 `?static=1`，清偏好后 AAPL 默认布局，分别打开 Positions、Orders、Log|三页及选中订单、详情、确认、策略、View、选股、空持仓、非法表单、调整布局和九种独立探针均有稳定截图|
|D|无 static 启动，换标的，核对报价、盘口及对应订单 Mark，暂停、Tick、恢复，填合法委托，取消后再确认，查详情和日志，拖分栏、刷新页面再重置|暂停无自动变化，单步只前进一步，恢复连续更新。取消计数不变，确认仅增一单，Toast、列表、详情、日志对应同一操作。刷新恢复比例，重置回默认|

## DataGrid 逐项矩阵

操作与预期据 #81 §3，末列指定最小复验材料，所有交互同时记录实际输入与结果。


### DG-A 基础展示与密度

|编号|操作与可观察结果|证据|
|---|---|---|
|DG-A01|基础样板 8 列：ID(100px)、名称(160px)、状态(100px)、数量(90px)、价格(100px)、金额(130px)、更新时间(120px)、操作(80px)。10 条确定性模拟行，标题采用普通句式；数值列 align=end、ID/名称 start、状态示例 center/start。表头排序按钮的实际文本与正文对齐，图标不挤压标题。展示 0/正/负/空值、不同数位、长名称。|截图、尺寸与 DOM|
|DG-A02|独立 Grid 和 Panel 中 Grid 对比：边界清晰但不叠加粗线；Grid 自己是唯一预期滚动视口。固定 header 在垂直滚动时不闪烁、不与数据混叠；底部与右侧最后一行/列可达。|截图、尺寸与 DOM|
|DG-A03|rowHeight 默认 32px，分别设置合法固定高度 24/28/32/40px；双主题三档 density 切换后同一个 Grid 行高仍严格等于显式 rowHeight，虚拟化定位不变。Density 只影响按原契约可变的视觉元素；不得偷偷改变行高。|截图、尺寸与 DOM|
|DG-A04|320/390/640/960/1440px 容器、height 数值/百分比的合法用法；固定行高内文本、Badge/小图标不被裁掉，过长单行数据按合理省略展示，完整信息可由现有合法消费组合取得。页面整体无横向溢出，Grid 内可横滚；不引入动态行高。|截图、尺寸与 DOM|
|DG-A05|0/1/10/10000/100000 行；0 行显示现有 emptyMessage，header 保留原契约；自定义 emptyMessage 支持现有 ReactNode。不能将空网格误表现为加载中。加载与失败由应用以 #79 组件示范，不新增 Grid loading API。|截图、尺寸与 DOM|
|DG-A06|行 ID 为稳定业务字符串；排序或数据更新后身份不变；重复 id 按原契约报错，不用数组下标伪造身份。getRowLabel、aria-label/labelledby/describedby 可用。|截图、尺寸与 DOM|
|DG-A07|实际样式公开 CSS variables/classes/data attributes（以当前前缀为准）仍可覆盖；例如自定义 header、row、selected、focus 和 header height；用户无需额外加载官网 CSS。官方主题与 company/独立自定义主题对比。|截图、尺寸与 DOM|

### DG-B 表头、排序与列定义

|编号|操作与可观察结果|证据|
|---|---|---|
|DG-B01|使用 DataGridColumn 的 header 文本、自定义 header render、accessor、自定义 cell、align、sortable、width/minWidth/maxWidth/resizable。不同标题长度及自定义图标仍保持统一高度、基线、点击区域；不强制替换自定义 ReactNode。|表头截图、排序快照|
|DG-B02|可排序与不可排序列可辨，不可排序列不显示伪操作；未排序/升序/降序以及已有清除排序行为的标记明确；按现有多列 additive 排序契约检查优先级与方向语义。不新增排序机制或强制序号 API。|表头截图、排序快照|
|DG-B03|连续操作名称和价格排序，含相等值、null/undefined、负数、小数；稳定排序与空值处理遵循现有契约，header aria-sort（适用时）正确。排序不改变固定 header、列宽、已选 row id 或当前合法焦点。|表头截图、排序快照|
|DG-B04|manualSorting=true：点击排序只发出既有状态变化，应用尚未提供排序结果时 Grid 不自行重排；应用更新 rows 后显示对应结果，header 状态与数据一致。受控排序状态由消费者决定。|表头截图、排序快照|
|DG-B05|长标题「执行成交加权平均价格（模拟）」/ “Volume-weighted average execution price” 和宽 60px 的列；文本省略不覆盖排序箭头/手柄，排序标记不因拖窄列突然消失或与下列重叠；可访问名称仍完整。|表头截图、排序快照|
|DG-B06|排序点击、列拖动、resize 是不同交互目标；在同一个 header 内连续测试，不能拖宽时误排序、点击排序时误拖动、释放时误触下一操作；focus-visible 不被 sticky/z-index 裁剪。|表头截图、排序快照|

### DG-C 行选择、当前单元格与键盘

|编号|操作与可观察结果|证据|
|---|---|---|
|DG-C01|none/single/multiple 三种 selectionMode 分别展示；none 不产生伪选中，single 只保留合法单行，multiple 按现有方式切换多行。现有 pointer/keyboard 选择语义及 data-selected/可访问状态保持。|按键、焦点及回调轨迹|
|DG-C02|同屏比较 default/odd/hover/selected/selected+hover/focused/focused+selected，并在左固定、普通、右固定三类 cell 检查：整行背景连续；焦点轮廓只标识当前 cell，不用整行 hover 代替；已选与未选可明确辨别，状态不只依赖颜色。|按键、焦点及回调轨迹|
|DG-C03|Arrow keys 移动一个单元格；Home/End 到当前行首末；Space 选择、Enter/Space 激活按现有模式契约区分，onRowActivate 每次合法操作正确触发；不能为了视觉统一改变事件含义。|按键、焦点及回调轨迹|
|DG-C04|在含自定义按钮、链接、输入或 data-no-row-select 合法消费组合的 cell 中，内联控件能操作、获得焦点，不误触行选择/激活。键盘出入网格遵循既有焦点语义，不为每个虚拟行创建额外无意义 Tab 停靠点。|按键、焦点及回调轨迹|
|DG-C05|焦点移动到当前视口外的行或列，正确滚动到可见位置；sticky header/pinned columns 不遮住目标焦点。快速方向键操作、Home/End、切换列可见性与排序后保持有效焦点，虚拟行卸载不留下幽灵 outline。|按键、焦点及回调轨迹|
|DG-C06|数据重新排序、替换同一 id 的对象、实时值变化、移除所选行/当前列等边界，按已有状态规范化处理；不会把选择误绑定到新数组索引，也不显示已不存在行的错误选择。|按键、焦点及回调轨迹|
|DG-C07|selectionMode 与 controlled/partial/uncontrolled 状态组合；外部 setRowSelection 或 state 更新与视觉一致，回调按原契约返回完整规范状态。不得增加未经定义的 range selection/全选列/复选框 API。|按键、焦点及回调轨迹|

### DG-D 列宽、顺序、可见性和固定列

|编号|操作与可观察结果|证据|
|---|---|---|
|DG-D01|拖动价格列增宽 60px、缩窄 40px，header 与所有可见 cell 同步，达到 min/max 时正确停止；resizable=false 的列不产生伪拖动反馈。拖动手柄正常、hover、active 三态，指针形态正确，释放无残留。|拖动录像、列坐标及状态|
|DG-D02|使用 handle.setColumnSize 改宽度，与指针拖动最终显示一致；排序箭头、文本、选中/焦点、sticky header 不发生错位。相邻列边界不叠加成粗线；在快速连续拖动时无明显追赶动画。|拖动录像、列坐标及状态|
|DG-D03|按已有拖动/命令式 moveColumn/setColumnOrder 重排列顺序；header 与 body 同序、列值不串列、焦点保持合法、拖动反馈清晰但无巨型遮罩。释放后列稳定，不新增跨 Grid 拖拽。|拖动录像、列坐标及状态|
|DG-D04|setColumnVisibility 隐藏/恢复 1 列、多列（全隐藏边界按现有规范化规则）；隐藏列不残留空白空间或虚拟焦点，恢复时遵循已有顺序/宽度/固定状态规则。应用演示用现有菜单控制显示，不新增 Grid 内置列配置面板 API。|拖动录像、列坐标及状态|
|DG-D05|左固定 ID/名称、右固定操作，中间至少 12 列横向滚动；header 与 body 固定位置一致。最左/中间/最右滚动位置均检查：固定区连续且不透明，移动列不得透出或遮住固定列文字，边界只有必要轻线/阴影。|拖动录像、列坐标及状态|
|DG-D06|固定列与选择、hover、focus、排序、resize、reorder、visibility 组合；固定列背景与该行状态一致，普通/固定 cell 不出现错色，固定边缘与 focus outline 不互相覆盖。|拖动录像、列坐标及状态|
|DG-D07|左右固定列宽度接近可用视口、窄容器、容器 resize、极长列等压力条件；遵守现有合法布局限制，操作可达、不出现 NaN/负宽度/错误重叠。若某尺寸本身超出已有契约，记录边界并在样板限制合法输入，不擅自引入新 pinning 行为。|拖动录像、列坐标及状态|
|DG-D08|验证 DataGridState 六项：sorting、rowSelection、columnOrder、columnVisibility、columnSizing、columnPinning，分别全受控、部分受控、非受控；视觉不反映尚未被受控消费者接受的更新；onStateChange 保持原完整快照语义。|拖动录像、列坐标及状态|

### DG-E 滚动、虚拟化与命令式交互

|编号|操作与可观察结果|证据|
|---|---|---|
|DG-E01|100000 行 × 12 列的确定性大表，viewport 约 640px 高，快速滚动顶部→中部→底部→顶部；已渲染 DOM 行数始终与可见范围及 overscan 对应，不因视觉重构渲染全量。Grid 固定行高计算、滚动总高度与最后一行可达性正确，无持久白屏或行重叠。|滚动轨迹、范围与 DOM|
|DG-E02|overscan 使用仓库现有支持的 0/默认/较大值，视觉改造不更改其公开含义。连续上下/横向滚动及同时固定列、sticky header 时，header/body 列宽与滚动位置同步。|滚动轨迹、范围与 DOM|
|DG-E03|handle.scrollToIndex(0/50000/99999)、scrollToRow(真实 ID)、align start/center/end/auto、getVisibleRange、focusCell(指定行列)，分别验证合法目标进入视口、对齐与焦点正确；滚动后不出现错误行或双层滚动。|滚动轨迹、范围与 DOM|
|DG-E04|快速切换订单 Tab、隐藏网格、调整 Panel 尺寸、窗口从 1920×1080 到 1280×800，再恢复；可见范围、header、滚动条和末行正常。组件关闭/卸载后不遗留可见浮层或焦点标记。|滚动轨迹、范围与 DOM|
|DG-E05|Grid 内键盘与指针滚动、系统滚动条、200% 浏览器缩放；focus 可辨、可访问完整数据，不通过隐藏滚动条强迫用户拖动未知区域。横向滚动容器边界明确。|滚动轨迹、范围与 DOM|

### DG-F 实时数据与视觉反馈

|编号|操作与可观察结果|证据|
|---|---|---|
|DG-F01|使用公开 DataGridRealtimeStore subscribe/getSnapshot/getServerSnapshot（适用时）、realtime.columnIds、active。展示 1000 行模拟行情，其中 Price/Mark 两列实时更新，其他值静态。实时值来自应用，网格不新增行情缓存、订阅服务或金融语义。|值序列及订阅计数|
|DG-F02|固定场景以 250ms 更新周期运行，应用样例另有静态快照与单步 tick；数值从 100.00→100.01→99.99、0.00、跨位数等，数字对齐稳定、无行高/列宽抖动。可选应用局部变化提示只作用于变动 cell、短暂且低噪声；不整行或全屏闪烁，不遮盖焦点/选中。|值序列及订阅计数|
|DG-F03|active=false 或 realtime.active=false 按现有优先级停止对应实时订阅；恢复后显示当前合法快照，不出现过期值/错误身份；静止状态与实时状态在应用 UI 有清楚标识，不伪造 Core 状态。|值序列及订阅计数|
|DG-F04|滚出视口的行、隐藏列、切换 Tab、卸载与重新挂载时，已有订阅生命周期与可见范围行为不退化。列重排、固定、排序后 realtimeValue 与 rowId/columnId 关联正确，不串行情。|值序列及订阅计数|
|DG-F05|压力样例：10000/100000 行逻辑数据，选用现有 benchmark 负载与固定 seed，另外展示较高频率的应用模拟更新（如 20Hz，明确非真实行情）。同时滚动、键盘导航、调整列宽、选择行；无明显持续闪烁、锁死或事件丢失。高频变化不依赖逐 cell 长动画或自动重排。|值序列及订阅计数|
|DG-F06|reduced-motion 下不使用反复闪光/缩放/移动表达实时状态；价格文字和正负符号仍正确，焦点与行选中保留。状态读屏遵循既有 Grid 语义，不为每次 tick 创建高频全屏 live announcement。|值序列及订阅计数|

### DG-G 性能验收（相对基线，不承诺脱离环境的绝对延迟）

|编号|操作与可观察结果|证据|
|---|---|---|
|DG-G01|同一硬件/浏览器/视口/数据 seed/负载对比改造前后，使用仓库现有 DataGrid benchmark 及其 check 阈值。已有 mount/sort/realtime/virtualization 等指标全部满足既有阈值；记录实际指标、样本及环境，不编造测试结果。|原始样本与对照报告|
|DG-G02|除现有阈值外，记录首屏、滚动帧耗时分布（例如 p50/p95）、实时更新耗时、可见 DOM 行/cell 数、订阅数量，以及重复滚动/切换后的稳定性。目标：无显著回归；相同条件多轮测量若关键耗时中位数或 p95 回退超过 10%，列为需解释和复验的产品风险，不以单次偶然值判定。|原始样本与对照报告|
|DG-G03|不接受通过减少显示数据、缩小 benchmark、删减行为、降低更新频率或关闭功能来获得更好成绩。#77 的微交互不能牺牲 Grid 密集场景响应。|原始样本与对照报告|

## 终端布局与视觉


保留现有左 Watchlist、中央 Chart/Activity、右 OrderBook/OrderEntry 的信息架构，底部 StatusBar，顶部 Toolbar；连续工作台而非 Dashboard 卡片墙。现有初始布局 main 22%/53%/25%，center 62%/38%，right 52%/48%，最小宽度 200/420/280px、上下分栏最低 180/180 与 180/220px；这些是当前契约基线。允许在不破坏已有布局偏好和约束的前提下微调演示默认比例，若修改说明理由。参考 1440×900 和 1920×1080 的桌面终端，1280×800 仍必须实用。

| 区域 | 建议视觉目标 |
| --- | --- |
| 顶部 Toolbar | 40px 左右；工具分组明确、品牌小而克制 |
| Panel header | 36px compact 左右，与 #80 统一 |
| 底部 StatusBar | 24–28px；11–12px 元数据 |
| Watchlist / OrderBook / Activity | 单行高密度，按已支持 Table/Grid 契约；数字等宽右对齐 |
| 主要价格 | 22–28px，有限强调；普通数字 12–13px |
| 买卖主操作 | 28–32px compact 目标，文字明确，不用颜色替代方向 |
| 分栏边界 | 约 1px 装饰线，操作命中范围符合 #80 |
| 图表 | 中性背景、极淡网格（如有）、克制线条、清晰数据注释 |

所有模块必须使用 #77–80 统一组件风格；domain widget 允许业务级颜色和组合，不能形成第二套组件库。终端默认明确显示 “XUI Trading Terminal · Simulation / 模拟交易演示” 或等义文字。静态、模拟实时和暂停区分，不让用户以为连接真实券商或行情。

## 终端逐项矩阵

以 #81 §5 的各子场景为验收范围。每项保存操作前后截图及交互记录，异常分支单独判定。

|编号|复验操作|可观察结果与异常|
|---|---|---|
|T01|1280 宽键盘遍历 Toolbar、View、SymbolPicker、策略、Skin、Density。搜索 AAPL/MSFT/NVDA/AMZN/GOOGL/TSLA/META/AMD，试长名称、无匹配、高亮、选中。操作 Refresh、Tick、Reset layout、Pause/Resume 与 View 两项|品牌和模拟标识可见，组内仅动作漫游，输入选择器独立可达，名称、Tooltip 清楚。图表、盘口、委托、自选及底栏同步。刷新与单步能改变报价，暂停实际停止自动流。切肤不重载或丢布局|
|T02|三桌面尺寸拖主栏两边、中央和右侧上下分隔至最小值，核对 hover、focus、拖动、适用禁用态。切标的、主题、密度，刷新、重置，注入损坏 JSON 和错误版本|PanelFrame 连续统一，正文各有唯一预期滚动区，工具、底栏可达。比例随拖动更新，刷新恢复，重置或损坏回退默认，合法旧偏好有效|
|T03|200–320px Watchlist 用鼠标及键盘选八个标的，检查普通、悬停、焦点、选中、正负零、长数值及 250ms 更新，开关 Details|Symbol/Last/Change 数字右齐，符号和小数完整，行列稳定，选择与涨跌独立。联动同 T01，Popover 的 symbol/name/Last/Bid/Ask 正确，靠边不截断，关闭归焦|
|T04|Chart 在 180px、默认、扩展高度换标的、Tick、连续更新并减少动效|曲线与当前标的、价格及变化文本同步，图形有可访问名称，三肤可辨，无虚构轴标、溢出或标题遮挡|
|T05|盘口宽 280、360–480px，高 180px 至扩展，换标的、单步、250ms、暂停|买卖档文字、顺序、Price/Size 关系和精度正确，数字右齐不跳位，末档可达。深度若有不遮字，价差有模拟依据，company 方向色保留|
|T06|280×220 面板及 200% 缩放操作 Symbol、买卖、类型、数量、价格与有效期。测空、零、负、非法、边界、小数、增减、长错误、按钮悬停焦点及适用禁用加载态。试遮罩、Escape、Cancel 和确认|数量须有限且大于零，限价单价格同理，数量步长 1、价格 0.01。非法不能确认，错误可读。明确模拟与方向，摘要匹配输入，遮罩不关闭或确认，取消不下单。确认一次只新增一单，成功提示和计数匹配，失败无假成功。浮层继承主题，滚动可达并归焦|
|T07|默认 Positions，切 Orders→Positions→Log→Orders。空与多单、排序、多选、滚动、实时 Mark，激活行后 Close 或 Escape|Activity 计数准确，空表 No orders yet。Order/Symbol/Side/Qty/Price/Mark/Status 七列，32px 行，价格两位，实时不串行，切页订阅生命周期不退化。详情 Order + ID、方向、数量、标的、Type、Time in force、Price、Status 与行一致，长值可读，关闭归焦|
|T08|持仓切标的、更新、下模拟单，比较正负零及长 PnL，窄栏滚至末列，另开 `?static=1&empty=1`|实际数量、成本、现价、损益随模拟模型更新，金额格式、符号及 company 色正确，零中性。空持仓明确，区别于加载和错误，无虚假操作|
|T09|模拟下单、手动刷新、策略保存，制造超过 100 条事件和中英文长消息，切页及滚动|Time/Kind/Event 可读，时间等宽，最多保留最近 100 条，事件与操作对应，正文不挤掉类型和时间，不抢别处焦点。刷新差距见待决点|
|T10|打开 Strategy settings，编辑 Name、Threshold、Enabled，开 Advanced 菜单，长内容滚动，取消及保存|Drawer 标题和操作可达，菜单定位与归焦正常。取消无保存事件，保存有对应日志，无实际策略执行。无既有业务校验的错误态按子项记录|
|T11|1280、1440 宽核对动态、暂停、恢复及静态下 Tick|symbol、Last、金额/百分比变化、Bid/Ask、模拟状态清晰。动态标示 250ms，暂停不显示 Live，恢复后再显示，静态始终 Static snapshot。无高频播报或抢焦点|
|T12|三肤三密度切换并刷新，核对旧偏好及 skin、density、static、empty、widget、state 参数。逐一比较独立与整机状态|trading-dark、company、trading-light 均可恢复，company 独立覆盖有效。用 `?static=1&widget=buy-button` 替换为 sell-button、price-input、pnl-cell、symbol-picker、order-book、order-entry、position-panel、strategy-editor，含买卖悬停与焦点，独立外观与整机一致|

## 开发前取证与同环境复验

先在上述干净基线完成两套采集并核对清单，再改产品。集成后同机复跑。新入口尚不存在时以同一外部消费夹具加载前后公开构建产物，登记夹具版本、输入和命令；新功能缺少旧态则明确标记。保存 before/after 目录、清单与逐项索引，分别记基线、集成代码、实测快照和后续文档 SHA。复用前核对差异，影响运行或检测的变化需重测。

1. 固定 CPU、内存、GPU、OS、电源模式、后台负载、Node、pnpm、锁文件、生产构建、浏览器版本与启动参数、字体、语言、时区、视口、DPR、缩放、动画和缓存策略。记录命令、时间、原始输出及退出码。终端以 `pnpm install --frozen-lockfile`、`pnpm build`、`pnpm terminal:build`、`pnpm terminal:preview` 启动，默认 http://127.0.0.1:4180/ 。结合 `pnpm terminal:test` 和 `pnpm terminal:visual:evidence` 补齐矩阵。静态清存储，种子 20261207、流 424242，固定 tick 次数，偏好恢复另存一组。
2. 执行 `pnpm bench:data-grid` 和 `pnpm bench:data-grid:check`，保持 [冻结场景](../../packages/xui/bench/README.md) 与 [阈值](../../packages/xui/bench/baseline.json)。100000 × 12、28px、1440×900、overscan 8、文本和数值、单列本地数字排序、无过滤，双实时列、1000 键、30Hz × 20% 共 6000 更新。预热 2 次实测 5 次，保存中位数与校准结果。sortMs、sortedInteractionMs、columnModelMs、virtualizerMs、framePublishMs 各自最佳归一值超过仓库基准 50% 即失败。mountedRows、visibleCells、realtimeSubscriptions、frameSubscriptions、updatesPerKeyPerFrame 必须分别为 41、492、82、1000、1。不得调整基准或减载。
3. 浏览器另测真实绘制，不能用模型计数代替 DOM。建议固定夹具 seed 81，前后各预热 2 轮、实测至少 5 轮。每轮重开 B，记录挂载至首屏数据可见耗时，按同一输入轨迹往返首中末、拖列、键盘选择，分别运行 250ms 和 20Hz 模拟各 30 秒，切页及折返 10 次。保存 trace、帧间隔、拖动及发布到下一次绘制耗时、长任务、掉帧、可见范围、实际挂载行与格、订阅峰值及返回原位和卸载后的计数。对照每轮中位数与 p95，统计相同阶段多轮变化率，重复超过 10% 标风险并解释复测；不能用一次快值或 check 通过抵消。持续增长、错行、锁死或事件丢失单列缺陷。
4. 截图按场景、版本、语言、主题、密度、行高、视口、DPR、状态及 tick 配对。Grid 双官方主题 × compact/default/comfortable，加独立自定义主题。基础、长标题、焦点与选中、排序、固定、拖宽重排后、空态、实时变化、窄宽均留双主题前后图，另列默认及 24/28/32/40 行高对照。覆盖 A04 宽度、A05 数据量与真实包消费。终端 1440×900 旧两肤 × 三密度与新三肤 × 三密度整机，1280×800、1920×1080 默认与调整布局，另留 C 全套、D 操作录像与事件记录。light 终端仅后图。
5. 复用 P3 #143、#125、#146 教训。双主题 DPR 1/2、焦点与选中态测实际字形前景对比，给字形注入背景遮挡使同一检测失败，移除后恢复。不能用整图色数代替。三密度在实际断点前后各 1px 及断点上核对侧栏点击命中、遮挡、表头正文对齐列中心或对应边缘、末列可达。另做真实 200% 浏览器缩放、键盘全程、读屏语义、自动扫描无新增违规和 reduced-motion，DPR 不替代缩放。

## 需求确认与待决点

- **刷新与日志**。[TopToolbar](../../examples/trading-terminal/src/shell/TopToolbar.tsx) 的 Refresh 没有刷新处理，View 刷新只 tick，[模拟 store](../../examples/trading-terminal/src/store/market-data-store.ts) 未自动记刷新日志。请确认 T01/T09 是否按单据补齐两个手动刷新入口各推进一次并各记一条日志。建议补齐，自动行情与 Tick 不刷日志。T11 仅看 static 的旧误报已由 #81 明确要求纠正。
- **键盘语义**。组件页写 Enter/Space 激活，[键盘实现](../../packages/xui/src/data-grid/interaction/keyboard.ts) 和组件测试为 Enter 激活、Space 选择，none 下 Space 不选也不激活。建议 DG-C03 按现有实现，确认是否同步澄清双语说明。Shift 点击追加排序，升降序均将 null、undefined、NaN 置后。默认 overscan 8，订阅需 active、realtime.active 与文档活跃同时满足。
- **偏好冲突**。[App](../../examples/trading-terminal/src/App.tsx) 现有 company 查询或已存 company 都会选中 company。新增 light 与旧存值冲突时建议显式合法 skin 优先，再读合法存值，最后 dark。需确认显式 dark 覆盖已存 company 的兼容口径。布局默认比例建议不变。
- **异常取证边界**。empty 作用于持仓，零订单需空数据夹具。策略未定义错误规则，交易失败、加载只验已有可触发分支或独立探针。固定区宽度挤尽中心时记录合法最小宽和限制，另用无固定组合验证窄屏。上述情形不得补造 Core API。影响范围与验收的分歧由项目经理提交确认后再拆分。
