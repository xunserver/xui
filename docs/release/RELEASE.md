# XUI 发布运行手册（Release Runbook）

本文档描述 XUI 的 npm 发布流程。`.github/workflows/release.yml` 只能手动触发，
默认 dry run，不执行版本化：版本由合并前的 Version Packages PR 提交，workflow
只校验已提交版本并发布。非 dry run 发布成功后，独立的 `tag` job 会创建 git tag
与 GitHub Release。当前草案不包含任何密钥，也不修改 GitHub/npm 设置。

## 1. 发布范围

| 包 | 版本线 | dist-tag | 说明 |
| --- | --- | --- | --- |
| `@xunserver/xui/theme.css` | 1.0 | `rc` / `latest` | Core，与 React/tailwind 共享 1.0 线 |
| `@xunserver/xui` | 1.0 | `rc` / `latest` | Core |
| `@xunserver/xui/tailwind` | 1.0 | `rc` / `latest` | Core |
| `@xunserver/xui/data-grid` | 0.x | `beta` | 独立版本线，任何情况下都不属于 Core 1.0 |

Core 三个包必须一起发布、保持完全相同的版本号。`@xunserver/xui/data-grid` 仍处于
0.x/beta，单独发布，不能随 Core 一起发。

## 2. 发布顺序与前置条件

发布必须严格按以下顺序推进，任何一步未完成都不要进入下一步：

1. **Phase 8 视觉基线合并**（PR #25）。`pnpm test:visual` 与 release workflow 的
   visual regression 步骤都依赖这些基线。
2. **Phase 11 Version Packages PR**。在合并前更新 `package.json` 与 `CHANGELOG`，
   把目标版本提交到 `main`。Core 与 data-grid 使用各自的 Version Packages PR。
3. **手动触发 Release workflow**。从受保护的 `main` 提交运行，先 dry run；非
   dry run 成功后由 `tag` job 创建 git tag 与 GitHub Release。

在上述顺序之上，发布前还必须全部满足：

1. Phase 8 的视觉基线已合并（PR #25），`pnpm test:visual` 已通过。视觉基线仍是
   发布硬前置：若基线缺失或被回退，`pnpm test:visual` 会失败，release workflow
   也会在 visual regression 步骤中止。
2. Version Packages PR 已合并。`packages/*/package.json` 中的版本就是待发布版本；
   workflow 不会再运行 `changeset version`。
3. Owner 配置已完成（见第 3 节）。
4. `main` 干净且与远端一致；release workflow 只允许在 `refs/heads/main` 上运行。

### 2.1 test:artifact 覆盖范围

`pnpm test:artifact` 运行 `vitest run tests/package-artifact`，覆盖两个测试文件：
tarball 安装、根入口与子路径导入、CSS 解析、data-grid 安装与类型检查，以及
Phase 8 已实现的 tarball 上的 `tsc` 类型检查与 SSR/RSC 渲染验证；另有 data-grid
workspace 依赖改写检查。这些验证直接复用 Phase 8 的产物测试，不再单独实现。
运行 `pnpm test:artifact` 前必须先执行 `pnpm build`；release workflow 已按
Build → Test packed artifacts 的顺序执行。

## 3. Owner 配置清单（必须由 owner 完成，本 PR 不做）

以下事项涉及 npm 与 GitHub 账户设置，**owner must do**，本仓库的代码改动不会、
也不能代替它们：

1. **确认 `@xunserver/xui` scope 的归属与发布权限**：用 owner 的 npm 账户确认该账户（或
   其所属 org）拥有 `@xunserver/xui` scope，并且有权限首次发布 `@xunserver/xui/theme.css`、
   `@xunserver/xui`、`@xunserver/xui/tailwind`、`@xunserver/xui/data-grid`。如果 scope 未注册、已属于其他
   org，或账户没有发布权限，首次 `npm publish` 会直接失败；这一步必须在首次真实
   发布前完成。
2. **npm Trusted Publishing（首次真实发布前必须完成）**：在 npm 上为四个包分别
   配置 Trusted Publishing，publisher 选择 GitHub Actions，仓库填
   `xunserver/xui`，workflow 填 `release.yml`，environment 填 `npm-publish`。
   每个包都必须在首次真实发布前配置完成，否则该包无法通过 OIDC 发布；不要配置
   长期有效的 npm token。
3. **GitHub Environment `npm-publish`**：创建该 environment，设置 required reviewers
   （由 owner 审批），并关闭 bypass，确保发布一定经过人工批准。
4. **`main` 的 branch protection**：要求通过 PR 合并，要求 `verify` 检查通过，
   禁止 force push，禁止删除分支；可选地为发布 tag 增加保护规则。
5. **确认不需要 `NPM_TOKEN`**：Trusted Publishing 走 OIDC，仓库中不应存在任何
   `NPM_TOKEN` secret；如果历史遗留，先删除再发布。

`tag` job 使用 GitHub 内置的 `secrets.GITHUB_TOKEN` 创建 Release，不需要额外 secret。

## 4. Version Packages PR 与 RC → 1.0.0

### 4.1 Core Version Packages PR

RC 阶段需要先进入 prerelease 模式，再分两步生成 Core 版本。**不要使用
`pnpm changeset version --ignore @xunserver/xui/data-grid`**：changesets 3.0.3 在
`.changeset/config.json` 的 `ignore` 已包含 fixtures 时会拒绝 `--ignore` 参数，
命令会直接失败。使用下面经过验证的两步流程：

```bash
# 1. 先按普通（非 pre）模式消费全部待发布 changeset，四个包都推进到 0.1.0
pnpm changeset version

# 2. 进入 RC prerelease 模式，并新增一个针对 Core 三包的 major changeset
pnpm changeset pre enter rc
cat > .changeset/core-1-0-rc.md <<'EOF'
---
"@xunserver/xui": major
"@xunserver/xui/theme.css": major
"@xunserver/xui/tailwind": major
---

XUI Core 1.0 release candidate: freeze the component catalog, public props and
types, semantic tokens, documented CSS variables/classes/data states, behavior
defaults, and keyboard contracts. DataGrid remains an independent 0.x beta.
EOF

# 3. 临时把 @xunserver/xui/data-grid 加入 .changeset/config.json 的 ignore（保留四个
#    fixture），再执行版本化；完成后必须把 ignore 恢复为原来的四个 fixture。
pnpm changeset version
pnpm install
```

第 1 步会消费全部已有 changeset，并把 `@xunserver/xui/theme.css`、`@xunserver/xui`、
`@xunserver/xui/tailwind`、`@xunserver/xui/data-grid` 都推进到 `0.1.0`。第 3 步只在临时 ignore
生效时把 Core 三包推进到 `1.0.0-rc.0`；`@xunserver/xui/data-grid` 保持 `0.1.0`，其
`@xunserver/xui` 依赖保持 `workspace:*`。临时 ignore 是必要的：pre 模式会因内部
依赖联动而改动 data-grid，加入 ignore 才能让 Core 与 grid 的版本线解耦。

第 3 步的 `pnpm changeset version` 会把 `.changeset/core-1-0-rc.md` 移动到
`.changeset/pre/core-1-0-rc.md`。提交时必须包含 `.changeset/pre.json` 和
`.changeset/pre/` 下的文件（当前即 `.changeset/pre/core-1-0-rc.md`）。
`.changeset/pre.json` 只有 `mode` 与 `tag` 两个字段，这是 changesets 3.0.3 的
正常输出，不是缺字段，**不要手工补 `initialVersions`**。`.changeset/pre/` 也不是
人工记录：`pnpm changeset pre exit` 会明确提示它作为正式版 changelog 使用，
`pnpm changeset version` 后该目录会被消费并删除；不要把它移动到无关位置。

版本化完成后确认 `git diff .changeset/config.json` 为空，再提交结果并开 PR：

```bash
git add .changeset packages pnpm-lock.yaml
git commit -m "chore: version packages for 1.0.0-rc"
git push
```

`changeset version` 可能更新 `pnpm-lock.yaml`，必须一起提交；漏掉它会导致后续
`pnpm install --frozen-lockfile` 失败。RC 和正式版两个 Version Packages PR 都要这样做。

PR 合并到 `main` 后，发布 workflow 只读取这些已提交版本，不再执行版本化。

data-grid 的 changeset 会在 Core Version Packages PR 的第 1 步（普通
`changeset version`）被消费并推进到 `0.1.x`；此后如果 data-grid 还有新的
changeset，再由它**自己的** Version Packages PR 消费，避免 Core 1.0 与 grid
beta 相互污染。

### 4.2 试运行（dry run）

在 GitHub Actions 中手动运行 **Release** workflow：

- `publish_core`：`true`
- `publish_data_grid`：`false`
- `dist_tag`：`rc`
- `dry_run`：`true`

该次运行会依次执行 `pnpm verify`、`pnpm test:browser`、`pnpm test:visual`、
`pnpm build`、`pnpm test:artifact`，然后：

1. 校验已提交版本：三个 Core 包版本必须相同，且匹配 `1.0.0-rc.<n>`；
2. 预检 registry：用 `npm view "<pkg>@<version>" version --json` 的错误码判断，
   只有 `E404` 表示未发布；其他错误中止；
3. 对三个 Core 包执行 `pnpm pack` 生成 tarball，再执行
   `npm publish <tarball> --dry-run --provenance --access public --tag rc`。

检查日志与生成的 tarball 内容，确认没有缺失 `dist/styles.css`、`README.md`、
`LICENSE`。`dry_run=true` 不会向 registry 写入任何内容，也不会创建 tag/Release；
发布后也可以用 dry-run 复验，此时“版本或 tag 已存在”只产生 warning，不会改动
registry/tag。

### 4.3 发布 RC

在 Environment `npm-publish` 完成 owner 审批后，用相同参数重新运行，但把
`dry_run` 设为 `false`。这会发布 `1.0.0-rc.0`（后续 RC 递增为 `1.0.0-rc.1` 等）
到 `rc` dist-tag，并由 `tag` job 创建 `v1.0.0-rc.0`。

发布后执行 registry smoke test（见第 7 节）。

### 4.4 转为正式版

先退出 prerelease 模式，再创建新的 Version Packages PR。正式版同样**无条件**在
`pnpm changeset version` 之前临时把 @xunserver/xui/data-grid 加入
`.changeset/config.json` 的 `ignore`（保留四个 fixture），版本化完成后立即恢复：

```bash
pnpm changeset pre exit

# 在 .changeset/config.json 的 ignore 中临时加入 @xunserver/xui/data-grid（保留四个 fixture）
pnpm changeset version
pnpm install

# 版本化完成后立即把 config.json 的 ignore 恢复为原来的四个 fixture
git add .changeset packages pnpm-lock.yaml
git commit -m "chore: version packages for 1.0.0"
git push
```

这里同样不能使用 `--ignore`，原因见 §4.1。之所以**无条件**临时忽略 data-grid：
`.changeset/config.json` 的 `updateInternalDependencies: patch` 会在 Core 版本
从 `1.0.0-rc.0` 变为 `1.0.0` 时联动 data-grid 的依赖范围，即使 data-grid 自己
没有任何待发布 changeset，也会把 `@xunserver/xui/data-grid` 从 `0.1.0` 推到 `0.1.1`。
只有临时 ignore 才能保持 data-grid 的独立 0.x 版本线。

实际结果（changesets 3.0.3）：

- 若**不**临时 ignore data-grid：Core → `1.0.0`，`@xunserver/xui/data-grid` 从 `0.1.0`
  变成 `0.1.1`。
- 若按本节临时 ignore data-grid：Core → `1.0.0`，`@xunserver/xui/data-grid` 保持
  `0.1.0`，其 `@xunserver/xui` 依赖仍为 `workspace:*`。

两种情况下 `.changeset/pre/` 都会被消费，`.changeset/pre.json` 最终被删除。
版本化完成后确认 `git diff .changeset/config.json` 为空。

同样要提交 `pnpm-lock.yaml`；原因见 §4.1。

PR 合并后，再次手动运行 Release workflow：`dist_tag=latest`，
`publish_core=true`，先 `dry_run=true` 检查，再 `dry_run=false` 并完成 environment
审批。最终把 `1.0.0` 发布到 `latest`，并由 `tag` job 创建 `v1.0.0`。

再次执行 registry smoke test。

> 版本守卫：`dist_tag=rc` 只接受 `1.0.0-rc.<n>`；`dist_tag=latest` 只接受
> `1.0.0`。版本不符时 workflow 会直接失败，不会发布。

## 5. DataGrid 0.x 独立发布

`@xunserver/xui/data-grid` 与 Core 1.0 完全独立，但**必须先发布 Core**：

1. 先确认 data-grid 已完成版本化。data-grid 已有的 changeset 会在 Core Version
   Packages PR 的第 1 步（普通 `changeset version`）被消费并推进到 `0.1.x`；
   此后新增的 changeset 由 data-grid 自己的 Version Packages PR 消费。
2. 先按第 4 节发布 Core（`rc` 或 `1.0.0`），并在 npm 上确认
   `@xunserver/xui@<version>` 已存在。data-grid tarball 中的 `workspace:*` 会被 pnpm
   改写成当前 workspace 的 `@xunserver/xui` 版本，Core 未发布时不能发 data-grid。
3. 再单独运行 Release workflow，设置 `publish_core=false`、`publish_data_grid=true`。
   Core 与 data-grid 必须分两次运行，两者同时为 true 会被拒绝。
   `dist_tag` 可以是 `rc` 或 `latest`，但它只影响 Core；data-grid 始终使用
   `--tag beta`。workflow 的预检会用 `npm view "@xunserver/xui@<version>" version --json`
   校验 Core 版本已发布，否则以 “publish Core first, then run data-grid in a separate
   release” 失败。只有错误码 `E404` 才视为未发布；超时、5xx、认证或网络错误会以
   `Registry check failed` 中止，同样不会进入发布。
4. `dry_run` 先设为 `true`，确认版本以 `0.` 开头且 registry、tag 预检都通过。
5. 完成 environment 审批后以 `dry_run=false` 发布到 `beta`。
6. `tag` job 创建 `data-grid-v<version>` Release（tag 名不含 `@` 或 `/`）。
7. 绝不能从 Core 发布步骤发布 data-grid，也不能把 data-grid 纳入 1.0 版本号。

## 6. 回滚（rollback）与 dist-tag 纠正

npm 不允许覆盖已发布版本。回滚的原则是：**发新版本纠正 + 移动 dist-tag 止损 +
deprecate 告知**。非 dry-run 发布时，registry 预检如果发现目标版本已存在，会中止
发布并提示回到本节处理；dry-run 下已存在的版本或 tag 只产生 warning。

1. **优先 `npm deprecate` + patch release**：发现缺陷时，对受影响版本执行
   `npm deprecate @xunserver/xui@1.0.0 "reason"`，再发布一个修复版本。
2. **把 `latest` 移回上一个稳定版**：
   ```bash
   npm dist-tag add @xunserver/xui@<previous> latest
   ```
   对 `@xunserver/xui/theme.css`、`@xunserver/xui/tailwind` 分别执行。只移动标签，不修改已发布历史。
3. **修正或移除预发布标签**：
   ```bash
   npm dist-tag rm @xunserver/xui rc
   npm dist-tag add @xunserver/xui@<good-version> rc
   ```
   `beta` 同理。
4. **`npm unpublish` 仅限发布后 72 小时内，且必须经 owner 批准**。超过窗口或已有
   下游依赖时，不要 unpublish，改用 deprecate + 新版本。
5. **包已发布但 tag/Release 创建失败**：此时**不要重跑 Release workflow**，因为版本
   预检会发现 npm 上版本已存在并中止。先确认 registry 上的版本与 provenance 正常，
   再手工补 tag 与 Release：
   ```bash
   git tag v<version> <commit>
   git push origin v<version>
   gh release create v<version> --target <commit> --title "v<version>" --generate-notes
   # data-grid 用 data-grid-v<version>
   ```
   手工操作同样需要 owner 确认，并与 workflow 的 tag job 保持相同的命名规则。

### 6.1 Core 串行发布部分失败

Core 三个包在发布循环中逐个发布；中途失败时 registry 上可能只发了一部分。

- **判断发到哪一步**：对三个 Core 包逐个执行
  ```bash
  npm view "@xunserver/xui/theme.css@<version>" version --json
  npm view "@xunserver/xui@<version>" version --json
  npm view "@xunserver/xui/tailwind@<version>" version --json
  ```
  用 `error.code` 区分已发布（退出 0）、未发布（`E404`）和 registry 错误；也可以
  查看失败 run 的日志，确认循环停在第几个包。
- **已发出的版本**：不要重发，npm 会拒绝覆盖。版本内容正确就保留并继续；如果有
  缺陷，按本节前面的 deprecate + patch 处理，不要试图覆盖已发布版本。
- **剩余包如何重跑**：真实运行中 workflow 的版本预检会拒绝已发布版本，因此
  不要直接整轮重跑。对剩余包用 `pnpm pack` 生成 tarball，再执行
  ```bash
  npm publish <tgz> --provenance --access public --tag <tag>
  ```
  Trusted Publishing/OIDC 绑定在 workflow 上，手动发布需要相应的 npm 认证，或
  使用一个匹配 publisher 配置的一次性 workflow；无论哪种，如果 tag job 没有运行，
  发布后都要按本节手工补 tag/Release。
- **收尾**：确认三个包都已在 registry、dist-tag 正确、tag/Release 已补，再进入
  §7 smoke。

## 7. 发布后 smoke checklist

在一个全新的临时项目中安装精确版本并逐项验证：

1. **安装精确版本**：`npm install @xunserver/xui/theme.css@<v> @xunserver/xui@<v> @xunserver/xui/tailwind@<v>`
   （需要时再加 `@xunserver/xui/data-grid@<v>`）。
2. **导入根入口与子路径**：验证 `@xunserver/xui` 根导入和若干子路径（例如
   `@xunserver/xui/button`）可解析。
3. **CSS 可解析**：验证 `@xunserver/xui/theme/trading-dark.css`、`@xunserver/xui/styles.css`，
   以及 data-grid 的 `@xunserver/xui/data-grid/styles.css`。
4. **消费者类型检查**：在临时项目中对一段导入代码执行 `tsc --noEmit`。
5. **Next/RSC 启动**：用 Next.js Server Component 消费一次，确认可以构建和启动。
6. **验证 provenance**：
   ```bash
   npm view @xunserver/xui dist.attestations
   npm audit signatures
   ```
7. **检查 dist-tags**：
   ```bash
   npm view @xunserver/xui/theme.css dist-tags
   npm view @xunserver/xui dist-tags
   npm view @xunserver/xui/tailwind dist-tags
   npm view @xunserver/xui/data-grid dist-tags
   ```

## 8. Release workflow 行为

- **不执行版本化**：workflow 中没有任何 `changeset version`；版本必须由合并前的
  Version Packages PR 提交。
- **互斥输入**：`publish_core` 与 `publish_data_grid` 必须恰好一个为 true；Core 与
  data-grid 分两次运行，先发 Core，再单独发 data-grid。
- **发布前校验**：读取已提交的 `package.json` 版本，校验 Core 三包一致且符合
  `dist_tag`，data-grid 保持 0.x；随后用 `npm view "<pkg>@<version>" version --json`
  的错误码预检 registry。`E404` 表示未发布；其他错误中止；dry-run 下已存在的版本
  只产生 warning。data-grid 发布还会校验 `@xunserver/xui@<version>` 已发布（Core-first），
  并用 `git ls-remote` 检查 tag，只读取 stdout，stderr 单独捕获。
- **fail-closed 预检**：只有 `error.code` 为 `E404` 且 `git ls-remote` 成功但没有
  stdout 输出才继续；超时、5xx、认证或网络错误一律中止，不会进入发布。
- **发布方式**：先用 `pnpm pack` 为每个包生成 tarball（会改写 `workspace:*`），再用
  `npm publish <tarball> --provenance --access public --tag <tag>` 发布；四个包统一
  走这条路径，不使用 `pnpm publish`。
- **dry run**：`npm publish` 只加 `--dry-run`，不写 registry，不创建 tag/Release。
  发布后可用 dry-run 复验；已存在的版本或 tag 在 dry-run 下只产生 warning。
- **示例构建**：`pnpm test:browser` 之前先执行 `pnpm terminal:build`，生成
  trading-terminal 的 `dist`；Playwright 的 preview server 依赖该产物。
- **Build 顺序**：`pnpm test:artifact` 不自带 build；release workflow 先执行
  `pnpm build`，再执行 `pnpm test:artifact`。
- **契约冻结检查**：`pnpm build` 之后运行 `pnpm contracts:check`，任何 frozen
  contract 漂移都会使 release job 失败，阻止继续发布。
- **打包产物发布门禁**：`pnpm test:artifact` 之后运行 `pnpm verify:release`，在
  打包后的 tarball 上执行 tsc、Vite、SSR、Playwright 交互/a11y 以及 Core 视觉
  基线套件；该步骤是发布前的硬门禁，失败即中止发布。
- **tag/Release**：仅在 `dry_run=false` 且 release job 成功后运行 `tag` job；
  Core 创建 `v<version>`，data-grid 创建 `data-grid-v<version>`。
- **权限**：release job 只有 `contents: read` 与 `id-token: write`；`contents: write`
  仅存在于 `tag` job。
- **不使用 `changesets/action`**：它通过 `changeset publish` 发布全部包，与本
  workflow 的显式 Core 列表和 data-grid 分离相冲突。

## 9. 已知注意事项与风险

1. 版本化只在 Version Packages PR 中执行，workflow 不执行版本化。RC 与正式版
   都不能使用 `changeset version --ignore`（changesets 3.0.3 会拒绝该参数）；
   按 §4.1 的两步流程执行，并在需要保护 data-grid 时临时使用 `config.ignore`
   再恢复。data-grid 的后续 changeset 用它自己的 Version Packages PR 消费；
   不要从 Core 步骤发布 data-grid。
2. Phase 8（PR #25）已合并，`pnpm test:visual` 已通过；但视觉基线仍是发布硬前置。
   若基线缺失或被回退，该步骤会失败并阻断发布，这是预期的保护，不是 workflow 缺陷。
3. workflow 禁止使用 `changeset publish`、`pnpm -r publish`、通配符 filter
   （如 `--filter "./packages/**"`）或任何 `NPM_TOKEN`；发布目标必须是显式包名。
4. 发布只通过 npm Trusted Publishing（OIDC）完成，release job 仅申请
   `contents: read` 与 `id-token: write`，不申请 `contents: write`；只有 `tag` job
   使用内置 `GITHUB_TOKEN` 创建 Release。
5. `pnpm test:artifact` 已覆盖 tarball 安装、导入、CSS、子路径、tarball 上的 `tsc`
   与 SSR/RSC 渲染（直接复用 Phase 8 的实现），并包含 data-grid workspace 依赖改写
   检查；不要重复实现这些验证。运行前必须先 `pnpm build`。
6. 已提交版本与 `dist_tag` 不匹配（例如 `latest` 指向 `1.0.0-rc.0`）时发布会失败，
   必须先修正 Version Packages PR。
