# P5 官网、双语文档与组件 Playground 需求

## 谁要完成什么

依据 [#82](https://github.com/xunserver/xui/issues/82)，延续 #53 和 #77–81。初访者应在 30 秒内看懂高密度桌面 React UI 的用途、找到组件、操作示例并复制正确源码。记录首次访问到复制的时间、用户对用途的复述与卡点。应用开发者能查清复杂类型、主题和键盘契约，设计评审者能在同一状态下比较主题与密度，Coding Agent 能从静态索引追溯原文和 TSX。

真实浏览器主线（待实测）从两种语言首页分别出发，进入目录搜索 Button → 详情试用 → 复制并比对源码 → 阅读 API → 切主题和密度 → 同页切语言 → 安装指南 → Playground → 终端。用鼠标、纯键盘分别走通，窄屏补触摸操作，不依赖开发工具或隐藏说明。

## 范围与验收边界

保留官网、文档站和全部已有内容。首页展示品牌，目录便于浏览，详情和指南便于阅读，样板允许操作，Live Demo 使用宽工作区。#77 语义 token、图标、动效与 #78–81 公开组件为准，项目自定义代码使用 x- 前缀。对照只加载公开 CSS 的消费者，禁止官网专用覆盖掩盖缺陷。单包与 DataGrid 边界不变，不恢复历史多包路径，不新增 Core API、后台、账号、采集、付费、第三方搜索、真实交易或在线 IDE。不发布 npm，不关闭 #53。P5 验收后由项目经理交给 #83 在同一集成版本复验 #77–82。

### 事实快照与复核口径

基线 `906f41f75bed6276a2c315772302c5060f478bd9`。以下为源码和已提交产物核对，未执行页面验收。每轮从当次产物重新统计，禁止把快照数字写死进页面或作为固定通过阈值。

- `apps/docs/src/generated/manifest.json` 与 `apps/docs/public/components.json` 字节一致。按 components 分组共 49 条，Core 48，另有 DataGrid beta。actions 5、forms 13、overlay 7、navigation 5、feedback 6、display 6、desktop 3、data 1、utility 2、data-grid 1。累加 examples 得 134 例，tokens 数组 30 条。generated/routes.ts 列出双语共 114 条页面路径，另查锚点和静态资源。
- 官方主题按 ComponentsPage 的 trading- 筛选及包导出核对，为 trading-dark、trading-light。manifest 另含 company，来自 fixtures/company-theme，是应用自定义样本。三档 compact、default、comfortable，站点初始 trading-dark 和 default。
- `packages/xui/package.json`、manifest、两份 llms 一致，单包 `@xunserver/xui` 为 `1.0.0-rc.1`，releaseStage 为 pre-1.0，`@xunserver/xui/data-grid` 是包内 beta 子路径。组件 stable 或 since 不代表整包已稳定。2026-12-16 查询 npm view，latest 与 rc 均为 `1.0.0-rc.0`，版本列表未见 rc.1。
- 两语言 HomePage 现写 `pnpm add @xunserver/xui @xunserver/xui/theme.css`，第二项不是独立包，且无此导出。GuidePage 写 `pnpm add @xunserver/xui`，未锁版。以上是现状，安装验收见待决 1。样式顺序为包内 theme/trading-dark.css 或 theme/trading-light.css → styles.css → 按需 data-grid/styles.css → 可选 tailwind。Button 可从包根具名导入。
- `scripts/docs/build.mjs` 从 docs/components 等生成双语材料，`scripts/docs/prerender.mjs` 将仓库 `docs/components/examples/<slug>/<id>.tsx` 复制至 apps/docs/dist 下的 docs/examples。以 manifest 的 path、publishedPath 和 source 逐例比对。中文、英文发布 Markdown 分别为 `/xui/docs/components/<slug>.md`、`/xui/docs/components/en/<slug>.md`，源码为 `/xui/docs/examples/<slug>/<id>.tsx`。另保留 `/xui/components.json`、`/xui/llms.txt`、`/xui/llms-en.txt`。
- `scripts/site/assemble.mjs` 组合文档与 examples/trading-terminal/dist 到 site-dist，按 base 改写链接，另有 demo/ 和 404.html。中英文 `/xui/live-demo/`、`/xui/en/live-demo/` 共用全窗口 `/xui/demo/`。现有 DesignSystemPage 是 `/xui/design-system/`、`/xui/en/design-system/`，含 #foundations、#controls、#tools、#workbench、#p1-components、#grid、#grid-stress 等。保留全部旧锚点和样板。

## 统一视觉与交互

唯一主要参考为 [Linear](https://linear.app/)。保留 XUI 标识，16/24/32px 清楚，不复制品牌、文案或商业素材。石墨暗色和中性浅色分别核对，连续表面靠字阶、留白和细分隔组织。克制使用强调色，细网格或微光仅限首页局部。拒绝霓虹、玻璃、重渐变、厚阴影、卡片堆叠和自动轮播。通常过渡 100–180ms，reduced-motion 取消非必要动效。

以下为 XUI 建议值（px），偏离需说明实际可读性和证据。顶部 56–64，首页宽 1120–1200、边距 32–48、分区 64–96。首页 H1 桌面 48–60、字重 550–650，移动 32–38，副标题 16–18，中文自然字距。文档左右栏 232–256 / 180–216，正文约 720–900，分区 32–48，H1/H2/H3 为 32–36 / 22–24 / 16–18，正文 14–15，代码 12–13 等宽，行高约 1.6。导航文字 13、行高 30–32、分组 11–12。预览内距桌面 20–32、移动 12–16，圆角 8–10，控件按真实密度。

## 逐项验收矩阵

每行的「全」均展开为中文 /xui/ 与英文 /xui/en/ × 两官方主题 × 三档密度 × 1920×1080、1440×900、1280×800、1024×768、768×1024、390×844、320×844，另验桌面浏览器 200% 缩放。路径相对各语言根，首页指根，展厅指 design-system/，详情指 components/<slug>/，指南指 guides/<slug>/。行内强调重点不缩减通用覆盖。终端另验 company。23 项均待实测，逐项记录版本、URL、配置、步骤、实际结果、证据路径、通过/失败/N/A。N/A 须有契约依据及替代覆盖，缺证不得通过。

### 首页

|编号|验证入口|通过标准|状态|
|---|---|---|---|
|H01|全 · 首页首屏|无全量侧树。品牌导航含组件、文档、展厅、实例、GitHub，语言主题明确，密度、AI 和 manifest 可达。「为精密交互而设计 / Built for precision.」配桌面应用说明。浏览组件、终端、快速开始用同语言真实链接，键盘、新标签、无 JS 可用。1440 同见导航、标题、说明、CTA 和工作台，1280 见预览核心，390 单列 CTA 完整。|待实测|
|H02|全 · 首页交互预览与 HomeForm|标注模拟与交互预览，桌面建议 1000–1120 × 400–480。真实工具栏、分组、5–8 条含短 ID 和状态的记录与详情联动，可选行、切 Tabs、操作开关或菜单。窄屏重排，主题密度真实变化。空或非法邮箱报错并聚焦输入，合法明确仅在示例中保存，无数据外发。|待实测|
|H03|全 · 首页摘要至页脚|展示动态 Core、主题、密度、beta、版本阶段及可追溯更新时间。精选控件、浮层、数据、桌面、反馈各有真样与详情链接。Grid 展示固定行高、键盘、列操作、虚拟化与应用自管更新，直达终端。相同工作台局部双主题及三密度对照。AI 区链接索引、Markdown、源码及可复制指令。快速开始与 G01 同源含版本、安装、样式、Button、真实复制反馈。页脚含全部主入口、GitHub、AI、JSON、本语言 llms，无虚构数据。|待实测|
|H04|全 · 首页冷启动、禁 JS、阻断字体图片或 hydration|核心文案和链接仍可见，无遮挡、大块空白、强制动画或裁切。能到任一 Core 详情、安装、终端、AI，正常加载可操作和复制，截图与消费者同状态一致。|待实测|

### 全站导航

|编号|验证入口|通过标准|状态|
|---|---|---|---|
|SH01|全 · 首页、目录、详情、指南、展厅、live-demo/ 顶栏|品牌和入口一致，偏好可发现，当前项语义、hover、焦点分明，图标有名称及适用提示。窄屏菜单键盘开关、还焦，无重叠横滚。路由更新 title、lang、当前项，保留 Ctrl/Cmd 点击。|待实测|
|SH02|全 · 文档侧栏直开 Tooltip、VisuallyHidden、DataGrid|概览、实例、目录、展厅、搜索、指南、全部本地化分类与 AI 链接可达。当前项可见，独立滚动不重置，长名不挤 beta。若折叠可展开并保焦。移动选择后收起，无 JS 有原生入口。|待实测|
|SH03|全 · Nav 与目录搜索|有可访问名称，本地按双语名、slug、摘要、分类、关键词及支持的导入标识匹配。试 Button、按钮、DataGrid、表格、tooltip、大小写、首尾空格及无匹配，保留分组，播报计数不抢焦点。无结果明确且可清除，空查询恢复全部，换页换语言关闭菜单不藏当前项。若有面板验方向键、Enter、Escape 还焦，快捷键不得干扰输入。|待实测|
|SH04|全 · 详情 #api、#theming 直入及目录|保留 examples、when-to-use、notes、api、theming、accessibility、related 和全部旧 anchor。有内容才列，12–13px 目录可滚动，当前段随滚动更新。点击、前后退、切语言定位正确，标题不被挡。宽屏三栏，空间不足收为页内入口。|待实测|
|SH05|全 · 已输入示例、指南、实例切偏好并刷新|当前值明确，切主题保留输入、导航位置与局部 scope，密度影响预览且正文易读，换语言留同页。刷新恢复偏好，存储禁用有默认值，静态首绘到 hydration 无明显错色。跳至正文、地标、标题、原生链接、焦点及双语操作完整。|待实测|

### 组件目录

|编号|验证入口|通过标准|状态|
|---|---|---|---|
|CI01|全 · components/|单行辅助统计 Core、条目、主题、token，搜索与分类跳转清楚。按 manifest 稳定分组，18–20px 标题含说明和计数。建议 3/2/1 列，约 100–140px 真实轻预览附名称、摘要、状态、例数。Utility 作语义说明，无链接嵌交互控件或批量启动复杂实例。|待实测|
|CI02|全 · components/ 搜索和遍历|Button 含 ButtonGroup、IconButton 等实配项，中文、无结果、清除、计数正确。两语言每条恰一详情链接，状态和例数对源。当前、beta、悬停、焦点可分，Tab 顺视觉次序，长名、路径、摘要不撑宽页面。|待实测|

### 详情和 Playground

|编号|验证入口|通过标准|状态|
|---|---|---|---|
|CP01|全 · 全部详情页头|面包屑、本地化 H1、摘要、稳定性、since、包和真实 import 紧凑可换行，导入可复制，快速到预览和 API。保留 SH04 各段与原文，缺翻译有准确提示及英文入口。|待实测|
|CP02|全 · 每个详情示例|保留 ID、标题、说明、默认真实预览和完整源码原链。展开代码、复制不丢输入选择，有状态例可重置。宽例局部滚动，浮层定位、外点、Escape、还焦正确，跨例 ID、主题、Toast 隔离。代码语言与语法清楚，键盘滚动，复制逐字等于 source，无行号标签。成功才播报，拒权可手选。无 JS 有说明、代码和原链，增强失败有提示。|待实测|
|CP03|全 · 展厅及详情回链|单入口覆盖 Actions、Forms、Overlays、Feedback、Navigation、Desktop、Display、Table、DataGrid。分类、主题、密度、重置实际生效。按公开契约组合 Button variant/size/disabled/loading、Input 错误禁用、Select 值、Tabs 激活模式、浮层开关、表格选择数据、Progress 值和 Toast tone。局部主题独立，显式 rowHeight 不变。表单工具栏、浮层工作台、三栏桌面与终端可达。模拟数据确定可复位，各样板有文档和源码，若给配置代码须含真实依赖与受控逻辑，视宽选择不冒充设备。|待实测|
|CP04|全 · 详情 API 至 Related|按公开 part 列名称、说明、类型、默认值、必填性、native props 与 type shapes，12–13px 表格。核 DataGridState/Column/Handle、Popover/Tooltip 定位及 Tabs 激活契约，无默认值不写空串。长声明可键盘滚动复制，若筛选有范围、空态及清除。classes、data 属性、CSS 变量只列公开钩子。键盘说明与 Kbd、关联链接、Markdown、示例和 manifest 一致，静态 API 完整。|待实测|
|CP05|全 · 全量详情及下列重点样本|逐页核路由、语言、示例、静态内容、链接。重点逐个留预览、源码、API 三类截图。实操 loading、焦点、invalid、选中、模态滚动、贴边长菜单、提示碰撞、进度对比、固定行高大数据、分栏拖动及复制。窄屏和放大仅内容区横滚，不得删例。|待实测|

重点样本为 Button、Input、Field、Select、Combobox、DatePicker、Dialog、DropdownMenu、Tooltip、Progress、Toast、Tabs、Resizable、Table、DataGrid、Locale、VisuallyHidden，另测 Drawer 和 ContextMenu。

### 指南、实例与异常

|编号|验证入口|通过标准|状态|
|---|---|---|---|
|G01|全 · 指南 installation|按版本包名、安装、样式顺序、应用设置、最小 Button/Field、可选 Tailwind 或无桥及框架注意点、下一步分步。命令按待决 1 核实可运行，各代码含可选项通过 #65。|待实测|
|G02|全 · 指南 theming|同尺寸同内容表单双主题、同状态三密度并列，标实测高度与默认值，区分 size。分类展示语义 token，颜色给实绘色样名值，其余给值或实例，核 #77 和生成契约。局部自定义可见，保留 CSS-only 与可选桥，长名和对比说明可读可复制。|待实测|
|G03|全 · 指南 ai|首屏解释公开类型、索引、Markdown 和源码同源。按 llms 或 JSON → 选组件读 Markdown → 用真实示例和主题的三步复制指令。页面和原始文件可区分，下载、语言、MIME 和内容正确，无 JS 可读，无自动正确承诺。|待实测|
|G04|全 · 指南 data-grid|开头说明 beta 子路径、Table 适用差异、稳定行 ID、固定高度、虚拟化、受控与应用自管实时数据。真预览、五例、专项展厅、类型、机器文档、模拟终端可达。按契约标过滤、分组、编辑、动态高度等限制，不将压力规模宣传为速度。|待实测|
|G05|全 · 四指南及 Markdown、代码区|单 H1，标题、段落、列表、引用、表格、链接和行内代码层级统一，链接可辨。源码区与 CP02 同语言和文件标识、焦点、局部滚动、完整复制和失败反馈。高亮不破坏转义或原文，双语事实、关联导航、旧锚点直开保留。|待实测|
|DM01|全 · live-demo/ 与 /xui/demo/|宽工作区有模拟说明、具名真实 iframe、加载和失败反馈及始终可见独立入口。键盘可进出，1440/1280 工具、面板、底栏可达，无双滚动陷阱。320/390 明示桌面限制，提供可读说明，不缩小冒充手机交易。明确站点主题与终端皮肤独立，失败能直达。|待实测|
|NF01|全 · components/missing/、guides/missing/、unknown/ 直开与站内跳转|按语言显示缺页或合法静态回退，首页、目录及可用搜索可达，无假数据。遍历已知深链确保零误判。|待实测|

## 可运行演示与复验入口

以下均待实测。按「全」从官网和展厅进入对应真实页面，已有同类内嵌样板也就地复验。记录两语言进入过程和实际交互，不以链接存在、静态图片或历史测试代替。

|历史问题|操作及通过信号|
|---|---|
|#65|安装指南 320/390 四步及可选代码逐块 Tab，焦点可见、方向键读到行末、回车复制原文并播报。页面无横滚，axe 无 scrollable-region-focusable。|
|#64|详情、展厅与 vite-react 消费者中 Enter 打开 Select，从已选项向下移。比较移动前后实际样式，焦点跟随且原选中标记保留，Enter 确认、Escape 退出、受控值正确。|
|#68|Progress 60% 与低百分比采样轨道、填充两端和渐变有效区，排除圆角抗锯齿，最低 3:1。补 reduced-motion 不确定态，留实际截图像素，不能只读变量。|
|#69|DatePicker 输入组开关日历、聚焦、禁用，对比普通 Popover 和基线消费者。三密度下分隔边框、圆角、内距、字号和前景不被共享触发器样式覆盖。|
|#70|ContextMenu selection 在 390 宽相对 (145,20) 右击，延长 Volume 译文。320/390 左右边缘根菜单与子菜单可换行、留碰撞边距、不越界，键盘导航及 Escape 还焦。|
|#71|Tooltip Four sides 长文案，四向 × start/center/end，含偏移、贴边 shift、flip。箭头连接边缘并指入触发器，无法定位则隐藏。复核悬停内容、键盘开关与减少动态。|

|P4 演示|入口与通过信号|
|---|---|
|A|从首页 Grid 区和展厅 #grid 进入 components/data-grid/，跑 basic、columns、controlled、realtime、manual-sorting。核排序、选择、固定、拖宽、重排、显隐、空态、长标题、键盘和固定行高。|
|B|展厅 #grid-stress 运行 100000 × 12，双边固定、拖宽排序选行、滚至末行，逻辑总量与 handle 可见范围相符。启停更新后身份不漂移，暂停值稳定。|
|C|从官网及展厅核终端目标，再直开 /xui/demo/?static=1，清偏好看 AAPL 默认布局。留 Positions、Orders、Log、选单详情、确认、策略、View、选股、空持仓、非法表单、调整布局与 P4 九种探针稳定截图。|
|D|live-demo/ 内嵌及独立 /xui/demo/ 动态模式，换标的核报价、盘口、订单 Mark，暂停稳定、Tick 一步、恢复连续。模拟委托取消不增单、确认仅一单，Toast、详情、列表、日志一致。拖分栏刷新保比例，重置回默认。|

## 开发前取证与同环境复验

开发前固定上述提交和生产构建，导出路由、实际标题 ID、链接、示例和静态文件清单。前后使用同浏览器版本、设备、DPR、字体、网络、缓存条件、主题、语言、视口、密度、数据与操作位置，记录构建标识和采集时间。下表均待采集。

|页面矩阵|前后证据|
|---|---|
|首页、目录、CP05 各样本、四指南、展厅、Live Demo、404|双语 × 双主题，default 下 1440×900 全页、320/390 窄屏及关键操作截图。其余视口、放大与三密度按逐项矩阵留记录。新页面只留新图，缺旧状态注明原因。|
|全部详情、样板与终端|CP05 样本逐个附三类图及状态差异，其他逐页附全量核对表。附历史问题、A–D、无 JS、拒权、断载、菜单还焦与首绘证据。|
|首页、长 DataGrid 详情、目录、展厅、四指南、Live Demo|同配置多轮记录首屏内容出现时间（FCP 及标题可见时间）、请求和传输体积、到首次预定操作生效时间、布局偏移 CLS。保留原始值、中位数及变化率，冷暖缓存分列。基线为零列绝对差。关键指标多轮回退超过 10% 列影响、原因和可复验结果，不能单跑定论。|

- 对照实际绘制前景和背景，普通文字 ≥4.5:1，适用大字、必要非文字标记及焦点 ≥3:1。独立验双主题语法、图标、图形、选中和预览，不只靠颜色。图片有替代文本或装饰语义。比较 axe 与手动键盘结果，无新增违规。报告设计偏差、剩余限制和证据链接。
- 在 /xui/ 和合法本地 base 直开、刷新、后退、切语言并禁 JS 读取所有原路由，含 /xui/en/components/button/。逐项核静态 HTML 的标题摘要、示例说明和代码、Props、主题和无障碍内容。对 JSON、llms、Markdown、TSX 同时验点击、直取、响应类型和实际正文，拒绝返回 SPA 壳的假成功。核 demo 独立启动。首屏不依赖外网字体、巨型动效或视频。

### 架构阶段影响和风险

- apps/docs/src/pages 下 HomePage、ComponentsPage、ComponentPage、GuidePage、DesignSystemPage、DemoPage、NotFoundPage 与 components 下 DocsShell、Nav、TableOfContents、HomeForm、三种 Toggle 共用导航与偏好。关注 App、router、base、i18n、main、entry-server、styles.css 的静态首绘、存储异常、hydration 闪色、hash 滚动和 sticky 遮焦。
- ExampleFrame、ExampleProviders、CodeBlock、Markdown、PropsTable、StatusBadge、showcase 和 generated/examples 涉及局部滚动裁剪浮层、portal 继承、重复 ID、重挂丢状态及压力样板拖慢首屏。保留真实控件焦点与剪贴板失败路径。
- docs.ts、generated、public、scripts/docs、scripts/site 与终端组合产物跨越多处 base 和语言边界。重点防 SPA 拦截静态文件、重复前缀、404 丢路径、iframe 空载或双滚动、机器契约与网页漂移。

## 需求确认与待决点

以下建议待主人或架构阶段确认，不计作通过。

1. **安装目标版本（主人）**。#82 要求正确可复制命令，仓库、npm 与两处命令不一致。建议公开安装锁定 `pnpm add @xunserver/xui@1.0.0-rc.0` 并实装复核对应示例，另标仓库 rc.1 的本地 tarball 验证方式及差异。交付再查 registry，不暗示 rc.1 已发布。
2. **展厅地址（架构）**。#82 建议 playground/，已有双语 design-system/。建议沿用后者作为唯一页面，导航显示 Playground，无新增别名需求时不另开路径。
3. **搜索标识（架构）**。#82 提及已支持导入标识，docs.ts 的 searchText 未直接索引 imports/importPath。建议明确补入公开导入串，验子路径精确检索，包根匹配按真实 imports 返回。
4. **缺页回退（架构）**。assemble 当前 404.html 基于首页并替换历史路径，NotFoundPage 只有首页和目录链接。建议保留未知路径与语言，直接提供搜索或链接到对应语言目录搜索，分别验静态托管与客户端导航。
5. **时间来源与计时（主人）**。manifest 有 sourceHash 无构建时间，#82 未给 30 秒任务的统计门槛。建议标注可追溯的构建时间及来源，初访走查逐次记录到成功复制的耗时，超时列卡点，不自行推定用户达标比例。
6. **终端语言（主人）**。双语站点共用一个终端，现有 DemoPage 中文页标题仍为英文。建议完整本地化两种站点外壳、入口与失败提示，两侧都执行 A–D，终端内部保持 #81 语言契约，若要求新增终端翻译需明确范围。
