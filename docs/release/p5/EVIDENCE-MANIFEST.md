# 证据文件清单与校验值

> **评审修复证据（最终冻结 `a28f4f79`，上一轮 `12348271`，更早 `c5523a9f`/`3ab04060`/`0be0c9c2`/`9199af8e`，F06 `3b878ba7`）**
> - 旧证据根 `/var/tmp/xui-p5-f06-evidence-3b878ba7/` 保留 F06 冻结 `3b878ba7` 的逐文件 SHA-256 清单与历史数据。
> - 最终冻结新增证据根：`/var/tmp/xui-p5-fix-a28f4f79/`（`#205` 的 `issue205-client-render-frames.json`、`screenshots/issue205-*.png`、`scripts/capture-p5-r6.mjs`、`site-stats.json`、`logs/` 为 §8 原样日志/benchmark 三次复跑/修复前逐帧与 404 回归失败原样日志）；第五轮 `/var/tmp/xui-p5-fix-12348271/`（`issue204-*`、`scripts/`、`site-stats.json`、`logs/`）；第四轮 `/var/tmp/xui-p5-fix-c5523a9f/`（`issue202-*`、`issue190-*`、`cross-day/`、`site-stats.json`、`logs/`）；第三轮 `#201` 证据根 `/var/tmp/xui-p5-fix-3ab04060/`（`issue201-tooltip-offset.json`、`issue201-tooltip-{center,offset}-{zh,en}-dark-default--1440x900.png`、`site-stats.json`、`logs/`）；第二轮 `#190–#200` 证据根 `/var/tmp/xui-p5-fix-0be0c9c2/`（`issue190-*`、`issue192-*`、`issue193-*`、`issue194-*`、`issue198-*`、`issue199-*`、`issue200-*`，`site-stats.json`、`performance/`、`scripts/`、`logs/`）继续适用；首轮逐单实图保留在 `/var/tmp/xui-p5-fix-<提交号>/` 与 `/var/tmp/xui-p5-fix-9199af8e/performance/`；需求验收第三轮报告 `/var/tmp/xui-p5-review-req-0be0c9c2/REPORT.md`，代码评审第六轮/第五轮/第四轮报告 `/var/tmp/xui-p5-review-code-12348271/REPORT.md`、`/var/tmp/xui-p5-review-code-c5523a9f/REPORT.md`、`/var/tmp/xui-p5-review-code-3ab04060/REPORT.md`，独立测试报告 `/var/tmp/xui-p5-independent-9199af8e/REPORT.md`。
> - 未重采的旧全量矩阵/扫描仍以 `3b878ba7` 为来源并在 `REVIEW-FIXES.md`、`ACCEPTANCE.md` 说明适用边界；当前冻结受影响页面的新实图、性能与原样验证命令逐项见 `REVIEW-FIXES.md`、`ACCEPTANCE.md` 与 issue 评论。

证据根：`E = /var/tmp/xui-p5-f06-evidence-3b878ba7/`（大体积文件不入库；仅本文与 `EVIDENCE-MANIFEST.sha256` 入库）。

## 1. 文件清单（按顶层目录，共 2180 个文件，约 547 MB）

| 顶层目录/文件 | 文件数 | 内容 | 清单/校验 |
| --- | ---: | --- | --- |
| `screenshots/` | 360 | 28 页×2 语言×2 主题×3 视口 default 全页 336 张 + `extra-viewports/` 21 张 + manifest/extra JSON | `screenshots/manifest.json`、`screenshots/extra-viewports.json`；SHA-256 见下节清单 |
| `cp05/` | 115 | 19 CP05 组件×2 配置×3 类图 114 张 + `manifest.json` | `cp05/manifest.json` |
| `operations/` | 16 | 12 张窄屏操作图 + `narrow-operations.json`、`lazy-grid-anchors.json`、`install-facts.json`、`live-demo-cls-sources.json` | 逐文件在 `MANIFEST.sha256` |
| `nojs/` | 24 | 22 张无 JS 全页图 + `results.json`、`summary.json` | `nojs/summary.json` |
| `static/` | 18 | `requests.json`、`artifact-clicks.json`、`base-rewrite-check.json`、`npm-view.json`、14 个直取响应体 `bodies/*` | `static/requests.json` |
| `contrast/` | 2 | `results.json`、`results.md`（272 样本） | 最小值 4.70:1，0 失败 |
| `performance/` | 13 | 冻结版本 `summary.json`、`summary.md`、`raw/*.json`（9 页）、`comparison.json`、`comparison.md` | 5 轮×冷暖原值与中位数 |
| `exports/` | 7 | `routes.json`、`anchors.json`、`static-files.json`、`examples.json`、`static-file-links.json`、`summary.json`、`diff-summary.json` | 冻结版本全量导出与基线差集 |
| `logs/` | 46 | §8 命令日志、F05/F06 采集日志、axe/语言/visual 日志、CI run 元数据 `ci-run-*.json` | 见 `README.md` 命令表 |
| `scripts/` | 14 | F06 证据采集脚本（由基线脚本适配） | 同目录清单与脚本内配置 |
| `baseline/` | 401 | 基线 `906f41f7` 的 `screenshots/`（357 张）、`exports/`、`performance/`、`nojs/`、`static/`、`build-info.json` | 用于同状态前后对照 |
| `f05-selfcheck-3b878ba7/` | 175 | 冻结提交 F05 自查（flows 48、full-page 36、docs visual evidence 22、terminal visual evidence 61、logs、report.json） | 同冻结提交，复用依据见 `SCREENSHOTS.md` |
| `results/` | 988 | F05 各轮 Playwright test-results 归档（test-browser/test-visual/site-check/terminal-visual/pre-browser） | 各轮保留，含截图/错误上下文/附件 |
| `version.json` | 1 | 产品提交、构建时间/来源、sourceHash、环境、23 个关键产物 SHA-256 | 见下节 |

## 2. 完整逐文件 SHA-256 清单

- 证据目录内：`/var/tmp/xui-p5-f06-evidence-3b878ba7/MANIFEST.sha256`（标准 `sha256sum` 格式，2180 行，路径相对证据根，含字节数隐含在文件本身；`cd E && sha256sum -c MANIFEST.sha256` 可验证全部）。
- 本仓库文本副本：[EVIDENCE-MANIFEST.sha256](EVIDENCE-MANIFEST.sha256)（同一 2180 行清单；不包含任何二进制内容）。
- 校验命令：`cd /var/tmp/xui-p5-f06-evidence-3b878ba7 && sha256sum -c MANIFEST.sha256`；或单独 `sha256sum <file>` 对照下节关键值。

## 3. 关键产物校验值（同 `E/version.json` 的 `keyArtifacts[]`）

| 文件 | 字节 | SHA-256 |
| --- | ---: | --- |
| `site-dist/index.html` | 103175 | `a78b4e1e21b931567fc00d933e1f54ca50ad6346d0625f1a1c2af65f1dc099f9` |
| `site-dist/404.html` | 2600 | `4a398f642c7f50d6f8d35996ebf88488417887e677df0e2c0651dc3207893b82` |
| `site-dist/components.json` | 812418 | `7e4b2c39509bd61b152ecffe8a10ec8f390f46b6311564f84d67fb051581c045` |
| `site-dist/llms.txt` | 48519 | `6516a87100d96aea3195e7896ae484a84a0f3f168314c8fade93a290c2cc3472` |
| `site-dist/llms-en.txt` | 48136 | `28f00ecf2d630006e057c7b63002abc3c901d7413f82d16200556f603cd6f570` |
| `site-dist/assets/index-DYEuEzyz.js` | 2736943 | `a17de4d0c5673acad4e5d4ce7821176ecff6d317d4669512033ba43125612c50` |
| `site-dist/assets/index-CrS-1Ok5.css` | 290394 | `d4131c6ce2810fb98e47c5ff3a943fbe6fb400b0198f865d7891c798669d509a` |
| `site-dist/demo/index.html` | 449 | `3ef2ca0d65aad9fb21eacee1d002958123705a278cbb02929c6c22fc01a95f6b` |
| `site-dist/demo/assets/index-DwXBrDgl.js` | 662667 | 见 `version.json` |
| `site-dist/demo/assets/index-qpLabcK2.css` | 135770 | 见 `version.json` |
| `packages/xui/package.json` | 8468 | 见 `version.json` |
| `packages/xui/dist/index.js` / `.d.ts` / `styles.css` | 见 `version.json` | 见 `version.json` |
| `packages/xui/dist/theme/{tokens,trading-dark,trading-light}.css` | 见 `version.json` | 见 `version.json` |
| `packages/xui/dist/data-grid/{index.js,styles.css}`、`tailwind/{index.js,index.css}`、`tailwind.css` | 见 `version.json` | 见 `version.json` |

> 注：`version.json` 的 `keyArtifacts[]` 含 23 项 site-dist/包 dist 文件的完整字节数与 SHA-256；`site-dist` 全部 363 个静态文件另有 `E/exports/static-files.json` 的逐文件 SHA-256，基线对应清单在 `E/baseline/exports/static-files.json`。

## 4. 采集脚本（均在 `E/scripts/`，未写入仓库产品目录）

`common.mjs`（共享路径/页面目录/CP05 19 组件清单）、`01-exports.mjs`（路由/锚点/静态/示例全量抓取）、`02-static-requests.mjs`（直取响应与源对照）、`02b-artifact-clicks.mjs`（静态 artifact 点击不拦截）、`03-nojs-all.mjs`（122 路由无 JS 读取）、`04-screenshots.mjs`（336 矩阵）、`05-viewports.mjs`（额外视口/200%/密度 21 张）、`07-performance.mjs`（5 轮冷暖性能）、`08-build-install.mjs`（基线安装事实脚本副本，仅留档，不用于冻结结论）、`09-cp05-shots.mjs`（CP05 114 张）、`10-contrast.mjs`（272 样本对比度）、`11-lazy-anchors.mjs`（懒挂载 grid 锚点验证）、`12-narrow-ops.mjs`（窄屏关键操作）、`13-live-cls.mjs`（live-demo CLS 归因）。

关键采集时间与构建时间：
- 冻结构建 UTC：`2026-12-16T10:39:42.018Z`（`logs/xui-p5-f05-seq-12-site-check.log`）
- F06 导出抓取：`2026-12-16T11:58:24Z`；截图矩阵：`12:06:21Z`；CP05：`12:08:21Z`；对比度：`12:18:31Z`；性能：`12:22:04Z`（5 轮）；无 JS：`12:00:57Z`；最终清单生成：`12:40Z`（UTC 记录在对应 JSON 的 `collectedAt`）。
