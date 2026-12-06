# XUI CI 与发布准备审计

> **审计对象：** `xunserver/xui` `main@d9c7ebc`（2026-12-06，PR #8 合并后）
> **审计日期：** 2026-12-06
> **审计人：** 运维 Bot
> **范围：** CI 现状、changesets 发布机制、产物验证、回滚与发布后验证。
> **非范围：** 未发布、未请求或写入任何 npm token、未改产品代码、未改现有 workflow、未开 PR、未打 tag。

---

## 0. 结论摘要

| 维度 | 结论 | 评级 |
| --- | --- | --- |
| CI 正确性与速度 | 近 17 次运行全绿；单次约 85 秒 | 🟢 健康 |
| CI 工程化 | 缺并发、超时、最小权限、失败产物上传 | 🟡 可改善 |
| changesets 配置 | 基本正确，独立 SemVer、公共访问、忽略 fixtures | 🟢 可用 |
| 发布流水线 | **不存在**：只有 CI，没有 release workflow / publish 脚本 / 构建钩子 | 🔴 阻断 |
| npm 元数据 | 四包均缺 `repository`，provenance 无法开启；LICENSE 文本不在包内 | 🔴 阻断 |
| 产物验证 | 只覆盖 3/4 包；不校验 tarball 类型；`pack:check` 仅 dry-run | 🟡 不足 |
| 版本策略 | 全为 `0.0.0`；1.0 与 data-grid 0.x 尚无落地流程 | 🔴 阻断 |
| 回滚预案 | 文档与演练均缺 | 🟡 待补 |

**一句话：** 代码质量和 CI 已经可以支撑继续开发，但**发布链路尚未建立**。在追加 5 个 P0 项之前，不建议进行任何 npm 发布（包括 `-rc`）。

---

## 1. CI 现状

### 1.1 Workflow 结构

`.github/workflows/ci.yml` 是仓库唯一的 workflow：

```yaml
on:
  push:
  pull_request:

jobs:
  ci:
    name: verify
    runs-on: ubuntu-24.04
    steps:
      - actions/checkout@v4
      - pnpm/action-setup@v4 (version: 11.25.0)
      - actions/setup-node@v4 (node 22, cache: pnpm)
      - pnpm install --frozen-lockfile
      - pnpm exec playwright install chromium --with-deps
      - pnpm verify
      - pnpm test:browser
```

关键点：

- runner 固定 `ubuntu-24.04`（PR #5 修复了 `ubuntu-latest` 升到 26.04 导致 Playwright 1.55 无法安装的问题）。
- Node 22、pnpm 11.25.0、lockfile 冻结，依赖可复现。
- `pnpm verify` = 构建 + 类型检查 + vitest + consumer 类型检查 + `npm pack --dry-run`。
- `pnpm test:browser` = 构建四个 fixtures + Playwright（4 个项目、4 个 webServer、CI 下 retries=2）。

### 1.2 实测数据（GitHub Actions）

最近一次 main 运行 `47679610367`（成功，约 85 秒）：

| 步骤 | 耗时 |
| --- | --- |
| Install | 4s |
| Install Chromium | 19s |
| Verify | 16s |
| Browser fixtures | 34s |
| 其余（setup/checkout/post） | 约 8s |

近期稳定性：2026-12-06 15:52 之后 17 次运行全部成功（PR 与 main 均绿）。此前的 3 次失败集中在 15:35–15:36，原因明确且已修复：

```text
BEWARE: your OS is not officially supported by Playwright;
installing dependencies for ubuntu26.04-x64 as a fallback.
Cannot install dependencies for ubuntu26.04-x64 with Playwright 1.55.0!
ERROR: Playwright does not support chromium on ubuntu26.04-x64
```

结论：**当前 `pnpm verify` 与 `pnpm test:browser` 在 PR 和 main 上都能稳定通过**，且有真实的失败—修复记录可追溯。风险主要不在“现在会不会挂”，而在“挂了以后好不好查、以后会不会悄悄变慢/变脆”。

### 1.3 Flaky 风险

| 风险 | 说明 | 建议 |
| --- | --- | --- |
| 4 个 webServer 常驻 | Playwright 每次启动 4173/4174/4175/3000 四个服务，任意一个慢启动都会拖累整轮 | 给 `webServer` 加 `timeout`；CI 限制 `workers` |
| `retries: 2` | 会掩盖真实 flaky，让 CI 看起来比实际稳定 | 保留重试，但失败时上传 trace/report，按周统计首跑失败率 |
| `npm install` 联网 | `packed-install.test.ts` 在临时目录执行 `npm install`，会按 `^19.0.0` 拉取最新 React | 固定测试用 React 版本或加 `--prefer-offline` |
| runner 镜像漂移 | 已用 `ubuntu-24.04` 缓解；但仍依赖 GitHub 维护该镜像 | 可改用 `mcr.microsoft.com/playwright:v1.55.0-noble` 容器，彻底固定浏览器环境 |
| 端口固定 | 本地/并发场景可能撞端口；CI 单机无冲突 | 本地 `reuseExistingServer` 已处理，保持即可 |

### 1.4 CI 改善点（按优先级）

**P1**

1. **同一提交跑两遍**：`push`（所有分支）+ `pull_request` 会让同一 SHA 在分支推送和 PR 各跑一次（历史记录里可直接看到）。加 `concurrency` 并在 PR 上取消旧运行：
   ```yaml
   concurrency:
     group: ci-${{ github.workflow }}-${{ github.ref }}
     cancel-in-progress: ${{ github.event_name == 'pull_request' }}
   ```
2. **无最小权限**：显式声明 `permissions: contents: read`。
3. **无超时**：加 `timeout-minutes: 20`，避免挂死占满 6 小时默认额度。
4. **失败无产物**：Playwright 已配置 `trace: on-first-retry`，但默认不截图、CI 也没有上传。建议在 `playwright.config.ts` 增加 `screenshot: 'only-on-failure'`，并上传：
   ```yaml
   - uses: actions/upload-artifact@v4
     if: failure()
     with:
       name: playwright-artifacts
       path: |
         playwright-report
         test-results
   ```
5. **浏览器未缓存**：每次约 19 秒。可按 Playwright 版本缓存 `~/.cache/ms-playwright`；或直接用官方容器镜像。

**P2**

6. `pnpm/action-setup` 的 `version: 11.25.0` 与根 `package.json` 的 `packageManager` 重复；保留其一即可（action-setup v4 会读 `packageManager`）。
7. `test:browser` 不自己构建包：fixtures 通过 `exports` 指向 `dist/*.js`，因此单独执行 `pnpm test:browser` 依赖之前的 `pnpm build`。CI 顺序恰好覆盖，但建议改成 `pnpm build && pnpm --filter "./fixtures/**" run build && playwright test`，让脚本自洽。
8. 可按 `paths-ignore` 跳过纯文档提交，减少无效运行。

---

## 2. 发布机制

### 2.1 changesets 配置

`.changeset/config.json`：

| 项 | 值 | 评价 |
| --- | --- | --- |
| `access` | `public` | 正确（scoped 包公开发布） |
| `baseBranch` | `main` | 正确 |
| `fixed` / `linked` | 均为空 | 符合“独立 SemVer”的架构要求 |
| `updateInternalDependencies` | `patch` | 正确；会把 `@xui/data-grid` 的 `workspace:*` 改写成版本范围 |
| `ignore` | 四个 fixtures | 正确；但**没有包含 data-grid** |
| `commit` | `false` | 版本提交需要人工/action 处理 |

已有三个 changeset（Phase 1–3），覆盖 `@xui/react`、`@xui/theme`、`@xui/tailwind`。**没有任何 changeset 覆盖 `@xui/data-grid`。**

### 2.2 版本策略现状

四个包当前都是 `0.0.0`：

| 包 | 当前版本 | 目标 | 现状问题 |
| --- | --- | --- | --- |
| `@xui/react` | 0.0.0 | Core 1.0 | 首次 `changeset version` 只会到 0.1.0 |
| `@xui/theme` | 0.0.0 | Core 1.0 | 同上 |
| `@xui/tailwind` | 0.0.0 | Core 1.0 | 同上 |
| `@xui/data-grid` | 0.0.0 | 0.x / beta（Phase 9 之后） | **仍是占位包**：`src/index.ts` 只有 `export {}`，`styles.css` 只有注释 |

要点：

- `0.0.0` 不是“未发布”的标记。`changeset publish` 会发布 npm 上不存在的版本，因此**当前直接跑 publish 有把 data-grid 以 0.0.0 发出去的风险**。
- Core 1.0 需要显式策略。两条可行路径：
  - **正式版**：对三个 Core 包各写一个 `major` changeset（changesets 对 `0.x` 的 `major` 会生成 `1.0.0`），再 `changeset version`；
  - **先 RC**：`changeset pre enter rc` → `changeset version` → 得到 `1.0.0-rc.0`，发布到 `rc` dist-tag；验收后 `changeset pre exit` → `changeset version` → `1.0.0`。
- `data-grid` 在 Phase 9 落地前应显式排除：加入 `.changeset/config.json` 的 `ignore`，或临时设 `"private": true`。否则它会被 version/publish 流程带上。
- 没有 `changeset version` 的 npm script，也没有 `CHANGELOG.md`（首次 version 时生成）。建议补：
  ```json
  "version": "changeset version",
  "release": "pnpm build && changeset publish"
  ```

### 2.3 npm 字段审计

| 字段 | `@xui/react` | `@xui/theme` | `@xui/tailwind` | `@xui/data-grid` | 评价 |
| --- | --- | --- | --- | --- | --- |
| `version` | 0.0.0 | 0.0.0 | 0.0.0 | 0.0.0 | 待定档 |
| `exports` | 根 + 5 组件子路径 + `styles.css` + `package.json` | 3 个 CSS + `package.json` | `.` + `index.css` + `package.json` | 根 + `styles.css` + `package.json` | 🟢 显式、无通配 |
| `files` | `dist`、`README.md` | `src`、`README.md` | `src`、`README.md` | `dist`、`README.md` | 🟡 缺 LICENSE |
| `peerDependencies` | react/react-dom `^19.0.0` | — | tailwindcss `^4.0.0`（optional） | react/react-dom `^19.0.0` | 🟢 合理 |
| `sideEffects` | `**/*.css` | `**/*.css` | `**/*.css` | `**/*.css` | 🟢 正确 |
| `publishConfig.access` | public | public | public | public | 🟢 正确 |
| `publishConfig.provenance` | 缺 | 缺 | 缺 | 缺 | 🔴 provenance 未配置 |
| `repository` | **缺** | **缺** | **缺** | **缺** | 🔴 **provenance 硬性前置** |
| `homepage` / `bugs` / `keywords` / `author` | 缺 | 缺 | 缺 | 缺 | 🟡 元数据质量 |
| LICENSE 文本 | 包目录无 LICENSE | 同左 | 同左 | 同左 | 🟡 tarball 可能不含许可证全文 |

补充：

- `@xui/react` 与 `@xui/data-grid` 开启 `sourceMap` / `declarationMap`，但 `files` 不含 `src`。产物里的 `.map` 会指向未随包发布的源码，消费者看到的是坏 sourcemap。建议发布构建关闭 map，或把 `src` 一并纳入。
- `@xui/react` 的第三方依赖（Radix、`react-remove-scroll`）使用精确版本。开发可复现性好，但作为库发布时容易与消费者已有的 Radix 版本产生重复副本。建议评估改为 `^` 范围。
- `exports` 只有 `types` + `import`。ESM-only 是架构决定，可接受；若要兼容更多打包器，可补 `default` 条件。

### 2.4 provenance 与 dist-tag 方案

**provenance 的前置条件（当前都不满足）：**

1. 每个包补 `repository`，且 `url` 指向本仓库、`directory` 指向包目录：
   ```json
   "repository": {
     "type": "git",
     "url": "git+https://github.com/xunserver/xui.git",
     "directory": "packages/react"
   }
   ```
2. 发布 workflow 声明 OIDC 权限：
   ```yaml
   permissions:
     contents: read
     id-token: write
   ```
3. 发布命令带 `--provenance`（或设置 `NPM_CONFIG_PROVENANCE=true`）。

**推荐做法：npm Trusted Publishing（OIDC），不使用长期 npm token。**

- 在 npm 上为四个包配置 trusted publisher：仓库 `xunserver/xui`、workflow 文件名、environment。
- 这样 workflow 不需要 `NPM_TOKEN` secret，攻击面更小；provenance 自动附带。
- 首次发布前需要在 npm 侧完成 publisher 配置（这是 owner 在 npm 网页上的动作，不在本次审计范围内）。

**dist-tag 方案：**

| 场景 | 命令 | 说明 |
| --- | --- | --- |
| RC 发布 | `changeset publish --tag rc` | 预发布绝不能落到 `latest` |
| RC 转正 | `npm dist-tag add @xui/react@1.0.0 latest` | 对三个 Core 包分别执行 |
| 回退 latest | `npm dist-tag add @xui/react@<上一个稳定版> latest` | 只移动标签，不改历史 |
| 清理预发布标签 | `npm dist-tag rm @xui/react rc` | 可选 |

建议在发布手册中固定：**`latest` 只由稳定版占用；`rc`/`next` 只由预发布占用；任何预发布命令必须显式 `--tag`。**

### 2.5 发布流水线缺口（P0）

当前**没有**发布流水线。建议新增 `.github/workflows/release.yml`（本次不创建，仅给方案）：

```yaml
name: Release
on:
  push:
    branches: [main]
permissions:
  contents: write      # changesets/action 创建 Version PR / tag
  pull-requests: write
  id-token: write      # provenance
concurrency:
  group: release
  cancel-in-progress: false
jobs:
  release:
    runs-on: ubuntu-24.04
    environment: npm-publish   # 需要 owner 审批
    steps:
      - checkout
      - pnpm/action-setup + setup-node (cache: pnpm)
      - pnpm install --frozen-lockfile
      - pnpm verify
      - pnpm test:browser
      - pnpm build
      - uses: changesets/action@v1
        with:
          version: pnpm version
          publish: pnpm release
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
          NPM_CONFIG_PROVENANCE: "true"
```

配套缺口：

1. **无构建钩子**：`@xui/react` / `@xui/data-grid` 的 `build` 只跑 `tsc`；`dist/styles.css` 由根 `build` 里的 `scripts/copy-css.mjs` 生成。如果直接 `npm publish`，很可能缺 CSS。发布流程必须先跑根 `pnpm build`（或在包内加 `prepack`）。
2. **无 `release` / `version` script**：changesets/action 需要可调用的命令。
3. **无 GitHub Environment 审批**：发布前应有人工批准（与 SOUL.md 的“获批部署”一致）。
4. **无 tag 策略**：changesets 默认打 `@xui/react@1.0.0` 形式的 tag；需确认与仓库 tag 规范一致。
5. **`on: push` 无分支过滤**：未来加 release workflow 时要避免与 `ci.yml` 的 tag 触发互相干扰。

---

## 3. 产物验证

### 3.1 现有覆盖

| 检查 | 位置 | 覆盖 |
| --- | --- | --- |
| 构建 + 类型检查 + 单测 + consumer 类型 | `pnpm verify` | 🟢 |
| `npm pack --dry-run` | `pack:check` | 🟡 只打印、不校验内容 |
| packed tarball 安装 + 导入 + 子路径 + CSS | `tests/package-artifact/packed-install.test.ts` | 🟡 仅 `theme` / `react` / `tailwind` |
| 四个 fixtures 浏览器测试 | `tests/browser/*` + Playwright | 🟢 |
| 架构契约测试（exports、层级、token、CI 配置等） | `tests/architecture/*` | 🟢 |

`packed-install.test.ts` 确实做了真实安装：`pnpm build` → `npm pack` → 临时目录 `npm install` → 读取 CSS → `import` 根与五个子路径。这是很好的基础。

### 3.2 缺口

**P1**

1. **data-grid 未覆盖**：tarball 测试只测 3 个包。data-grid 目前是占位，暂可不测；但 Phase 9 前必须补上，否则“四个包”的发布承诺没有证据。
2. **类型只对 workspace 校验**：`typecheck:consumer` 走 `node_modules` 的 workspace 链接，读的是本地 `dist`，不是 tarball。架构 §61 要求“exports/types/CSS 在真实发布产物上可用”。建议增加：在 tarball 消费者目录里用 `tsc --noEmit` 编译一段导入代码。
3. **`pack:check` 是弱检查**：`npm pack --dry-run` 即使 `exports` 指向的文件不存在也可能返回 0。建议解析 dry-run 的 JSON 输出（`npm pack --dry-run --json`）并断言关键文件存在。
4. **RSC / Next 未从 tarball 验证**：浏览器 fixtures 用的是 workspace 源，不是发布产物。
5. **LICENSE 文本**：各包目录没有 LICENSE，npm 不会把仓库根 LICENSE 自动带进包 tarball。建议每包放一份 LICENSE（或 `prepack` 复制），并在产物测试中断言。
6. **sourcemap 指向未发布源码**：见 2.3。

**P2**

7. **测试残留 `.tgz`**：`packed-install.test.ts` 在每个包目录留下 tarball，且用 `readdirSync(...).find(*.tgz)` 取第一个，可能选到旧版本。建议 `npm pack --pack-destination <tmp>` 并在结束后清理。
8. **网络依赖**：临时目录 `npm install` 会联网并自动安装 `^19.0.0` 的 React；CI 抖动或 registry 波动会造成假失败。
9. **重复构建**：`pnpm verify` 里 `build` 出现三次（verify 开头、`pnpm test` 内的 packed-install、`pack:check`）。现在的仓库很小、增量构建很快，但随包增长会放大。建议把产物测试拆成独立的 `test:artifact`，不放进 `pnpm test`。

### 3.3 发布前验证清单（建议固化）

在打 tag / 执行 publish 之前，按顺序全部通过：

- [ ] `git status` 干净；分支为 `main`；HEAD 与预期提交一致
- [ ] `pnpm install --frozen-lockfile`
- [ ] `pnpm verify`
- [ ] `pnpm test:browser`
- [ ] `pnpm changeset status`，确认待发布包与预期版本一致
- [ ] `pnpm version`（`changeset version`）后人工审查 `CHANGELOG.md` 与四个 `package.json` 版本
- [ ] `pnpm build`（必须走根构建，确保 `dist/styles.css` 存在）
- [ ] 对四个包执行 `npm pack --pack-destination /tmp/xui-release`
- [ ] 检查每个 tarball：`package.json`、`README.md`、`LICENSE`、`dist/*.js`、`dist/*.d.ts`、`dist/styles.css`、`exports` 指向的文件全部存在
- [ ] 在全新临时目录安装四个 tarball，验证根导入、子路径导入、CSS 解析
- [ ] 对 tarball 消费者执行 `tsc --noEmit`
- [ ] 用 tarball 跑 `no-tailwind`、`company-theme`、`next-rsc` 构建
- [ ] `npm publish --dry-run --provenance`（不实际发布；确认 provenance 配置无误）
- [ ] CI 失败时 Playwright 截图、trace、report 能作为 artifact 下载
- [ ] Phase 8 建立视觉基线后，基线文件与 diff 图能作为 artifact 下载
- [ ] data-grid 已按 Phase 9 状态决定“发布 / 排除”
- [ ] owner 已批准发布（GitHub Environment 审批）

---

## 4. 回滚与发布后验证

### 4.1 回滚原则

npm 不允许覆盖已发布版本。回滚不是“撤销”，而是**用新版本纠正 + 用 dist-tag 止损 + 用 deprecate 告知**。

| 场景 | 动作 | 说明 |
| --- | --- | --- |
| 刚发布，发现严重问题 | `npm deprecate @xui/react@<v> "reason"` | 最快止损；安装者会看到警告 |
| 需要修复 | 发布 patch（`1.0.1`） | 正常路径；不要试图重发同版本 |
| `latest` 指向了坏版本 | `npm dist-tag add @xui/react@<prev> latest` | 只移动标签，历史版本仍在 |
| 预发布标签错误 | `npm dist-tag rm @xui/react rc` / 重新 `add` | 不影响 `latest` |
| 发布后 72 小时内且必须删除 | `npm unpublish @xui/react@<v>` | 最后手段；需 owner 批准，且会留痕 |
| 整个包误发 | `npm unpublish @xui/<pkg> --force`（极不推荐） | 会破坏依赖者，应优先 deprecate |

**判定回滚的条件（建议写进发布手册）：**

- 发布 tarball 缺入口文件、`exports` 无法解析、类型缺失；
- 安装失败或 peer 依赖冲突；
- RSC / SSR 构建失败；
- 严重运行时错误且无法在短时间内以 patch 修复；
- provenance 缺失或来源不可信。

### 4.2 发布后冒烟检查

发布完成后，在**不依赖 workspace** 的全新目录执行：

```bash
mkdir -p /tmp/xui-smoke && cd /tmp/xui-smoke
npm init -y
npm install @xui/react@<v> @xui/theme@<v> @xui/tailwind@<v> react react-dom
```

检查项：

1. **版本与标签**
   ```bash
   npm view @xui/react dist-tags versions time
   ```
   确认 `latest` / `rc` 指向正确版本。
2. **入口与子路径**
   ```bash
   node --input-type=module -e "import('@xui/react').then(m=>console.log(Object.keys(m)))"
   node --input-type=module -e "import('@xui/react/button').then(m=>console.log(!!m.Button))"
   ```
3. **CSS 与主题**
   ```bash
   node -e "console.log(require.resolve('@xui/react/styles.css'))"
   node -e "console.log(require.resolve('@xui/theme/trading-dark.css'))"
   node -e "console.log(require.resolve('@xui/tailwind'))"
   ```
4. **类型**：用 `tsc --noEmit` 编译一段导入 `Button`、`Dialog`、`Field` 的代码。
5. **tar 内容**：`npm pack @xui/react@<v>` 后 `tar -tzf`，确认无 `src` 泄漏、`dist/styles.css` 存在、LICENSE 存在。
6. **provenance**
   ```bash
   npm view @xui/react@<v> dist.attestations
   npm audit signatures
   ```
   确认 attestation 存在且指向 `xunserver/xui`。
7. **RSC**：用发布版本跑一次 `next build`（fixture 改指向 registry 版本）。
8. **回归**：在发布版本上运行四个 fixtures 的浏览器冒烟（可由 CI 的 `workflow_dispatch` 触发）。
9. **CI 产物留存**：失败时从 Actions 下载 `playwright-report`、`test-results`（含截图与 trace）；Phase 8 建立视觉基线后，基线文件与 diff 图也必须作为 artifact 可下载。

### 4.3 发布后观察窗口

- 0–1 小时：安装成功率、`npm view` 标签、registry 传播延迟（CDN 可能几分钟）。
- 24 小时：GitHub issues、下载量异常、依赖方反馈。
- 若 24 小时内出现 P0，按 4.1 执行 deprecate + patch，并记录到发布记录。

---

## 5. 建议的下一步

### 5.1 发布前必须完成（P0）

1. 给四个包补 `repository`（含 `directory`），为 provenance 铺路。
2. 决定并实现发布流水线：新 workflow + `version`/`release` 脚本 + 根构建前置 + GitHub Environment 审批。
3. 处理 data-grid：Phase 9 前加入 changesets `ignore` 或设 `private`，避免 0.0.0 被误发。
4. 定 Core 1.0 版本路径：`major` changeset 直接 1.0.0，或 `pre enter rc` 先发 RC。
5. 补每包 LICENSE 文本，并在产物测试中断言。

### 5.2 建议尽快完成（P1）

6. 扩展产物测试到四包，并增加 tarball 上的 `tsc` 与 RSC 验证。
7. 修 `packed-install.test.ts` 的 `.tgz` 残留与联网不确定性。
8. CI 加 `concurrency`、`permissions`、`timeout-minutes`、失败产物上传。
9. 给 `main` 开分支保护：要求 PR、要求 CI 通过；评估开启 Dependabot 安全更新。
10. 写发布手册（本文件第 3.3、4.1、4.2 节可作为初稿）。

### 5.3 需要宙斯 / 业主决定

1. **发布凭据方式**：推荐 npm Trusted Publishing（OIDC，无长期 token）；需 owner 在 npm 侧配置。
2. **Core 三包是否在同一次发布中到 1.0**：架构要求独立 SemVer，但 1.0 里程碑通常需要协调版本；建议一次 changeset version 同时产出三个 1.0.0。
3. **data-grid 的临时处置**：`ignore` 还是 `private`，以及 Phase 9 解禁条件。
4. **是否立即开分支保护与 release environment 审批**：这会改变现有合并流程。
5. **本报告文件的归属**：当前写在 `docs/release/`（未提交、未改 workflow 与产品代码）；是否由你们在 docs 分支提交。

---

## 附录 A：证据与命令

```bash
# 审计基线
git -C /home/xun/Project/xui log -1 origin/main        # d9c7ebc
git -C /home/xun/Project/xui archive origin/main | tar -x -C <tmp>   # 只读快照

# CI 历史
gh run list -R xunserver/xui -L 30
gh run view 47679610367 -R xunserver/xui --json jobs
gh run view 47667948964 -R xunserver/xui --log-failed

# npm 现状（四包均 404，从未发布）
npm view @xui/react version
npm view @xui/theme version
npm view @xui/tailwind version
npm view @xui/data-grid version

# 仓库保护
gh api repos/xunserver/xui/branches/main/protection     # 404 Branch not protected
gh api repos/xunserver/xui --jq '{default_branch,visibility,security_and_analysis}'
```

## 附录 B：关键文件

| 文件 | 作用 |
| --- | --- |
| `.github/workflows/ci.yml` | 唯一 CI workflow |
| `package.json` | verify / build / pack:check 脚本 |
| `.changeset/config.json` | changesets 配置 |
| `.changeset/phase-*.md` | 三个待发布 changeset |
| `packages/*/package.json` | 四个包的发布元数据 |
| `packages/react/src/styles.css` | 需由根 `scripts/copy-css.mjs` 复制到 `dist` |
| `scripts/copy-css.mjs` | CSS 产物复制（仅在根 build 中执行） |
| `tests/package-artifact/packed-install.test.ts` | tarball 安装测试（3/4 包） |
| `tests/consumer/tsconfig.json` | consumer 类型检查（workspace，不是 tarball） |
| `playwright.config.ts` | 4 个 fixtures、4 个 webServer、CI retries=2 |
| `docs/architecture.md` §45/§59/§61 | 发布包、版本、DoD 约束 |

---

*本报告为只读审计产出。未实际发布任何包，未请求或写入任何 npm token，未修改产品代码或现有 workflow。*
