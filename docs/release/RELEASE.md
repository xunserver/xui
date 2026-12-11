# XUI 发布运行手册（Release Runbook）

本文档描述 `@xunserver/xui` 的 npm 发布流程。`.github/workflows/release.yml`
只能手动触发，默认 dry run，不执行版本化：版本由合并前的 Version Packages PR
提交，workflow 只校验已提交版本并发布。非 dry run 发布成功后，独立的 `tag`
job 创建 git tag 与 GitHub Release。仓库中不保存任何 npm 凭据。

## 1. 发布范围

| 包 | 版本线 | dist-tag | 说明 |
| --- | --- | --- | --- |
| `@xunserver/xui` | 1.0 | `rc` / `latest` | 唯一对外包 |

同一个 tarball 包含 Core、主题、Tailwind 桥和 DataGrid：

- Core：`@xunserver/xui` 根入口与 48 个组件子路径，CSS 为
  `@xunserver/xui/styles.css`。
- 主题：`@xunserver/xui/theme.css`、`theme/tokens.css`、
  `theme/trading-dark.css`、`theme/trading-light.css`。
- Tailwind：`@xunserver/xui/tailwind`、`@xunserver/xui/tailwind.css`。
- DataGrid：`@xunserver/xui/data-grid` 与 `data-grid/styles.css`，是同一包内的
  beta 子路径，与 Core 共用版本号。

内部 workspace（`@xunserver/xui-docs`、`@xunserver/xui-fixture-*`、
`@xunserver/xui-example-*`）全部 private，不发布，也不进入 tarball 依赖。

## 2. 前置条件与发布顺序

1. Phase 8 视觉基线已合并，`pnpm test:visual` 通过。
2. Version Packages PR 已合并；`packages/xui/package.json` 中的版本就是待发布版本。
3. Owner 配置已完成（见第 3 节）。
4. `main` 干净且与远端一致；release workflow 只允许在 `refs/heads/main` 上运行。
5. 先 dry run，再真实发布；`tag` job 只在真实发布成功后运行。

发布 workflow 会依次执行 `pnpm verify`、`pnpm test:browser`、`pnpm test:visual`、
`pnpm build`、`pnpm contracts:check`、`pnpm test:artifact`、`pnpm verify:release`，
再校验版本、预检 registry 与 tag，最后打包并发布。`test:artifact` 覆盖 tarball
安装、根入口与子路径导入、CSS 解析、`tsc` 类型检查、SSR/RSC 渲染和
DataGrid 子路径；`verify:release` 在干净消费项目中再次验证 ESM、类型、CSS、
Tailwind 与 DataGrid。两者都需要先 `pnpm build`，workflow 已按顺序执行。

## 3. 首次发布的冷启动顺序与交接

当前包从未发布到公开 registry。首次发布不是 workflow 的 OIDC 发布，必须由
owner 手动完成；workflow 的第一笔真实 OIDC 发布只能是**之后新的已提交版本**。

### 3.1 可执行顺序

在待发布的同一提交上执行：

```bash
pnpm install --frozen-lockfile
pnpm verify
pnpm build
pnpm verify:release   # 在干净消费项目中验证 tarball、类型、CSS、Tailwind 与 DataGrid
PACK_DIR="$(mktemp -d)"
pnpm --filter @xunserver/xui pack --pack-destination "$PACK_DIR"
tar -tzf "$PACK_DIR"/*.tgz | grep -c '/package\.json$'   # 必须为 1
sha256sum "$PACK_DIR"/*.tgz
```

记录四个值：提交 SHA、包版本、tarball 文件名与 SHA-256。首次发布、tag 和
GitHub Release 都必须绑定这同一组值。

然后选择一种首发方式：

1. **本地 2FA 直发（最快）**：owner 在本地用启用 2FA 的 npm 账户发布同一
   tarball。因为 `packages/xui/package.json` 设置了
   `publishConfig.provenance: true`，本地普通环境无法生成 provenance，
   必须显式关闭：
   ```bash
   npm publish "$PACK_DIR"/*.tgz --access public --tag rc --no-provenance
   # 等价写法：--provenance=false
   ```
   预发布版本必须显式带 `--tag rc`；npm 11.15.0 在缺少 `--tag` 时会以
   `You must specify a tag using --tag when publishing a prerelease version.`
   退出。不要修改 `publishConfig.provenance`；workflow 的 OIDC 发布需要它。
2. **npm 官方 staged 首发**：适合需要审批的新包。staged 发布需要 npm CLI
   **11.15.0** 或更高、Node 22.14 或更高；新包会先创建一个公开的
   `0.0.0-stage` 占位包，stage 内容在审批前不可见。stage 本身不要求 2FA，
   审批必须由 maintainer 用 2FA 完成：
   ```bash
   # 先用真实 tarball 做 dry-run，只验证打包和参数，不会 stage
   npm stage publish "$PACK_DIR"/*.tgz --access public --tag rc --no-provenance --dry-run
   # 正式 stage：--tag rc 对预发布版本是必需的
   npm stage publish "$PACK_DIR"/*.tgz --access public --tag rc --no-provenance
   npm stage list @xunserver/xui
   npm stage approve <stage-id>
   ```
   `--no-provenance` 必须作为命令行选项传入；`NPM_CONFIG_PROVENANCE=false`
   可能被 tarball 内的 `publishConfig.provenance=true` 覆盖。不要把
   `--tag rc` 留到审批后补：npm 在 stage 阶段就会拒绝缺少 tag 的预发布版本。
   有 bypass 2FA 的 granular token 也不能绕过 staged 审批的 2FA。
3. **已有包的 Trusted Publisher**：仅适用于包已经存在于 npm 之后。在
   `@xunserver/xui` 的 package settings 中配置 GitHub Actions publisher：
   Organization/user `xunserver`、Repository `xui`、Workflow filename
   `release.yml`、Environment `npm-publish`。必须显式勾选允许**直接
   `npm publish`**；新建配置默认允许 `npm stage publish`，但直接发布是独立的
   可选权限，而 workflow 使用的是直接 `npm publish`。如果还要在回滚时移动
   dist-tag，同时允许 dist-tag 管理。新建的 trusted publisher 配置必须在
   **2 天**内完成第一次成功的 OIDC 发布，否则配置失效。

官方参考：

- <https://docs.npmjs.com/creating-and-publishing-scoped-public-packages/>
- <https://docs.npmjs.com/staged-publishing>
- <https://docs.npmjs.com/trusted-publishers/>

### 3.2 tag/Release 归属

- **首次手动/staged 发布**：workflow 没有参与发布，`tag` job 不会运行。由
  owner 在发布成功后手工创建：
  ```bash
  git tag v<version> <commit>
  git push origin v<version>
  gh release create v<version> --target <commit> --title "v<version>" --generate-notes
  ```
  首次发布的 tag/Release 归属是人工操作，必须记录操作者与提交 SHA。
- **后续 OIDC 发布**：workflow 的 `tag` job 负责创建 `v<version>`，人工不再补
  tag。若发布成功但 tag job 失败，按第 6 节手工恢复。

### 3.3 哪一版是第一次 OIDC 正式发布

当前已提交版本是 `1.0.0-rc.0`。如果 `1.0.0-rc.0` 通过本地/staged 首发了，
它**不能**再通过 workflow 发布：真实模式会被“already published”拦截，
dry-run 会跳过 `npm publish`。第一次 OIDC 正式发布必须是新的已提交版本：

- 继续 RC 线：新增 changeset，`pnpm changeset version` 得到
  `1.0.0-rc.1`，提交后运行 workflow。
- 或直接转正式版：`pnpm changeset pre exit` 后 `pnpm changeset version`
  得到 `1.0.0`，提交后运行 workflow。

不要为了“补一次 workflow 记录”而重发已经存在的版本。

### 3.4 dry-run 的边界

- dry-run 只验证构建、测试、打包、版本门禁、registry/tag 预检和发布参数；
  不写 registry，不创建 tag/Release，也不生成 provenance 签名。
- 如果目标版本已经存在，dry-run 只打包并校验 tarball，**跳过**
  `npm publish`；这是因为 npm 11.5.1 即使 `--dry-run` 也会拒绝覆盖已发布版本。
- dry-run 绿灯不能证明 OIDC、Trusted Publisher、environment 审批或 provenance
  已经生效；这些只能在真实发布时验证。

`tests/release/release-preflight.test.ts` 用 stub 的 `npm`/`git` 覆盖了
“已存在/未存在 × dry-run/real”、tag 已存在、registry 非 E404 错误、dry-run
跳过发布和 patch 版本门禁；测试不会触发真实发布。

### 3.5 用真实 RC tarball 独立验证首发参数

对当前 `1.0.0-rc.0` 的真实 tarball，用 npm 11.15.0 做过以下 dry-run 验证
（不 stage、不发布、不写 registry）：

```bash
# 1. 缺少 --tag：预发布版本被拒绝
npm stage publish <tarball> --access public --no-provenance --dry-run
# exit 1: You must specify a tag using --tag when publishing a prerelease version.

# 2. 显式 --tag rc + 命令行 --no-provenance：通过
npm stage publish <tarball> --access public --tag rc --no-provenance --dry-run
# exit 0: ... has been staged with tag rc (dry-run)

# 3. 直接发布路径同样需要 --tag rc
npm publish <tarball> --access public --tag rc --no-provenance --dry-run
# exit 0
```

这些 dry-run 只验证 tarball、参数和 npm 的预发布 tag 规则；不会生成
provenance 签名，也不会验证 2FA、OIDC、environment 审批或真实 registry 写入。

## 4. Owner 配置清单（账户与仓库设置，代码不能代替）

1. **npm scope 与发布权限**：owner 的 npm 账户必须是 `@xunserver` org 的
   owner/maintainer，或拥有 `@xunserver/xui` 的发布权限。公开 registry 对
   `1.0.0-rc.0` 返回 `E404` 只能说明该版本未发布，**不能证明 scope 所有权或
   创建权限**；owner 必须在 npm 账户设置中确认 `@xunserver` scope 的归属和
   发布权限。若 scope 尚未创建，只有 npm org owner 能创建。
2. **直接发布权限与 2FA**：本地直发需要 npm 账户启用 2FA，或使用带 bypass
   2FA 的 granular token；staged 审批必须 2FA，bypass token 无效。没有 2FA 的
   账户无法完成首发或 staged 审批。
3. **GitHub `npm-publish` environment**：当前仓库的 environments 只有
   `github-pages`，`npm-publish` 不存在。注意 API 证据的边界：未认证的公共
   列表可以返回 200 但只显示公开可见的 environment，`npm-publish` 单项对照
   GET 返回 404；最终以 owner 登录 GitHub Settings 看到的实况为准。GitHub 在
   第一次引用不存在的 environment 时会**自动创建一个没有保护规则的
   environment**，所以 owner 必须在第一次 dry-run 之前手工创建
   `npm-publish`，并核对：
   - required reviewers（owner 审批），关闭 bypass；
   - deployment branch policy 只允许 `main`；
   - 与 branch protection 一起确认发布只能从受保护的 `main` 触发。
4. **`main` 的 branch protection**：当前公开分支 API 显示
   `protected: false`。owner 需要在 Settings 中启用：要求 PR、要求 CI 的
   `verify` 通过、禁止 force push、禁止删除分支；可选地为 `v*` tag 增加保护。
5. **Trusted Publisher 的直接发布权限与两天窗口**：配置完成后必须在 2 天内
   完成首次 OIDC 发布；否则重新配置。必须显式允许**直接 `npm publish`**；
   `npm stage publish` 默认允许，但直接发布是独立的可选权限，workflow 用的是
   直接发布。回滚需要移动 dist-tag 时，同时允许 dist-tag 管理。第一次 OIDC
   发布使用 `npm-publish` environment 和 `id-token: write`，不使用长期 token。
6. **package.json 元数据**：`repository.url` 必须精确匹配
   `git+https://github.com/xunserver/xui.git`；仓库公开；首次发布显式
   `--access public`。
7. **版本要求**：Trusted Publishing 需要 npm **11.5.1** 或更高、Node 22.14
   或更高；staged 首发需要 npm 11.15.0 或更高。workflow 会显式安装并校验
   npm 11.5.1。
8. **不使用长期 npm token**：仓库与 environment 中不应存在长期发布凭据。
   `tag` job 使用 GitHub 内置 `secrets.GITHUB_TOKEN` 创建 Release，不需要
   额外 secret，也不会打印凭据。

当前状态的核对命令（读取 registry 不需要 npm 登录；GitHub 命令需要仓库
read/admin 权限）：

```bash
# 公开 registry：当前版本应为 E404；这不证明 scope 所有权
npm view @xunserver/xui@1.0.0-rc.0 version --json

# GitHub environments：当前只有 github-pages
gh api repos/xunserver/xui/environments --jq '.environments[].name'

# npm-publish 当前应为 404，需要 owner 先创建并配置保护
gh api repos/xunserver/xui/environments/npm-publish

# main 当前未受保护（404）
gh api repos/xunserver/xui/branches/main/protection
```

GitHub environment 参考：
<https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments>

## 5. Version Packages、RC 与正式版

单包只有一个 changeset 键：`@xunserver/xui`。不要手工编辑版本号。

当前提交已经处于 prerelease 模式：`1.0.0-rc.0`，且
`.changeset/pre.json` 为 `{ "mode": "pre", "tag": "rc" }`。按当前状态选择命令：

| 当前状态 | 命令 | 结果 |
| --- | --- | --- |
| 当前已提交 `1.0.0-rc.0`（pre mode） | `pnpm changeset pre enter rc` | 退出 1：`cannot be run when in pre mode`，这是预期 |
| 当前 pre mode，需要下一个 RC | `pnpm changeset version` | `1.0.0-rc.1`（前提是有待发布 changeset） |
| 退出预发布，转正式版 | `pnpm changeset pre exit` 然后 `pnpm changeset version` | `1.0.0`，`.changeset/pre.json` 被删除 |
| 非 pre 状态，开始 RC 线 | `pnpm changeset pre enter rc` 然后 `pnpm changeset version` | 进入 `-rc.<n>` 版本线 |

如果 `.changeset/` 中没有待发布 changeset，`changeset version` 不会产生新版本；
先用 `pnpm changeset` 添加并提交一个 changeset，再执行版本化。

RC 版本提交：

```bash
pnpm changeset version
pnpm install
git add .changeset packages/xui/package.json packages/xui/CHANGELOG.md pnpm-lock.yaml
git commit -m "chore: version packages for 1.0.0-rc.1"
git push
```

正式版提交：

```bash
pnpm changeset pre exit
pnpm changeset version
pnpm install
git add .changeset packages/xui/package.json packages/xui/CHANGELOG.md pnpm-lock.yaml
git commit -m "chore: version packages for 1.0.0"
git push
```

`.changeset/pre/core-1-0-rc.md` 会作为正式版 changelog 的来源；它已经改为描述
DataGrid 是单包内的 beta 子路径，不再声称独立版本线。`pnpm changeset pre exit`
后请检查 `.changeset/pre/` 中保留的 changeset 只包含应进入正式版 changelog 的
内容。提交必须包含 `pnpm-lock.yaml`，否则 `pnpm install --frozen-lockfile` 会失败。

`tests/release/changesets-flow.test.ts` 在临时副本中从当前 `1.0.0-rc.0` 状态
顺序执行上述命令：验证 `pre enter` 失败、`version` 得到 `1.0.0-rc.1`、
`pre exit` + `version` 得到 `1.0.0`，并检查正式版 changelog 的 DataGrid 描述。

## 6. 发布、dry run、补丁恢复与回滚

### 6.1 Dry run 与真实发布

在 GitHub Actions 手动运行 **Release** workflow：

- `dist_tag`：`rc` 或 `latest`
- `dry_run`：先 `true`，确认后改 `false`

workflow 会：

1. 校验已提交版本：`dist_tag=rc` 接受 `<major>.<minor>.<patch>-rc.<n>`；
   `latest` 接受任意稳定 `<major>.<minor>.<patch>`（包括 `1.0.1`）。
2. 用 `npm view "@xunserver/xui@<version>" version --json` 的错误码预检
   registry；只有 `E404` 表示未发布，其他错误中止。
3. 用 `git ls-remote --tags origin "refs/tags/v<version>"` 检查 tag。
4. 用 `pnpm pack` 生成唯一 tarball，确认其中恰好一个 `package.json`。
5. 真实模式调用
   `npm publish <tarball> --provenance --access public --tag <dist_tag>`；
   dry-run 只在版本未发布时调用 `npm publish --dry-run`，版本已存在则跳过。

已存在的版本：真实模式直接失败（不会重复推送）；dry-run 只打包校验并跳过
`npm publish`。`npm view` 返回已发布时，workflow 不会把 dry-run 变成一次
“假装发布”。

### 6.2 已发布稳定版本与 1.0.1 补丁恢复

npm 不允许覆盖已发布版本，npm 11.5.1 的 `--dry-run` 也会在写入前拒绝重版。
因此已发布版本不能靠重跑 workflow 修复。补丁恢复流程：

```bash
# 1. 添加 patch changeset（交互选择 @xunserver/xui: patch）
pnpm changeset

# 2. 版本化到下一个补丁版本，例如 1.0.0 -> 1.0.1
pnpm changeset version
pnpm install
git add .changeset packages/xui/package.json packages/xui/CHANGELOG.md pnpm-lock.yaml
git commit -m "chore: release 1.0.1"
git push
```

合并 Version Packages PR 后运行 Release workflow：`dist_tag=latest`、
`dry_run=true` 检查，再 `dry_run=false` 发布 `1.0.1`，`tag` job 创建
`v1.0.1`。workflow 的版本门禁接受新的补丁版本；`release-preflight.test.ts`
中的版本门禁用例证明 `1.0.1` 在 `latest` 下通过、在 `rc` 下被拒绝。

如果 `1.0.0` 已经发布但有缺陷：先用 `npm deprecate` 告知，再按上面的 1.0.1
流程发补丁；不要试图重发 1.0.0。

### 6.3 回滚（rollback）与 dist-tag 纠正

回滚原则：**发新版本纠正 + 移动 dist-tag 止损 + deprecate 告知**。

1. **`npm deprecate` + patch release**：
   `npm deprecate @xunserver/xui@<version> "reason"`，再发补丁版本。
2. **把 `latest` 移回上一个稳定版**：
   ```bash
   npm dist-tag add @xunserver/xui@<previous> latest
   ```
3. **修正或移除预发布标签**：
   ```bash
   npm dist-tag rm @xunserver/xui rc
   npm dist-tag add @xunserver/xui@<good-version> rc
   ```
4. **`npm unpublish` 仅限发布后 72 小时内，且必须经 owner 批准**。超过窗口
   或已有下游依赖时，改用 deprecate + 新版本。
5. **包已发布但 tag/Release 创建失败**：不要重跑 Release workflow（版本预检会
   因 npm 上版本已存在而中止）。确认 registry 与 provenance 正常后手工补：
   ```bash
   git tag v<version> <commit>
   git push origin v<version>
   gh release create v<version> --target <commit> --title "v<version>" --generate-notes
   ```
6. **真实发布中途失败**：用 `npm view @xunserver/xui@<version> version --json`
   判断是否已经写入 registry。若已写入，不要覆盖；按上面补 tag/Release 或用
   新补丁版本恢复。若未写入，修正后重新运行 workflow。

## 7. 发布后 smoke checklist

在全新临时项目中安装精确版本并逐项验证：

1. `npm install @xunserver/xui@<version>`。
2. 验证根入口与子路径：`@xunserver/xui`、`@xunserver/xui/button`、
   `@xunserver/xui/data-grid`。
3. 验证 CSS：`@xunserver/xui/styles.css`、`@xunserver/xui/theme.css`、
   `@xunserver/xui/tailwind`、`@xunserver/xui/data-grid/styles.css`。
4. 对一段导入代码执行 `tsc --noEmit`，确认类型与 `XDate` 等公开类型可用。
5. 用 Next.js Server Component 消费一次，确认 SSR/RSC 可构建。
6. 验证 provenance：
   ```bash
   npm view @xunserver/xui dist.attestations
   npm audit signatures
   ```
7. 检查 dist-tags：
   ```bash
   npm view @xunserver/xui dist-tags
   ```

## 8. Release workflow 行为

- **不执行版本化**：workflow 中没有 `changeset version`；版本由 Version
  Packages PR 提交。
- **单包发布**：只有一个 `@xunserver/xui` tarball，没有 publish selector，
  没有 data-grid 单独发布路径。
- **发布前校验**：读取已提交版本，按 `dist_tag` 校验；用 `npm view` 与
  `git ls-remote --tags` 做 fail-closed 预检。只有 `E404` 且 tag 查询成功且
  无输出才进入真实发布；超时、5xx、认证或网络错误一律中止。
- **发布方式**：`pnpm pack` 生成 tarball（确认恰好一个 `package.json`），再用
  `npm publish <tarball> --provenance --access public --tag <tag>` 发布；不使用
  `pnpm publish`，不使用 `changesets/action`，不使用通配符 filter。
- **trusted publishing CLI**：发布前显式安装并校验 npm 11.5.1。
- **dry run**：只给 `npm publish` 加 `--dry-run`；目标版本已存在时跳过
  `npm publish`，只验证打包与参数，不写 registry，不创建 tag/Release。
- **构建顺序**：`pnpm terminal:build` 在 browser tests 之前；`pnpm build` 在
  `test:artifact` 与 `contracts:check` 之前。
- **tag/Release**：仅在 `dry_run=false` 且 release job 成功后运行，创建
  `v<version>`。
- **权限**：release job 只有 `contents: read` 与 `id-token: write`；
  `contents: write` 仅存在于 `tag` job。

## 9. 已知注意事项

1. 视觉基线是发布硬前置；基线缺失或被回退会使 `test:visual` 失败并阻断发布。
2. 已提交版本与 `dist_tag` 不匹配时发布会失败；`latest` 接受稳定补丁版本，
   `rc` 只接受 `-rc.<n>`。
3. 首次手动/staged 发布不会带 provenance；配置 Trusted Publishing 后，后续
   OIDC 发布自动生成 provenance。不要把首次发布的临时 token 留在任何 secret 中。
4. DataGrid 与 Core 同版本发布；它的 beta 状态由文档和 `stability: beta`
   表达，不再有单独的 `0.x` 版本或独立 dist-tag。
5. npm 11.5.1 的 dry-run 仍会拒绝已发布版本；workflow 通过跳过
   `npm publish` 来保持“已存在版本只做打包/参数验证”的语义，真实模式仍然
   拦截重复发布。
