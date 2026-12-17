# XUI 2.0 P5 — 官网、双语文档与 Playground 架构任务书

## 1. 目标、范围与不可变契约

按 [#82 及确认评论](https://github.com/xunserver/xui/issues/82) 和 [需求矩阵](P5-REQUIREMENTS.md) 拆分，起点 ed1d42067bd1f32b7260671318de93f5d72bcb36，改造前证据取 906f41f75bed6276a2c315772302c5060f478bd9。23 组全部待实测。保留 #53，交 #83 同版复验，不发布 npm。

沿用 Vite、React 预渲染与现有静态站。唯一主要参考 [Linear](https://linear.app/)，使用 XUI 自有品牌、#77 语义 token/图标/动效及 #78–81 真实控件。按需求「统一视觉与交互」的字阶、间距、首屏和响应式目标验收。双主题各自设计连续表面，营销装饰限首页，禁自动轮播和重特效。新自定义样式和钩子使用 x- 前缀，限站点容器。严禁覆盖公开控件修图、恢复旧多包路径、改 Core API、DataGrid 引擎、终端业务或引入远端搜索、采集、后台、在线 IDE。保留全部双语页面、锚点、示例、Props、机器文件与键盘能力。

## 2. 兼容性核实与现状入口

以下未注明的应用文件相对 `apps/docs/src/`，页面在 pages/，控件在 components/，React 文件后缀为 .tsx。

|入口与调用关系|现状与迁移责任|
|---|---|
|apps/docs/index.html → main → hydrateRoot，entry-server 的 render/titleFor → App/renderRouteTitle|两端共用 App。index 已在首绘前恢复首页语言、主题和密度。App 监听 popstate、代理链接、更新 title/lang，navigate 无条件回顶，静态排除漏 demo。router.ts 的 parseRoute/routePath 与 base.ts 的 stripBase/siteHref 由 F02 统一处理。|
|App → DocsShell → Nav、LanguageToggle、ThemeToggle、DensityToggle 与 RoutePage|现有统一侧栏、移动 details、skip、header/footer。i18n.ts 的 ui(lang) 加各页内联文案并存。F03 负责分布局和共享文案。ComponentPage 调用 TableOfContents，现用固定偏移 IntersectionObserver，改为共享吸顶高度。|
|HomePage → HomeForm；ComponentsPage 与 Nav → docs.ts|现有邮箱示例和安装文案分散。目录和侧栏消费分类、本地化名称及 searchComponents。F01 供数，B01/B02 分别重组。|
|ComponentPage → StatusBadge、ExampleFrame、PropsTable、TableOfContents，未知 slug → NotFoundPage|docs.ts 从 generated/manifest.json、examples.tsx、llms.ts 供数。ExampleFrame 用 exampleComponent/exampleSource 和 ExampleProviders，复制逻辑独立。R01/R02 统一源码与完整 API。|
|GuidePage 按 router.ts 的 GUIDE_SLUGS 分发 → CodeBlock、Markdown、rewriteMarkdownLinks|安装与主题有内联代码，AI 和网格需保留原始材料、链接和转义。R03/R04 复用 R01。|
|DesignSystemPage → showcase/ 下 P1Forms、P2Overlays、P3Data/Desktop/Display/Navigation/Workbench、P4Grid 各 Showcase|保留 showcase.css、各局部 CSS、showcase-data.ts、p4-grid-data.ts 的样板与探针，B03/B04 在原页加状态控制。|
|DemoPage → siteHref('/demo/') iframe 与独立链接；NotFoundPage → 首页/目录|现有 iframe 起始高度 760，标题固定英文。未知指南或普通路径由 RoutePage 分发，未知组件另走详情兜底。F02/F04 统一缺页与宽工作区。|
|scripts/docs/frontmatter.mjs、routes.mjs、build.mjs → generated/ 与 apps/docs/public/；check.mjs 查漂移|源为 docs/components 及真实 TSX 等。apps/docs/package.json 先生成再 Vite 客户端和 SSR 构建，scripts/docs/prerender.mjs 按 generated/routes.ts 写 dist HTML、Markdown 和源码。F01/F05 保持可重复生成。|
|scripts/site/assemble.mjs → site-dist，preview.mjs → 4192|组装 docs 与 examples/trading-terminal/dist，改写 base，404.html 现复制首页且 replaceState。预览固定 /xui，类型表缺 .tsx。F02 改静态回退和类型，F05 对照生产内容。|

## 3. 决策落点与模块契约

1. **F01 事实源**。docs.ts 暴露共享摘要，按 manifest 分类计算 Core 与总条目、例数、tokens、官方 trading- 主题（对照 packages/xui/package.json exports，排除 company）、Grid beta、包版本与 releaseStage。密度复用 Toggle 的合法值集合。新增 site-facts.ts 供首页与指南共享安装片段，命令仅 `pnpm add @xunserver/xui`，移除错误独立样式安装项。按 main 与 packages/xui/src/theme、styles.css、data-grid/styles.css 及包导出核验，示例先引包内 theme/trading-dark.css 或 theme/trading-light.css，再 styles.css，按需 data-grid/styles.css，最后可选 Tailwind 桥。Button 从包根导入。仓库 RC 与 npm latest 分列核实，页面不声称仓库版本已发布。
2. **F01 构建时间**。在一次 docs 构建入口生成 UTC ISO 时间，传给两个 Vite 构建共用（同一环境变量与 define，开发模式给明确来源），首页标“站点构建时间 / Site built”及来源，证据关联 sourceHash、提交和日志。禁止在 React render 取当前时间或污染机器清单。
3. **F01 搜索**。searchText 补 imports/importPath，完整包子路径按公开 specifier 精确匹配，包根按真实导入集合匹配，普通词 trim、忽略大小写并保留原字段。Nav、目录、404 共用函数和结果计数语义，输入状态各自持有，路由/语言变化及移动菜单关闭清空。404 直接提供搜索和同语言目录。
4. **F02 URL**。按 URL.pathname 校验同源、base 和页面路由，query/hash 独立保留。仅接管合法页面普通点击，其余保留浏览器行为，包括下载、修饰键、target、静态资源和 demo 子树。未知地址原样进入缺页，组件 slug 再查 manifest。语言切换只换语言段。独立预渲染缺页，通用 404.html 内提供两语原生恢复链接，禁用首页重定向；有脚本时按原 pathname 选择语言，使用与首屏匹配的树 hydration 或专用空挂载点渲染，避免用首页 hydrate 缺页。单个静态 404 文件在无 JS 下无法按请求路径动态选语言，保留双语恢复入口并记录托管实测。
5. **F03 布局**。DocsShell 按 route.kind 选择品牌首页、目录浏览、阅读（指南/详情）、宽工作区（展厅/实例），缺页用简洁单栏。共享顶栏和页脚，首页无全树，目录自带分类，阅读页独立左栏及可收纳页内目录，宽工作区释放两侧空间。styles.css 仅管公共排版、布局与断点。响应式 header 实测高度同步 CSS 自定义属性，锚点和焦点设滚动留白，TOC 共用偏移。F02 在目标挂载后处理直达、跨页、hashchange 和历史恢复，只有新页面无 hash 才默认回顶。
6. **B03 唯一展厅**。保留双语 design-system/，导航显示 Playground。F01 先约定分类到锚点映射，详情/指南链接使用同一表。分类跳转可定位旧段，无 JS 保留原内容。DM01 外壳、错误、入口双语，终端仍按 #81，双语各跑 A–D。30 秒从初访到成功复制逐次计时，无达标比例。

## 4. 会话、文件所有权与分支规则

仅三名开发会话。F 在 feat/p5-site 主持集成、自测和评审期全部专职修复。F03 合入后从同一提交分两个独立 worktree，B 用 feat/p5-brand，R 用 feat/p5-reading，F 同期做 F04。各自在独立构建目录运行，固定端口测试错峰。任务表即写入白名单，默认只读其余文件。

- F 独占公共入口、路由、i18n.ts、styles.css、构建脚本、已有跨域测试与配置、生成物和证据。F03 前冻结共享文案键、CodeBlock 现有调用签名、TOC items/lang、布局容器、搜索与事实接口、展厅锚点。新增页面文案由各自页面旁的双语字典管理，双方均不得修改公共文件。缺键由 F 在合并时串行补。
- B/R 各自可新增同名页面私有 CSS、子模块与字典，分别放 pages/brand/ 和 pages/reading/，由页面导入。B 不改 CodeBlock，R 保持其原调用兼容。测试每任务独占新增 `tests/browser/docs-p5-<任务小写编号>.spec.ts`，F01 扩 docsSpecPattern 覆盖数字并用 --list 验只入 docs 项目。站点组装断言仅 F 写 tests/site/。生成文件只允许脚本产出，子分支不提交。
- 每行先写失败测试，核失败原因，再最小实现、复跑和独立提交。B/R 完成后停止写入。F 按 F04 → R → B → F05 → F06 合入，先接公共源码体验，再接首页调用。接口冲突由 F 统一处理，不并行改同文件。每次合并重建并复测相关页，失败定位到具体提交后修复或撤回该步，保持已有证据。

## 5. 可执行任务与依赖

表中验证为开发最小检查，完整验收见 §7–8。每行负责人同时交中英文实现、测试与复验入口。

|编号/会话|前置|可写文件与工作|验证方法|
|---|---|---|---|
|F01 / F|起点|docs.ts、site-facts.ts、apps/docs 的 package.json、vite.config.ts、src/env.d.ts、scripts/docs/ 新构建入口、playwright.config.ts、tests/docs 新增事实与搜索测试。落实 §3 数据、安装、分类链接、时间与测试发现。|构造计数变化、company 排除、精确子路径和根导入集合断言；双构建时间相同，机器文件无 diff，核测试列表。|
|F02 / F|F01|App、router.ts、base.ts、main、entry-server、NotFoundPage、LanguageToggle、apps/docs/index.html、scripts/docs/prerender.mjs、scripts/site/{assemble,preview}.mjs、tests/site/site.spec.ts。落实 URL、404、首绘和静态分流。|两套 base 直入、刷新、前后退、同页换语言、拒存储、慢 JS、禁 JS；未知路径 HTTP 404 保址，静态点击与直取比正文。|
|F03 / F|F02|DocsShell、Nav、TableOfContents、三 Toggle、i18n.ts、styles.css、assets/ 品牌资源。实现四布局、当前态、移动菜单、搜索、TOC 和偏好。|逐路由查 title/lang/aria-current，长侧栏当前位置、搜索清空/播报、Escape 还焦、skip、200% 与 hash 顶边实测；切主题不重挂。|
|F04 / F|F03|DemoPage、专属 DemoPage.css、tests/site 新增 demo 测试。可用高度随视口调整，始终保留独立 CTA，检测同源终端实际控件就绪，超时/空文档显示恢复入口，允许迟到成功。|拦截 iframe、阻断脚本、恢复加载；键盘进出、内外滚动、三 skin 与窄屏说明，跑 C/D。|
|R01 / R|F03|CodeBlock、Markdown、ExampleFrame、ExampleProviders。复用原始字符串复制与状态播报；源码展开不卸载预览，Reset 只重建当前例；保留原链、SSR 可读代码和失败提示。|复制成功/拒权/手选、长行键盘、转义、跨例焦点/Toast/id 隔离；展开后输入仍在，重置只影响目标。|
|R02 / R|R01|ComponentPage、PropsTable、StatusBadge。接分类回链、可复制导入、原章节和 TOC，按 part 呈现完整类型、默认值、主题钩子和键盘表。|遍历 manifest 对照 SSR，核复杂类型、缺翻译提示和英文入口；按 CP05 逐例实操。|
|R03 / R|R02|GuidePage 安装和主题分支。接 F01 片段与 R01 代码，编号步骤、可选桥、真实局部表单与 token 分类。|双语逐块 #65，实装 Button/Field；比实绘色值、高度、三密度与局部自定义作用域。|
|R04 / R|R03|GuidePage AI 与 DataGrid 分支、四指南公共排版。链接原始产物、公开类型、五例、展厅与终端。|禁 JS 核三步指令、链接与原文；实操 Grid，核限制、单 H1、旧锚点和长文缩放。|
|B01 / B|F03|HomePage、HomeForm。品牌首屏、模拟工作台、邮箱、五组精选、Grid、主题对照、AI、快速开始及页脚所需内容（共用页脚由 F03 渲染）。|1440/1280 首屏与移动 CTA、5–8 条记录联动、非法聚焦与本地保存、断载可读、复制与安装同源。|
|B02 / B|B01|ComponentsPage。动态摘要、分类跳转、轻量真预览、搜索及空态。|逐语言逐条唯一详情链接、Tab 次序、无嵌套交互、3/2/1 列和搜索计数，核无批量 timer/portal。|
|B03 / B|B02|DesignSystemPage、showcase/ 除 P4GridShowcase 与 p4-grid-data.ts 外文件。九类导航、局部主题密度、可组合真实状态、Reset、原例与源码链接。|逐控件断言真实 DOM、焦点、回链和重置，局部与全站偏好互不污染；旧 hash 逐个直入。|
|B04 / B|B03|DesignSystemPage、showcase/P4GridShowcase.{tsx,css}、p4-grid-data.ts。接局部控制、专项入口、终端和压力样板，避免其他页面启动大数据。|A/B 及三密度固定 rowHeight，核可见范围、更新启停、身份与复位。|
|F05 / F|F04、R04、B04 均合入|上述站点文件串行整合，tests/docs、tests/browser/docs*.spec.ts、tests/site、必要的 tests/architecture 站点断言、生成物及 §8 允许的基线。|执行 §8 全套，核双语与静态清单差集、视觉差异归因，修完重新构建。|
|F06 / F|F05|docs/release/p5/ 证据和索引；若评审发现问题，F 独占回到对应任务范围修复并重走 F05。|冻结 SHA、构建及矩阵，按 §9 分发，同版本复验，缺证不放行。|

## 6. 集成顺序与阶段门禁

1. F01 先核对改造前清单和取证进度，不修改基线。F01 → F02 → F03 后交付一个可构建提交，附两套 base、接口和 docs 测试发现记录。保留 StatusBadge 调用兼容（目录与详情共用）。共享壳改变导致的旧标题、侧栏或布局断言由 F 在 F03 同步更新，允许 F02–F03 按依赖顺序提前修改 F05 列出的已有跨域测试，仅 F 使用该权限。
2. F04、B01→B04、R01→R04 并行。B/R 提交前跑 `pnpm docs:build`、`pnpm typecheck`、`pnpm exec playwright test --project=docs` 加各自 spec 路径。故障附失败步骤和截图，涉及共享边界交 F 合并后修复。
3. F 在集成分支依 §4 合入。任何新增页面横滚、焦点丢失、假成功、静态文件变 HTML、机器清单漂移、控制台 hydration 错误都阻止冻结。F05 通过后冻结产品 SHA，F06 的报告单独标注被测 SHA，不用报告提交替换产品标识。

## 7. 验收逐条映射

任务负责人落实整行需求，以下为最易漏的验证点。每项都继承需求稿对应行全部条件和「全」矩阵，由 F05 集成重验、F06 索引。

|验收|任务|检查点|
|---|---|---|
|H01|B01、F03|双语品牌标题、原生三 CTA、首屏预览与导航无挤压。|
|H02|B01|工具栏、分组、状态列表、详情选行/Tabs/开关与邮箱错误、成功。|
|H03|B01、F01、F03|动态摘要与时间来源、五组精选、网格、局部对照、AI、安装、全页脚。|
|H04|B01、F06|禁 JS、阻字体图片与 hydration，真实消费者对照，计时主线。|
|SH01|F03、F02|当前项、图标名称、移动还焦、新标签与 title/lang。|
|SH02|F03|Tooltip、VisuallyHidden、DataGrid 深链当前项可见，独立滚动与原生链接。|
|SH03|F01、F03、B02|Button、按钮、DataGrid、表格、tooltip、空白、大小写、无结果、清除与换页；精确检索 @xunserver/xui/data-grid，拒绝截短或多余后缀误配。|
|SH04|F02、F03、R02|examples、when-to-use、notes、api、theming、accessibility、related 按内容出现；后退、语言切换、末段高亮和收纳。|
|SH05|F02、F03|存储异常、刷新、首绘、局部 scope、输入与滚动保留、地标。|
|CI01|B02、F01|分类顺序、说明与计数、真实缩略展示、Utility 语义。|
|CI02|B02|ButtonGroup/IconButton 等实际匹配、条目与例数、长路径、焦点和空态恢复。|
|CP01|R02|面包屑、本地化摘要、since/稳定性/导入、缺译回退和速达。|
|CP02|R01|逐例 source、原链、复制拒权、Reset、浮层和 SSR。|
|CP03|B03、B04、R02|Actions、Forms、Overlays、Feedback、Navigation、Desktop、Display、Table、DataGrid 九类；Button variant/size/loading/disabled、Input invalid/disabled、Select 值、Tabs manual/auto、Dialog/Popover/Dropdown 开关、表格选择与数据、Progress 值、Toast tone；确定性复位、文档与真实对应源码。复用已有例时链接 publishedPath，新增组合由 B 在 showcase 下独立成文件并用 Vite raw 引入同一源码供阅读复制，不拼接伪代码。|
|CP04|R02|DataGridState/Column/Handle、定位、Tabs、native props、type shapes、必填与缺省、公开 classes/data/变量、Kbd、Related。|
|CP05|R02、F05|全量路由与示例清点，需求列出的 17 样本逐个预览/源码/API 三图，补 Drawer 和 ContextMenu，实操全部列明状态。|
|G01|R03、F01|分步安装、CSS 顺序、可选配置与真实复制。|
|G02|R03|同表单双主题、三密度、size 区别、颜色与非颜色 token、CSS-only 与桥。|
|G03|R04、F02|llms/JSON → Markdown → TSX 与主题，指令可复制，原始响应正确。|
|G04|R04、B04|beta、Table 边界、稳定 ID、受控与实时、五例、限制及终端入口。|
|G05|R01、R04|Markdown 层级、语法与原文一致、长行、链接、复制和旧锚点。|
|DM01|F04|宽屏工具和底栏、窄屏限制、加载失败恢复、独立皮肤、键盘进出。|
|NF01|F02|两语言 components/missing/、guides/missing/、unknown/ 原路径、搜索、首页与目录，合法深链零误判。|

### 历史问题和演示

由下列首个任务主责，其他任务补同类入口。F05 同时从首页、展厅和详情复验，双语均执行 A–D。完整步骤按需求「可运行演示与复验入口」。

|入口|任务|可观察结果|
|---|---|---|
|#64|R02、B03|详情/展厅/vite-react 中 Enter 开 Select，下移焦点与原选中样式独立，确认及 Escape 正确。|
|#65|R03、R01|320/390 所有安装含可选块逐个 Tab、方向键至末、回车复制与播报，axe 无 scrollable-region-focusable。|
|#68|B03、R02|Progress 60% 和低值采样两端及渐变，排除抗锯齿，最低 3:1，补 reduced-motion 不确定态。|
|#69|R02、B03|DatePicker 三密度开关、焦点、禁用，对比 Popover 和消费者的边框、圆角、内距、字体与前景。|
|#70|R02、B03|390 相对 (145,20) 右击 selection，延长 Volume，320/390 两边缘根/子菜单换行、碰撞、键盘与还焦。|
|#71|R02、B03|Tooltip Four sides 长文本四向三对齐，offset、shift、flip、箭头连接或隐藏，悬停、键盘和减动。|
|A|B04、B01、R04|首页与 #grid 到 basic、columns、controlled、realtime、manual-sorting，核选择排序、固定拖宽重排显隐、空态长标题、键盘与行高。|
|B|B04|#grid-stress 100000 × 12 双边固定、拖宽排序选行至末，handle 与逻辑总量、更新身份及暂停稳定。|
|C|F04、B03|清偏好直开 /xui/demo/?static=1，AAPL 默认、Positions/Orders/Log、详情与确认、策略、View、选股、空态、非法表单、布局和九探针截图。|
|D|F04|内嵌与独立动态换标的、报价盘口与 Mark、暂停/Tick/恢复、取消零单确认一单、Toast/详情/列表/日志一致，分栏刷新与重置。|

## 8. 测试、CI 与证据

- **现有断言**。tests/site/site.spec.ts 的未知路径回首页断言随 F02 替换为真实 404 状态、语言、URL、恢复操作；language.spec.ts 与 language-rules.ts 同步导航和文案，保留技术名词与终端边界。tests/docs/{artifact,examples,links,manifest,font-coverage}、tests/browser/docs.spec.ts、docs-a11y、docs-forms、docs-overlays、docs-showcase、docs-p2/p3/p4 系列逐项检查旧标题、选择器、控件层级和布局假设；优先保留探针与行为，仅迁移实际变化的预期。核 tests/architecture/p4-grid-terminal.test.ts 的项目匹配和旧路径断言，保留原覆盖。
- **新增回归**。F01 事实与搜索单测，F02 tests/site 用真实 HTTP 与浏览器点击全量静态产物、404 和路由，F03 测当前态/菜单/hash/首绘，F04 测 iframe 故障。B/R 按 §5 新 spec 覆盖目录、工作台、Playground 控制与状态隔离、API、复制和指南。分清 docs preview 和组装站，终端联调用 playwright.site.config.ts。无 JS 逐路由比标题、摘要、示例说明与源、Props、主题、无障碍和链接。由 manifest.path、publishedPath、source 对照 docs/components/examples、发布 docs/examples、双语 docs/components Markdown、components.json 与 generated/manifest.json、llms.txt 和 llms-en.txt，检查 MIME、字节、base 和非 HTML 响应。
- **基线**。docs-visual.spec.ts 的页面截图与中英文差异断言需更新取景和新布局，执行 `pnpm docs:visual:evidence`，留前后图，与 `pnpm terminal:visual:evidence` 分开归档。visual.spec.ts 的公开组件截图预计不变。先跑 `pnpm test:visual`，逐图看 expected/actual/diff，排除字体、平台和站点污染。仅确认合理变化时在同 CI 环境用 `pnpm test:visual:update` 重生，逐张审 tests/visual/__screenshots__，再 `pnpm contracts:update` 核 frozen-visual.json 并重跑检查。scripts/contracts/snapshot.mjs 的 frozen-css.json 取包 dist 样式和主题，不应随站点 CSS 改变；若 CSS、tokens、API 或机器契约漂移先查源并回退越界改动。禁止删图、跳测、放宽容差、批量接受无关更新或加前缀豁免。
- **复跑顺序**。按 CI 锁文件和 Chromium 环境，依次 `pnpm install --frozen-lockfile`、`pnpm exec playwright install chromium --with-deps`、`pnpm verify`、`pnpm docs:check`、`pnpm test:docs`、`pnpm terminal:build`、`pnpm bench:data-grid:check`、`pnpm test:browser`、`pnpm test:visual`、`pnpm contracts:check`、`pnpm verify:release`、`pnpm site:check`。保留 tests/architecture/no-xui-prefix.test.ts、CSS 层序、消费端、axe 和打包检查。先留存各轮 test-results，最后 site:check 会按 /xui/ 重建；切回本地根前重跑 docs:build。交付前 `npm view @xunserver/xui dist-tags versions --json`，空项目用页面命令实装运行最小例，另验本地包，记录实际解析版本与差异。

## 9. 风险与冻结交接

|风险|复验与处置|
|---|---|
|浮层被裁、跨例污染|R01 普通预览外层保持可溢出，不用 transform/裁剪做圆角；仅代码、宽表和网格内部滚动。保留每例 Locale/Tooltip/Toast provider、独立 ID 和稳定 key，按公开 portal 行为实查局部主题、边缘菜单、外点、Escape 与还焦。若纯消费者也失败，附最小复现上报，不写站点补丁。|
|偏好闪色、滚动错位|F02/F03 保留 head 白名单恢复，默认 trading-dark/default，服务端与首次 React 树一致，挂载后同步控件，禁存储降级。阻塞主脚本逐帧验 html 属性、实际背景、hydrate 日志；逐个旧 ID 比目标顶边和 header 底边，含 #foundations、#controls、#tools、#workbench、#p1-components、#grid、#grid-stress。|
|静态误路由、404 与终端空载|F02/F04 比 / 和 /xui/ 直接响应、站内点击、刷新、带 query/hash 和新标签，必测 /xui/en/components/button/。区分本地 MIME 与实际托管结果；iframe load 事件不能单独判成功。|
|首屏变慢、视觉或无障碍退化|F06 按需求开发前取证矩阵匹配浏览器、设备、DPR、字体、网络、缓存与数据。首页、长 Grid 详情、目录、展厅、四指南、实例分冷暖多轮报 FCP、标题可见、请求与传输、首次操作生效、CLS 的原值/中位数/变化率，零基线报绝对差。多轮回退超过 10% 给原因、影响和复测。实绘普通文字 ≥4.5:1，大字、必要非文字及焦点 ≥3:1，补 axe、触摸、键盘与 reduced-motion。|

F06 在 docs/release/p5/ 建索引，列产品 SHA、构建 UTC、sourceHash、产物校验值、环境、命令日志、路由/锚点差集及每项 URL、配置、步骤、实际、证据和通过/失败/N/A（依据与替代覆盖）。全部执行中文/英文 × 两官方主题 × 三密度 × 1920×1080、1440×900、1280×800、1024×768、768×1024、390×844、320×844，另做桌面 200% 和终端 company。按需求全部页面留 default 双语双主题 1440 全页、320/390 前后图与操作证据，缺旧图标原因，不能补造。冻结同一份 site-dist，使用 `pnpm site:preview` 访问 /xui/ 和 /xui/en/。

- **需求验收**从 23 行和主线表开始。鼠标与纯键盘分别从双语首页 → 目录搜 Button → 试用 → 复制比源 → API → 主题/密度 → 同页换语言 → 安装 → Playground → 终端，窄屏补触摸。逐次记到复制耗时、用途复述与超时卡点。
- **UI 与交付**从同状态前后截图、消费者对照、CP05 三图、历史问题、A–D、设计偏差和性能表开始，复看实际页面与浅色质量。
- **代码与回归**从起点到冻结 SHA 的 diff、CI 日志、打包导出、静态清单与基线差异开始，核无越界和覆盖削弱。
- **独立测试**用同 SHA 干净构建重复 §8，另对冻结产物黑盒复走 §7、断载、拒权、无 JS、缩放和历史恢复。失败交 F 补失败测试后修复，重新冻结并通知四路复测，旧结果不冒充新版本。

## 10. 本次交付边界

仅规划，未实施或判定验收通过。六项决定按 #82 评论执行，取代需求稿末尾建议。实际 registry 版本、托管 MIME 与单文件 404 禁脚本表现均需留实测证据；若与目标冲突按影响上报，不自行降低标准。

## F03 冻结接口

F03 合入后，B（首页/目录）与 R（阅读/指南）并行期间不得修改公共文件；以下接口与选择器保持稳定，缺共享文案键统一由 F 在合并时串行补入 `apps/docs/src/i18n.ts`。

### 布局容器与滚动契约

- 根容器：`.docs-shell`，并带 `data-x-layout="home|catalog|reading|wide|missing"` 与 `data-x-mobile-open="false|true"`；首页无侧栏与组件树，目录无侧栏，阅读（component/guide）有 `.docs-sidebar` 独立滚动导航，宽工作区（design-system/live-demo）释放两侧且主区最大 1500px，缺页为 820px 主区 / 760px 内容单栏。
- 主体：`main#main.docs-main` 是唯一主地标；页面内容沿用 `.docs-page`。阅读页分栏使用 `.docs-page-layout` + `.docs-toc`（ComponentPage 既有结构）。
- 顶栏：`.docs-header`，品牌 `.docs-brand`/`[data-testid="docs-brand"]`，主导航 `.x-site-topnav`（`header-components`、`header-docs`、`header-playground`、`header-demo`、`header-github`），右侧 `.docs-header-actions`（AI 指南、manifest、语言、主题、密度、移动菜单按钮 `[data-testid="docs-mobile-nav"]`）。
- 移动菜单：按钮 `[data-testid="docs-mobile-nav"]` 控制 `#docs-mobile-navigation`（阅读页为 `.docs-sidebar`，其余为 `.x-site-mobile-panel`），`aria-expanded` 与 `data-x-mobile-open` 同步；Escape 关闭并把焦点还给按钮；路由/语言变化、选择链接和关闭菜单清空 Nav 搜索查询。无 JS 时 `<noscript>` 样式展示同一导航。
- 高度与留白：`--docs-header` 由 DocsShell 在挂载、字体就绪、尺寸变化时按真实 header 高度写回 `document.documentElement`；锚点滚动留白固定为 `--docs-header` + `--x-space-4`（App 与 TableOfContents 共用）。`--docs-sidebar` 在阅读布局为 248px、宽工作区为 64px（供 P3Workbench 宽度公式复用），`--docs-toc` 为 200px，`--docs-content` 为 900px。

### 共享组件与文案

- `i18n.ts` 的 `UiStrings` 保留全部既有键；F03 新增共享键：`primaryNavLabel`、`navComponents`、`navDocs`、`playground`、`github`、`menuToggle`、`menuClose`、`clearSearch`、`searchResults(count)`、`footerNavLabel`、`footerCompose`、`footerDocsLinks`。B/R 的新页面文案放各自 `pages/brand/`、`pages/reading/` 私有字典，不改公共 `i18n.ts`。
- `CodeBlock` 调用签名冻结：`{ code, label, copyLabel, copiedLabel, testId }`；R01 可复用内部实现但保持原调用兼容。
- `TableOfContents` 签名冻结：`{ items: TocItem[]; lang: Lang }`，`TocItem = { id: string; label: string }`；活动态 `aria-current="location"`，滚动监听按 `--docs-header` + `--x-space-4` 计算，不读取页面私有偏移。
- 偏好控件：`ThemeToggle`/`DensityToggle` 保持 `data-testid="docs-theme-toggle"`、`docs-density-toggle` 与 `aria-pressed`/当前标签语义，密度合法值复用 `docs.ts` 的 `DENSITIES`；`LanguageToggle` 保持 `data-testid="docs-language-toggle"` 与 `class="docs-header-link docs-language-toggle"`。
- 搜索界面：Nav 唯一实例由 DocsShell 在阅读侧栏或移动面板中渲染，保持 `data-testid="docs-nav-search"`、`docs-nav-search-clear`、`docs-nav-search-status`、`nav-category-*`、`nav-<slug>`、`nav-demo`、`nav-design-system`；搜索状态由 Nav 自持，路由/语言/关闭菜单时清空，计数为 `searchComponents` 结果数。
- 事实与搜索接口沿用 F01：`docs.ts` 导出的 `manifest`、`siteFacts`/`computeSiteFacts`、`DENSITIES`、`searchComponents`/`searchText`、`searchComponents` 第三参数可选组件数组；`site-facts.ts` 的安装片段与版本事实；展厅分类到锚点映射为 `SHOWCASE_CATEGORY_ANCHORS`、`showcaseAnchorForCategory`、`showcaseCategoryPath`（actions→controls、forms→p1-components、overlays/overlay→overlays、feedback→p2-feedback、navigation→navigation、desktop→desktop、display→display、table/data→data、utility→tools、data-grid→grid）。
- 视觉边界：新站点样式名使用 `x-` 前缀，站点私有 `data-*` 钩子统一使用 `data-x-` 前缀（`data-testid` 与公开组件钩子保持原约定）；公开 XUI 控件外观不在站点样式内覆盖；首页营销装饰仅限 `.docs-shell[data-x-layout='home']`；页面私有样式放 `pages/brand/` 与 `pages/reading/` 并由页面导入。
