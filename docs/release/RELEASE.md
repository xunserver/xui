# XUI 发布运行手册（Release Runbook）

本文档描述 XUI 的 npm 发布流程。当前阶段配套的 `.github/workflows/release.yml`
是 **dry-run 优先的草案**：只能手动触发，默认不真正发布，不包含任何密钥，也不创建
Git tag 或 GitHub Release。

## 1. 发布范围

| 包 | 版本线 | dist-tag | 说明 |
| --- | --- | --- | --- |
| `@xui/theme` | 1.0 | `rc` / `latest` | Core，与 React/tailwind 共享 1.0 线 |
| `@xui/react` | 1.0 | `rc` / `latest` | Core |
| `@xui/tailwind` | 1.0 | `rc` / `latest` | Core |
| `@xui/data-grid` | 0.x | `beta` | 独立版本线，任何情况下都不属于 Core 1.0 |

Core 三个包必须一起发布、保持同一版本号。`@xui/data-grid` 仍处于 0.x/beta，
单独手动发布，不能随 Core 一起发。

## 2. 发布顺序与前置条件

发布必须严格按以下顺序推进，任何一步未完成都不要进入下一步：

1. **Phase 8 视觉基线合并**（PR #25）。`pnpm test:visual` 与 release workflow 的
   visual regression 步骤都依赖这些基线。
2. **Phase 11 changeset / RC 准备**。确认 changeset、`pre.json` 与版本策略后合并到
   `main`。
3. **手动触发 Release workflow**。从受保护的 `main` 提交运行，先 dry run，再经
   `npm-publish` environment 审批后正式发布。

在上述顺序之上，发布前还必须全部满足：

1. Phase 8 的视觉基线已合并。`pnpm test:visual` 依赖 `tests/browser` 下的基线快照；
   在 PR #25 合并前该命令会失败，release workflow 也会在 visual regression 步骤中止。
2. Phase 11 的 changeset 已存在。发布分支上必须有覆盖待发布包（Core 为 `major`）
   的 changeset，否则 `pnpm changeset version` 不会产生预期版本。
3. Owner 配置已完成（见第 3 节）。
4. `main` 干净且与远端一致；发布 workflow 只从 `main` 的受保护提交手动触发。

### 2.1 test:artifact 覆盖范围

当前的 `pnpm test:artifact`（`tests/package-artifact/packed-install.test.ts`）覆盖：
tarball 安装、根入口与子路径导入、CSS 解析、以及打包产物的基本可用性。

Phase 8 合并后、Phase 11 正式发布前，必须把 Phase 8 已有的 tarball `tsc` 类型检查
与 RSC 验证接入 `pnpm test:artifact`，在发布流水线中真正验证发布产物（而不是
workspace 链接）。在此之前，`test:artifact` 的覆盖仍是不完整的。

## 3. Owner 配置清单（必须由 owner 完成，本 PR 不做）

以下事项涉及 npm 与 GitHub 账户设置，**owner must do**，本仓库的代码改动不会、
也不能代替它们：

1. **npm Trusted Publishing**：在 npm 上为四个包分别配置 Trusted Publishing，
   publisher 选择 GitHub Actions，仓库填 `xunserver/xui`，workflow 填 `release.yml`，
   environment 填 `npm-publish`。不要配置长期有效的 npm token。
2. **GitHub Environment `npm-publish`**：创建该 environment，设置 required reviewers
   （由 owner 审批），并关闭 bypass，确保发布一定经过人工批准。
3. **`main` 的 branch protection**：要求通过 PR 合并，要求 `verify` 检查通过，
   禁止 force push，禁止删除分支；可选地为发布 tag 增加保护规则。
4. **确认不需要 `NPM_TOKEN`**：Trusted Publishing 走 OIDC，仓库中不应存在任何
   `NPM_TOKEN` secret；如果历史遗留，先删除再发布。

## 4. RC → 1.0.0 发布流程

### 4.1 准备 RC

```bash
pnpm changeset pre enter rc
```

确认存在一个针对 `@xui/theme`、`@xui/react`、`@xui/tailwind` 的 `major`
changeset（可编辑或新增 `.changeset/*.md`），然后提交并开 PR：

```bash
git add .changeset
git commit -m "chore: enter 1.0.0-rc prerelease"
git push
```

PR 合并到 `main` 后，`.changeset/pre.json` 会存在于 `main` 上。

### 4.2 试运行（dry run）

在 GitHub Actions 中手动运行 **Release** workflow：

- `dist_tag`：`rc`
- `dry_run`：`true`
- `publish_data_grid`：`false`

该次运行会依次执行 `pnpm verify`、`pnpm test:browser`、`pnpm test:visual`、
`pnpm changeset version`、`pnpm build`、`pnpm test:artifact`，然后对三个 Core
包执行 `npm publish --dry-run --provenance --access public --tag rc`。

检查日志与生成的 tarball 内容，确认没有缺失 `dist/styles.css`、`README.md`、
`LICENSE`。`dry_run=true` 不会向 registry 写入任何内容。

### 4.3 发布 RC

在 Environment `npm-publish` 完成 owner 审批后，用相同参数重新运行，但把
`dry_run` 设为 `false`。这会发布 `1.0.0-rc.0`（后续 RC 递增为 `1.0.0-rc.1` 等）
到 `rc` dist-tag。

发布后执行 registry smoke test（见第 7 节）。

### 4.4 转为正式版

在 `main` 上退出 prerelease 模式：

```bash
pnpm changeset pre exit
git add .changeset
git commit -m "chore: exit 1.0.0-rc prerelease"
git push
```

合并 PR 后，再次手动运行 Release workflow：`dist_tag=latest`，先 `dry_run=true`
检查，再 `dry_run=false` 并完成 environment 审批。最终把 `1.0.0` 发布到 `latest`。

再次执行 registry smoke test。

> 注意：workflow 的 guard 会强制校验前置状态：`rc` 要求
> `.changeset/pre.json` 存在，`latest` 要求它不存在。状态不符会直接失败并提示
> 运行 `pnpm changeset pre enter rc` / `pnpm changeset pre exit`。

## 5. DataGrid 0.x 发布

`@xui/data-grid` 与 Core 1.0 完全独立：

1. 先用单独的手动流程完成 data-grid 的版本化。Core 的 `pnpm changeset version`
   带 `--ignore @xui/data-grid`，不会为它升版本。
2. 单独手动运行 Release workflow。
3. 设置 `publish_data_grid=true`，`dist_tag` 可以是 `rc` 或 `latest`（该输入只影响
   Core；data-grid 始终使用 `--tag beta`），`dry_run` 先设为 `true`。
4. workflow 会断言 `packages/data-grid/package.json` 的版本以 `0.` 开头，否则失败。
   不要通过修改版本绕过该检查。
5. 确认 dry run 日志后再用 `dry_run=false` 发布到 `beta`。
6. 绝不能从 Core 发布步骤发布 data-grid，也不能把 data-grid 纳入 1.0 版本号。

## 6. 回滚（rollback）与 dist-tag 纠正

npm 不允许覆盖已发布版本。回滚的原则是：**发新版本纠正 + 移动 dist-tag 止损 +
deprecate 告知**。

1. **优先 `npm deprecate` + patch release**：发现缺陷时，对受影响版本执行
   `npm deprecate @xui/react@1.0.0 "reason"`，再发布一个修复版本。
2. **把 `latest` 移回上一个稳定版**：
   ```bash
   npm dist-tag add @xui/react@<previous> latest
   ```
   对 `@xui/theme`、`@xui/tailwind` 分别执行。只移动标签，不修改已发布历史。
3. **修正或移除预发布标签**：
   ```bash
   npm dist-tag rm @xui/react rc
   npm dist-tag add @xui/react@<good-version> rc
   ```
   `beta` 同理。
4. **`npm unpublish` 仅限发布后 72 小时内，且必须经 owner 批准**。超过窗口或已有
   下游依赖时，不要 unpublish，改用 deprecate + 新版本。

## 7. 发布后 smoke checklist

在一个全新的临时项目中安装精确版本并逐项验证：

1. **安装精确版本**：`npm install @xui/theme@<v> @xui/react@<v> @xui/tailwind@<v>`
   （需要时再加 `@xui/data-grid@<v>`）。
2. **导入根入口与子路径**：验证 `@xui/react` 根导入和若干子路径（例如
   `@xui/react/button`）可解析。
3. **CSS 可解析**：验证 `@xui/theme/trading-dark.css`、`@xui/react/styles.css`，
   以及 data-grid 的 `@xui/data-grid/styles.css`。
4. **消费者类型检查**：在临时项目中对一段导入代码执行 `tsc --noEmit`。
5. **Next/RSC 启动**：用 Next.js Server Component 消费一次，确认可以构建和启动。
6. **验证 provenance**：
   ```bash
   npm view @xui/react dist.attestations
   npm audit signatures
   ```
7. **检查 dist-tags**：
   ```bash
   npm view @xui/theme dist-tags
   npm view @xui/react dist-tags
   npm view @xui/tailwind dist-tags
   npm view @xui/data-grid dist-tags
   ```

## 8. CI 中的版本行为

Release workflow 在 CI 内临时执行 `pnpm changeset version`，只修改该次 runner 的
工作区，**不会提交回仓库**，也不会创建 tag 或 GitHub Release。因此 registry 上的
版本号与 `main` 中 `package.json` 的版本号可能不同步。

如果希望仓库中有可审计的版本提交，请在运行 Release workflow 之前单独创建并合并
一个 Version Packages PR（包含 `changeset version` 的结果）。否则接受 CI 内临时
版本化、仓库版本保持不变的做法。

## 9. 已知注意事项与风险

1. Core 版本步骤使用 `pnpm changeset version --ignore @xui/data-grid`，因此 data-grid
   的 changeset 不会影响 Core 三个包的版本。data-grid 保持独立 0.x/beta，需要先通过
   单独的手动流程完成版本化，再运行它的 beta 发布步骤；**不要从 Core 步骤发布
   data-grid**。
2. `pnpm test:visual` 依赖 Phase 8 的视觉基线。PR #25 合并前，任何真实发布运行都会
   在该步骤失败；这是已知前置条件，不是 workflow 缺陷。
3. workflow 禁止使用 `changeset publish`、`pnpm -r publish`、通配符 filter
   （如 `--filter "./packages/**"`）或任何 `NPM_TOKEN`；发布目标必须是显式包名。
4. 发布只通过 npm Trusted Publishing（OIDC）完成，workflow 仅申请
   `contents: read` 与 `id-token: write`，不申请 `contents: write`，也不创建
   GitHub Release/tag。
