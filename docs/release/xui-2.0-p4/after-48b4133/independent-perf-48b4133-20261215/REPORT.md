# P4 #81 独立性能专项复核报告（PR #147 / 产品 48b4133 对基线 5d2ce99）

**结论先行**：官方 250ms DOM 指标的 p50/p95 上升（官方报告 +72%/+55%）在独立低负载批次中可复现（独立 +126%/+110%，p95 6/6 对超 10%），但**不是** DOM 更新处理耗时回归。该指标 `domMutationDelayMs` 定义为 **MutationObserver 回调 → 下一次 requestAnimationFrame 回调** 的调度等待，而不是绘制或处理时间；250ms 恰等于 15 个 60Hz 帧，单次运行会锁定一个起始帧相位，跨次运行/变体的相位差会放大为 4–16ms 的整段偏移。额外平衡 8 个起始帧相位的对照显示：官方代理延迟基本完全一致（均值 15.819→15.760ms，−0.37%；p50 15.8→15.8ms；p95 16.1→16.0ms，−0.62%；0/5 对 >10%），调度等待也一致（9.547→9.495ms，−0.55%），实际帧内更新处理仅从 0.986→1.092ms（+0.106ms，约 0.1ms 计时分辨率一步，p50 1.0→1.1ms，p95 1.2→1.3ms）。20Hz publish p95 也有可复现的 >10% 表象，但在 20Hz 相位平衡对照中 publish p50/p95 完全一致（11.2/17.5→11.1/17.5ms，0/5 对 >10%），同样属于相位/节拍伪差。掉帧、滚动、20Hz DOM、拖宽 DOM 指标无 >10% 回归；拖拽 pointermove→rAF 的 >10% 为 0.1ms 级计时量化（绝对 +0.075ms）。**建议**：不要依据当前 250ms DOM 代理指标或 20Hz publish 指标要求产品性能修复；修复基准/采集脚本的计时定义（拆分调度等待与实际帧内处理，或强制相位平衡），并把拖拽 sub-ms 量化保留为已解释残余风险。若需追求绝对一致，可检查 after 版每单元格新增的 `<span class="x-data-grid-cell-content">` 包装与样式（`grid-cell.tsx` / `styles.css`）带来的约 0.1ms 帧内提交增量，但该量级不构成用户可见退化，也不是官方指标差值的来源。

## 1. 冻结提交与构建来源核实

| 项目 | 值 |
| --- | --- |
| 冻结 PR #147 HEAD | `c50053da8a073662b9c8edc4acdc36d29234fda1`（`feat/p4-grid-terminal`，核实时工作区 HEAD） |
| 产品代码提交 | `48b41337e20c3676979a49cc5ad8281fac9299c7`（`48b4133..c50053d` 在 `packages examples fixtures apps scripts package.json pnpm-lock.yaml` 的差异为 **0 文件**，后续仅证据/文档提交） |
| 基线代码提交 | `5d2ce999990d53d77396937b6df602fb64682de9` |
| 夹具源码 | `fixture-source`，文件哈希清单 SHA-256 `bcdde037e77ddb9583903535396ad9d012eb12876504b9249668b3b97915cb6e`（与官方 paired manifest 记录一致） |
| 官方夹具构建（本次运行使用） | baseline `main.js` `1009d7e5b9170b20bdd1935c9e8dc4982e7ffd86d725d4c9355dc78a5f116462` / `main.css` `43e83964fc8da35fc7931b093fc5d24d1d90a09c7690e74cf4f3bc33c5eb3195`；after `main.js` `b7a60996b51c914d49b45884c24fd2ad770a03faa5700395a33dcb0a207ebc5e` / `main.css` `e65ae7f2e01e5345116e2c7253aaabff24b5ffc3ca5a16be4483c816756dac00` |
| 官方脚本（未修改） | `browser-perf-paired.mjs` SHA `e04e3792e13a5b7f0ca70eb4a92a9dd5312516192a482ffb5b73fc87f9cc3064`；`scripts/collect-browser-perf.mjs` SHA `13a09f107a9bbb8aa046c48412442f455602823f28b6d2356192af7468f3e35b`；`scripts/serve-static.mjs` SHA `86791c29377a48490426b3d38276d007c98d31385c0f395e406e8cd7c3c76282` |

**独立构建来源验证**：用 `git archive` 在外部目录分别解压两个冻结提交，`pnpm install --frozen-lockfile` 与 `pnpm build` 重建 `@xunserver/xui`，再用官方 `build-fixture.mjs` 构建夹具。重建产物与官方夹具逐字节比较时仅 esbuild 的相对路径注释/包装键不同；归一化工作区相对路径前缀后，JS 与 CSS **完全一致**：

- baseline 归一化 `main.js` SHA `76ec5ae7786a1a99cccfa2ee55f877cb0ef6fab9f7a6d4289534a4bdc6a8f55c`，`main.css` `51c27317f2a48958433a2496f324f4e4e728c6b476230d486b7052fa3cc6dc80`
- after 归一化 `main.js` SHA `c1e0bd5ecc5384a372baee202429f8097f11d67344d2e49f6bb1fed919ebfd13`，`main.css` `cc6a1e8ecde813a029836efb64a03425a96d39505a43f7597d2079f013d6814c`

详见 `provenance/build-provenance.json`、`logs/provenance-*.log`、`provenance/*-fixture-dist/build-manifest.json`。独立重建 after 源码的 Node benchmark 检查通过（`logs/independent-after-bench-check.log`：`tolerance 50%, calibration 14.4ms, mounted rows 41`；原始值 `logs/independent-after-bench-raw.json`，结构指标 41/492/82/1000/1）。

## 2. 环境、协议与受扰披露

- **主机**：AMD Ryzen 7 5700G（8 vCPU），Ubuntu 24.04.5 LTS，Linux 6.8.0-151-generic x86_64，无暴露 GPU；Node `v24.21.0`，pnpm `11.25.0`，Playwright `1.55.0`，Chromium `140.0.7339.16`（`chromium-1187`，headless 默认参数）。
- **负载/种子/夹具**：官方 `100000 × 12`、`rowHeight=28`、视口 `1440×900`、网格高 `640`、`overscan=8`、`seed=81`、`streamSeed=424242`、250ms 30s + 20Hz 30s、210 帧滚动、拖宽、键盘、10 次切页；每次运行 fresh Chromium，使用 `taskset -c 0-3` 绑定与官方相同 CPU 集合。运行时间 2026-12-15T21:44Z–22:12Z。
- **低干扰监控**：主批次期间每 5 秒记录 `/proc/loadavg`、CPU0–3 计数与 top 进程（`logs/system-monitor-batch-1.log`，168 样本，L1 最小 0.38 / 平均 1.01 / 最大 2.11）。观察到的共享主机其他活动包括 `postgres`（~100%）、`api.test`、`go`、`compile`、`vet` 与另一个 `headless_shell`（非本任务）。
- **受扰批次/逐轮单列**：主批次 5 对 + 每变体 1 预热全部保留，未删除任何轮次。按预声明规则（monitor max L1 > 2.0 或 wrapper before/after > 2.0）将 **pair2-after** 标为受扰（21:49:29Z–21:50:38Z，monitor max/mean 2.11/1.78，期间可见 postgres/go/api.test 活动）；**pair1-after** 达到边界（monitor max 2.00 / mean 1.77，L1 在 1.62–1.95），单列提示。其余轮次 L1 峰值 0.88–1.64。另在主机较安静时追加独立补充 **pair6**（`official-paired/supplement-pair-6/`，load 0.19→1.23 与 1.23→0.89）以补足干净配对；主批次与补充批次均单独归档，未合并原始文件。
- **干净子集敏感性**：同时报告全部 6 对（主 5 对 + 补充 1 对）、排除受扰 pair2 后的 5 对、以及仅 pair3–6 的 4 对。

### 主批次逐轮元数据（全部通过 SHA/日志校验，wrapper 汇总与原始 JSON 重算零差异）

| 运行 | 配对/顺序 | 开始–结束 (UTC) | loadavg 前→后 | monitor max/mean L1 | 受扰 |
| --- | --- | --- | --- | --- | --- |
| warmup-1 baseline | baseline-warmup | 21:44:53–21:46:02 | 0.87/0.81/1.29 → 0.87/0.84/1.27 | 1.28 / 0.99 | no |
| warmup-1 after | after-warmup | 21:46:02–21:47:11 | 0.87/0.84/1.27 → 0.76/0.80/1.22 | 0.88 / 0.75 | no |
| pair1 baseline | baseline-first | 21:47:11–21:48:20 | 0.76/0.80/1.22 → 1.62/0.98/1.25 | 1.62 / 0.85 | no |
| pair1 after | baseline-first | 21:48:20–21:49:29 | 1.62/0.98/1.25 → 1.95/1.21/1.31 | 2.00 / 1.77 | elevated (borderline) |
| pair2 after | after-first | 21:49:29–21:50:38 | 1.95/1.21/1.31 → 1.58/1.26/1.32 | 2.11 / 1.78 | **YES** |
| pair2 baseline | after-first | 21:50:38–21:51:47 | 1.58/1.26/1.32 → 1.08/1.17/1.28 | 1.64 / 1.27 | no |
| pair3 baseline | baseline-first | 21:51:47–21:52:56 | 1.08/1.17/1.28 → 1.03/1.15/1.26 | 1.31 / 1.10 | no |
| pair3 after | baseline-first | 21:52:56–21:54:05 | 1.03/1.15/1.26 → 1.04/1.10/1.24 | 1.11 / 0.93 | no |
| pair4 after | after-first | 21:54:05–21:55:15 | 1.04/1.10/1.24 → 0.92/1.04/1.20 | 1.04 / 0.90 | no |
| pair4 baseline | after-first | 21:55:15–21:56:24 | 0.92/1.04/1.20 → 0.43/0.86/1.13 | 0.92 / 0.60 | no |
| pair5 baseline | baseline-first | 21:56:24–21:57:32 | 0.43/0.86/1.13 → 0.77/0.88/1.11 | 0.99 / 0.64 | no |
| pair5 after | baseline-first | 21:57:32–21:58:42 | 0.77/0.88/1.11 → 0.48/0.79/1.06 | 0.94 / 0.71 | no |
| 补充 pair6 baseline | baseline-first | 22:06:15–22:07:24 | 0.19/0.59/0.90 → 1.23/0.81/0.96 | 未单独采样（wrapper 记录） | no |
| 补充 pair6 after | baseline-first | 22:07:24–22:08:33 | 1.23/0.81/0.96 → 0.89/0.79/0.94 | 未单独采样（wrapper 记录） | no |

原始数据：`official-paired/batch-1/paired-manifest.json` 与 `runs/*/run-meta.json`、`runs/*/run.log`、`runs/*/browser-metrics/measured-1.json`；补充 `official-paired/supplement-pair-6/`；汇总 `official-paired/official-paired-analysis.{json,md}`、`analysis/supplement-pair-6-summary.json`、`analysis/combined-pairs-summary.json`。全部 12 个 measured 运行（另 2 个预热运行）校验：`measuredSha256`/`logSha256` 匹配，wrapper summary 与独立重算 0 差异，page/console errors=0，250ms ticks=120、20Hz ticks=600、250ms 订阅=62、20Hz 订阅=78/80、滚动行唯一且连续。

## 3. 官方配对结果（同一官方脚本/负载/种子/浏览器）

下表为独立运行全部 6 对（主 5 对 + 补充第 6 对）的中位数；括号内为“排除受扰 pair2 后 5 对”的中位数：

| 指标 | 基线中位 | after 中位 | 中位 Δ% | 配对中位 Δ% | >10% 对数（全 6 / 干净 5 / 严格 4） | 绝对中位差 |
| --- | --- | --- | --- | --- | --- | --- |
| 250ms DOM mutation p50 (ms) | 4.05 (4.3) | 9.35 (9.7) | +130.9% (+125.6%) | +105.4% (+125.6%) | 5/6 · 4/5 · 4/4 | +4.175ms (+5.2) |
| 250ms DOM mutation p95 (ms) | 4.85 (4.9) | 9.99 (10.1) | +106.0% (+106.1%) | +92.0% (+100.0%) | 6/6 · 5/5 · 4/4 | +4.358ms (+4.515) |
| 250ms publish p50 (ms) | 1.2 | 1.3 | +8.3% | +8.3% | 0/6 · 0/5 · 0/4 | +0.1ms |
| 250ms publish p95 (ms) | 1.6 | 1.655 | +3.4% | +6.4% | 1/6 · 1/5 · 1/4 | +0.0975ms |
| dropped frames (est./210) | 1 | 1 | 0% | 0% | 0/6 · 0/5 · 0/4 | 0 |
| scroll frame p50 (ms) | 16.7 | 16.7 | 0% | 0% | 0/6 · 0/5 · 0/4 | 0 |
| scroll frame p95 (ms) | 16.7 | 16.75 | +0.3% | +0.3% | 0/6 · 0/5 · 0/4 | +0.05ms |
| 20Hz DOM mutation p50 (ms) | 14.65 | 15.2 | +3.8% | +3.8% | 1/6 · 1/5 · 1/4 | +0.55ms |
| 20Hz DOM mutation p95 (ms) | 16.2 | 16.1 | −0.6% | −0.6% | 0/6 · 0/5 · 0/4 | −0.1ms |
| 20Hz publish p50 (ms) | 8.225 | 1.75 | −78.7% | −80.8% | 1/6 · 1/5 · 1/4 | −6.65ms |
| 20Hz publish p95 (ms) | 11.55 | 14.9 | +29.0% | +44.0% | 4/6 · 3/5 · 2/4 | +5.1ms |
| drag pointermove→rAF p50 (ms) | 0.1 | 0.2 | +100% | +66.7% | 4/6 · 3/5 · 3/4 | +0.075ms |
| drag pointermove→rAF p95 (ms) | 0.2 | 0.3 | +50% | +48.2% | 4/6 · 3/5 · 3/4 | +0.0975ms |
| drag header mutation→rAF p50 (ms) | 13.875 | 14.8 | +6.7% | +5.9% | 0/6 · 0/5 · 0/4 | +0.825ms |
| drag header mutation→rAF p95 (ms) | 15.675 | 16.1525 | +3.0% | +3.1% | 0/6 · 0/5 · 0/4 | +0.475ms |
| mount→first visible (ms) | 11.1 | 12.0 | +8.1% | +6.9% | 2/6 · 2/5 · 1/4 | +0.75ms |

逐对 250ms DOM p50/p95（baseline→after，Δ%）：
- pair1: p50 14.1→15.4 (+9.2%)，p95 14.6→16.08 (+10.2%)
- pair2（after 受扰）: p50 3.7→5.5 (+48.6%)，p95 4.28→6.48 (+51.3%)
- pair3: p50 4.4→10.5 (+138.6%)，p95 4.9→11.1 (+126.5%)
- pair4: p50 3.7→6.85 (+85.1%)，p95 4.2→8.4 (+100.0%)
- pair5: p50 4.3→9.7 (+125.6%)，p95 4.8→10.1 (+110.4%)
- pair6（补充）: p50 3.8→9.0 (+136.8%)，p95 5.37→9.885 (+84.1%)

与仓库既有 `after-48b4133/official-paired` 对照：官方 p50 7.2→12.4（+72.2%，5/5 >10%）、p95 8.3→12.9（+55.4%，4/5 >10%）；独立复测方向一致且幅度更大（4.05→9.35，6/6 对 p95 >10%），但同时基线绝对中位更低（4.05 vs 7.2），说明轮次相位不同会显著改变绝对中位，差异率并非稳定的产品处理退化。官方报告 pair5 是负载受扰（loadavg 4.93），本次主批次 pair2-after 受扰，两者均已保留。

## 4. 250ms DOM 指标核查与平衡相位对照

### 4.1 计时定义

- 夹具 `fixture-source/src/PerfApp.tsx` 的 `recordMutation` 在 `MutationObserver` 回调中记录 `mutationAt = performance.now()`（`domMutations[].at`），随后 `requestAnimationFrame(() => { record.paintAt = performance.now() })`。
- 官方采集脚本 `scripts/collect-browser-perf.mjs` 的 `derive()` 将该指标算作 `paintAt - at`，即 **DOM 变更回调观察到下一次 rAF 回调的间隔**。它不包含 React 更新前从 tick 调用到调度帧的等待之外的实际绘制/呈现测量，也不是物理绘制完成时间；`fixturePublishToRafMs`（`domReadAt - storePublishedAt`）同样含 rAF 等待。
- 250ms 定时器恰为 60Hz 的 15 帧（15×16.6667=250ms），每次 fresh Chromium 运行的 tick 相对帧相位基本锁定；原始数据中单轮 104 个 mutation 的 delay IQR 仅 0.42–1.30ms，而跨 run 中位覆盖 3.7–15.4ms。同一轮内 `tick→mutation` 约 1.7–2.3ms（两变体一致），绝大部分方差是帧调度等待相位。

### 4.2 平衡 8 个起始帧相位的额外对照（不替换官方结果）

- 脚本 `phase-control/phase-controlled-perf.mjs`（哈希见 `phase-control/batch-1/phase-control-manifest.json`），使用同一公开 dist 夹具、seed 81/stream 424242、同一 load 参数、同一 Chromium 1440×900，fresh Chromium/run、`taskset -c 0-3`、5 交替对 + 1 预热对。额外安装**连续 rAF 时钟**，每 15 帧触发一次夹具自身的 `runTick('timer')` 路径，使 tick 起始相位均匀循环于 8 个目标相位（0, 2.0833, 4.1667, 6.25, 8.3333, 10.4167, 12.5, 14.5833ms）。每轮 8 预热 + 56 测量 tick，其中 49 个产生 DOM mutation（其余为 store 值未变 tick），每变体 245 个有效样本；实际相位中位 0.1–14.2ms，与目标吻合，帧间隔 p50 16.7ms / p95 16.8–16.9ms、无 >25ms 抖动、0 long task。每对运行负载 0.52–1.72，无 >2.0 受扰。
- 拆分指标：`officialProxyMs` = MutationObserver 回调→下一 rAF（官方定义）；`schedulerWaitMs` = tick 调用→下一帧 rAF 回调（调度等待）；`inFrameWorkMs` = 帧边界 rAF 回调→MutationObserver 回调（实际帧内发布/React 提交/DOM 变更处理）；`mutationFromCallMs` = tick 调用→mutation（等待+处理）；`fixturePublishToRafMs` = 夹具 store 发布完成→其 rAF 读取；均由连续 rAF 帧时间戳与夹具日志离线关联。

**250ms 平衡相位结果（5 对；`phase-control/batch-1/phase-control-analysis.{json,md}`）**：

| 指标（平衡 8 相位） | baseline 均值 / p50 / p95 | after 均值 / p50 / p95 | 均值差 | 等相位权重 Δ | 结论 |
| --- | --- | --- | --- | --- | --- |
| officialProxyMs（官方代理） | 15.819 / 15.8 / 16.1 | 15.760 / 15.8 / 16.0 | −0.059ms (−0.37%) | −0.37%，p50 0%，p95 −0.62%，0/5 对 >10% | **一致** |
| schedulerWaitMs（调度等待） | 9.547 / 10.4 / 16.6 | 9.495 / 10.3 / 16.5 | −0.052ms (−0.55%) | −0.55%，相位跨度 2.5–16.6ms 两者相同 | 一致，受相位支配 |
| inFrameWorkMs（实际帧内处理） | 0.986 / 1.0 / 1.2 | 1.092 / 1.1 / 1.3 | **+0.106ms (+10.8%)** | +0.106ms；8/8 相位均为正（+0.01~+0.20ms） | 微小可复现增量，约 0.1ms 分辨率一级 |
| mutationFromCallMs（等待+处理） | 10.534 / 11.3 / 17.68 | 10.588 / 11.4 / 17.7 | +0.054ms (+0.51%) | +0.51%，0/5 >10% | 一致 |
| nextRafFromCallMs | 27.2 / 33.4 | 27.1 / 33.4 | −0.005ms | — | 一致 |
| storeDurationMs | 0.1 / 0.2 | 0.1 / 0.2 | +0.005ms | — | 一致 |
| fixturePublishToRafMs | 11.2 / 17.6 | 11.2 / 17.6 | +0.043ms | — | 一致 |

- 每个相位的 `officialProxyMs` p50 范围：baseline 15.7–15.9ms，after 15.7–15.8ms；`inFrameWorkMs` p50 范围：baseline 0.9–1.0ms，after 1.0–1.15ms；`schedulerWaitMs` p50 范围 2.5–16.6ms（两者相同），说明官方代理在连续帧时钟下几乎恒定（≈16.7ms 减帧内处理），而在无连续帧时钟的官方稀疏 rAF 模式下，相位/调度变化产生 4–16ms 的跨 run 差异，主导了 p50/p95 的倍增表象。
- 因此 250ms DOM p50/p95 的 +72%/+55%（以及独立复测的 +126%/+110%）**应归类为 rAF 调度相位伪差而非产品回归**；实际帧内更新处理只有约 +0.1ms（1.0→1.1ms，仍远低于 16.7/8.3ms 帧预算），且 4/5 对恰为 0.1ms（Chrome `performance.now()` 粒度 0.1ms 的 1 格；仅 1/6 pair 达到 0.2ms）。官方原结果保留，不被此对照替换。

## 5. 掉帧、20Hz、滚动、拖拽与 >10% 风险核实

- **掉帧**：独立 6 对 `droppedFramesEstimate` 中位 1→1（0%，0/6 >10%）；仅受扰 pair2 baseline=3→after=2，干净 5 对全部 1→1。官方仓库 paired 曾报 1→2（+100%，2/5 >10%）主要受其 pair5 基线与 after 的负载尖峰（baseline 17 掉帧）影响；本次未复现掉帧增加。滚动帧 p50/p95 16.7/16.7–16.8ms 无变化，0/6 >10%。
- **20Hz**：DOM mutation p50 14.65→15.2 (+3.8%，1/6 >10%，干净 5 对 14.6→15.2 +4.1%)，p95 16.2→16.1 (−0.6%，0/6)，与官方 14.8→15.5 (+4.7%) / 16.3→16.2 (−0.6%) 一致；ticks=600 全部轮次；订阅峰值 78→80（+2.6%，因 after 的 `scrollToIndexAligned` 居中计算产生 40 对 39 行挂载，与官方报告一致，非 >10% 风险）；无 long task。`rt20PublishP95Ms` 独立 6 对 11.55→14.9（+29.0%，4/6 >10%；干净 5 对 12→15.6 +30%，3/5；官方 14.5→17.4 +20%，3/5）为可复现的表象，但 **20Hz 平衡相位对照**（`phase-control/batch-1-20hz/phase-control-analysis.{json,md}`，周期 3 帧=50ms，同一 8 相位、5 对、245 样本/变体）显示：`fixturePublishToRafMs` p50 11.2→11.1ms（−0.9%），p95 17.5→17.5ms（0%，0/5 >10%）；官方代理 `officialProxyMs` 均值 15.821→15.751（−0.44%），调度等待 9.495→9.488（−0.06%），而 `inFrameWorkMs` 仅 +0.100ms（1.019→1.120ms，+10.0%，p50 1.0→1.1ms）。说明 20Hz publish p95 的 >10% 也是 50ms 定时器与 16.7ms rAF 拍频的相位/调度差异，实际处理无 >10% 退化；仍按规则列为需解释/换用相位平衡指标的残余风险。
- **拖拽**：`dragMoveP50Ms`（pointermove handler→下一 rAF）独立 6 对 0.1→0.2ms（绝对中位 +0.075ms，4/6 >10%），p95 0.2→0.3ms（+50%，4/6 >10%），与官方 0.1→0.2ms（5/5 >10%）一致，属 0.1ms 计时量化；官方报告已有 Chromium trace 分析（handler 约 0.03ms、EventDispatch 约 +0.1ms、Paint/Commit/可见呈现无一致回归，Layerize 残余 +0.29–4.6ms 视版本），本轮未重新做 trace 批，仅复现 proxy 量化结果并保留为已解释残余风险。`dragMutationP50Ms`（header style 变更→下一 rAF）独立 6 对 13.875→14.8ms（+6.7%，0/6 >10%），p95 +3.0%（0/6），官方 13.6→14.8（+8.8%，1/5）一致；无 >10% 中位回归。
- **其他**：mount 11.1→12.0 (+8.1%，2/6 >10%) 未达中位 10% 阈值；页面/控制台错误全部 0；所有 250ms/20Hz tick 与订阅不变量通过（120/600、62、78/80）；滚动行完整连续、最大挂载行符合预期。

## 6. 复现性与结论/建议

1. **可复现性**：
   - 250ms DOM proxy 的 >10% 上升在官方报告（5/5 p50、4/5 p95）和本次独立 6 对（p50 5/6、p95 6/6；干净集 4/5 与 5/5）中稳定复现；原因为计时定义+相位锁定，平衡相位后差异消失（0/5 >10%）。这不是随机偶然值，但也不是帧内处理回归。
   - 实际帧内处理 +0.1ms 在 250ms 与 20Hz 两套相位对照中均独立复现（8/8 相位正向，均值 +0.10ms），是唯一可复现的产品侧微小开销。
   - 20Hz publish p95 >10% 在官方（+20%，3/5）与独立（+29%，4/6）中均出现，但相位平衡对照中 p50/p95 完全一致，属于同一相位/拍频伪差。
   - 掉帧与滚动无回归；拖拽 page 指标仅 0.1ms 量化差异。
2. **是否需要修复**：
   - **不需要**针对 250ms DOM p50/p95 或 20Hz publish p95 做产品性能修复；当前差值不能证明绘制/处理退化，且平衡对照显示产品侧处理仅 +0.1ms。应按 #158 风险规则记录为“需修订指标的残余风险”，不得用该代理指标单独作为阻塞产品修复的依据。
   - **需要修复/改进测量与报告**：`fixture-source` + `collect-browser-perf.mjs` 的 `rt250DomMutationDelay` / `rt20PublishP50/P95` 应拆分报告 `schedulerWait` 与 `inFrameWork`（或引入固定/平衡起始帧相位，或连续 rAF 时钟对照）；`perf-report.mjs` 的 >10% 判定不能只看原始代理值而忽略相位，应同时给出相位平衡结果与绝对差值；对 pair2-after 这类受扰轮次按负载规则单列并做敏感性汇总。
   - **可选产品微优化**：若希望消除 +0.1ms 帧内提交增量，可定位 after 版新增的 `.x-data-grid-cell-content` `<span>` 包装（`packages/xui/src/data-grid/renderer/grid-cell.tsx`、`styles.css`）、新增 `data-pinned-edge` 属性及状态规范化 memo（`data-grid.tsx`）；建议用带阶段分解的 trace（BMF 内 Commit/Paint/Layerize，区分首帧与稳态）确认后再改，不建议为了当前代理指标盲改。拖拽残余按既有 trace 定位（EventDispatch/量化），无需基于本轮 proxy 再优化。
3. **定位建议**：
   - 250ms/20Hz 调度差异根因在**基准测量定义与无控制的稀疏 rAF 相位**，而非 `content-visibility` 或 after 产品绘制回归；若后续仍要保留该代理指标，建议将种子/初始相位平衡加入协议，或在报告中固定同时报告 `inFrameWork`、`schedulerWait`、官方 proxy 与绝对差。
   - 拖拽可继续沿用官方 `drag-trace-*` 分析；本轮只证实其 rAF proxy 的 sub-ms 量化。

## 7. 可复查文件与复现命令

全部证据根目录：`/var/tmp/xui-p4-independent-perf-48b4133-20261215`

| 路径 | 内容 |
| --- | --- |
| `REPORT.md` | 本报告 |
| `provenance/build-provenance.json`、`logs/provenance-*`、`provenance/*` | 独立源码解压/安装/构建日志、归一化等价验证、重建 fixture 输出；外部源码树在构建后删除，tree SHA 与文件数记录在 `build-provenance.json` |
| `fixture-source/` | 与官方 manifest 同哈希的夹具源码副本 |
| `official-paired/batch-1/` | 官方 wrapper 主批 5 对 + 每变体 1 预热：`paired-manifest.json`、`runs/*/{run-meta.json,run.log,browser-metrics/measured-1.json}` |
| `official-paired/supplement-pair-6/` | 追加第 6 对原始运行 |
| `official-paired/official-paired-analysis.{json,md}` | 主批元数据/哈希校验、逐轮指标、受扰判断、与仓库官方 paired 对照 |
| `analysis/supplement-pair-6-summary.json`、`analysis/combined-pairs-summary.json` | 第 6 对与全部 6 对/干净 5 对/严格 4 对统计 |
| `phase-control/batch-1/` | 250ms 平衡相位对照：`phase-control-manifest.json`、`runs/*/run.json`（含 frameTimes/tickCalls/所有 mutation 原始时间戳）、`phase-control-analysis.{json,md}` |
| `phase-control/batch-1-20hz/` | 20Hz（3 帧周期）平衡相位对照及分析 |
| `phase-control/phase-controlled-perf.mjs`、`analysis/*.mjs`、`scripts-official-run.sh` | 额外对照与分析脚本 |
| `logs/system-monitor-batch-1.log`、`logs/*.log` | 每 5 秒主机负载/CPU/进程监控、wrapper/服务/构建/bench 日志 |
| `logs/independent-after-bench-check.log`、`logs/independent-after-bench-raw.json` | 外部独立重建产物 Node benchmark check/raw |
| `checksums.sha256` | 证据树文件 SHA-256（不含自身） |

复现要点：
- 官方批次：启动两个 fixture 静态服务（15110/15117，`docs/release/xui-2.0-p4/scripts/serve-static.mjs`），运行未修改的 `docs/release/xui-2.0-p4/browser-perf-paired.mjs --label <label> --outDir <dir> --baselineUrl ... --baselineFixture /var/tmp/xui-p4-81-baseline-5d2ce99-20261214/fixture-dist --baselineSha 5d2ce999... --afterUrl ... --afterFixture /var/tmp/xui-p4-after-48b4133/fixture-dist --afterSha 48b41337... --fixtureSource <fixture-source> --pairs 5 --warmups 1`；补充 pair6 用 `--pairs 1 --warmups 0`。运行前后 raw SHA/日志 SHA 与 manifest 对照见 `official-paired-analysis.json`。
- 相位对照：`taskset -c 0-3 node phase-control/phase-controlled-perf.mjs --label ... --outDir phase-control/batch-1 ... --pairs 5 --warmupTicks 8 --measuredTicks 56`（20Hz 加 `--cycleFrames 3`）；分析：`node analysis/analyze-phase.mjs phase-control/batch-1` 与 `phase-control/batch-1-20hz`。
- 独立构建：见 `provenance/` 与日志；夹具构建调用官方 `build-fixture.mjs <src> fixture-source <out>`。

## 8. 限制与注意事项

- 主机为共享环境，期间存在非本任务进程（postgres/go/api.test/compile/vet/其他 headless_shell）；主批 pair2-after 按规则单列受扰，pair1-after 为边界高负载提示；已追加低负载 pair6 并给出干净子集统计，未删除或重写任何原始样本。
- 本轮重点是 250ms DOM/相位对照与官方 6 对复测；未重跑 Node benchmark 7 轮多轮（仅对独立重建 after 产物执行 check/raw 一次，结构 41/492/82/1000/1 通过），也未重做拖拽 trace 批（沿用官方既有 trace 结论，proxy 量化已复现）。
- 相位对照使用连续 rAF 时钟与受控计时，仅用于分离调度等待与实际处理，不替代官方无干预稀疏 rAF 结果。
