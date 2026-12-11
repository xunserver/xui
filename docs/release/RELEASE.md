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
- DataGrid：`@xunserver/xui/data-grid` 与 `data-grid/styles.css`，仍是 beta
  子路径，没有独立版本线。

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

## 3. Owner 配置清单（账户与仓库设置，代码不能代替）

1. **确认 npm scope 与发布权限**：owner 的 npm 账户必须是 `@xunserver` org 的
   owner/maintainer，或拥有 `@xunserver/xui` 的发布权限。首次发布前确认包名
   `@xunserver/xui` 在 npm 上未被占用（404）。
2. **首次发布路径**：npm 当前的 Trusted Publishing 文档从**已存在包的
   package settings** 页面开始配置，并规定新建的 trusted publisher 配置必须在
   **2 天**内完成首次成功发布；文档没有记录“用 OIDC 直接创建全新包”的路径。
   因此首次发布必须由 owner **手动**完成（2FA + `--access public`），或使用
   一次性、最小权限的 granular token 在本地/临时环境完成；不要把长期 token
   写入仓库。首次发布后立即删除该临时 token。
3. **配置 Trusted Publishing**：在 npm 的 `@xunserver/xui` 包设置页添加
   Trusted Publisher：Provider 选 GitHub Actions，Organization/user 填
   `xunserver`，Repository 填 `xui`，Workflow filename 填 `release.yml`，
   Environment 填 `npm-publish`。之后所有发布走 OIDC，不再需要 token。
4. **npm 与 Node 版本**：Trusted Publishing 要求 npm **11.5.1** 或更高、Node
   22.14 或更高；workflow 会显式安装 `npm@11.5.1` 并校验 `npm --version`。
5. **package.json 元数据**：`repository.url` 必须与 GitHub 仓库精确匹配
   （`git+https://github.com/xunserver/xui.git`），包必须公开；首次发布显式带
   `--access public`。仓库需公开才能生成 provenance。
6. **GitHub Environment `npm-publish`**：创建该 environment，设置 required
   reviewers（owner 审批），关闭 bypass，限制为受保护分支。
7. **`main` 的 branch protection**：要求 PR、要求 CI 的 `verify` 通过、禁止
   force push、禁止删除分支；可选地为 `v*` tag 增加保护。
8. **不使用长期 npm token**：仓库与 environment 中不应存在长期发布凭据。
   provenance 由 OIDC 自动生成，workflow 仍显式传 `--provenance`。

`tag` job 使用 GitHub 内置的 `secrets.GITHUB_TOKEN` 创建 Release，不需要额外
secret，也不会打印凭据。

## 4. Version Packages PR

单包只有一个 changeset 键：`@xunserver/xui`。不要手工编辑版本号。

### 4.1 RC

```bash
pnpm changeset pre enter rc
pnpm changeset version
pnpm install
git add .changeset packages/xui/package.json packages/xui/CHANGELOG.md pnpm-lock.yaml
git commit -m "chore: version packages for 1.0.0-rc"
git push
```

`changeset version` 会把 `.changeset/pre.json` 和 `.changeset/pre/` 下的文件
写入提交；这是 changesets 3.0.3 的正常输出，不要手工补字段。提交时必须包含
`pnpm-lock.yaml`，否则 `pnpm install --frozen-lockfile` 会失败。

### 4.2 转为正式版

```bash
pnpm changeset pre exit
pnpm changeset version
pnpm install
git add .changeset packages/xui/package.json packages/xui/CHANGELOG.md pnpm-lock.yaml
git commit -m "chore: version packages for 1.0.0"
git push
```

DataGrid 与 Core 共用同一个版本号，不需要临时 ignore，也不再有独立的
Version Packages PR。

## 5. Dry run 与真实发布

在 GitHub Actions 手动运行 **Release** workflow：

- `dist_tag`：`rc` 或 `latest`
- `dry_run`：先 `true`，确认后改 `false`

workflow 会：

1. 校验已提交版本：`dist_tag=rc` 要求 `1.0.0-rc.<n>`，`latest` 要求 `1.0.0`。
2. 用 `npm view "@xunserver/xui@<version>" version --json` 的错误码预检
   registry；只有 `E404` 表示未发布，其他错误中止。
3. 用 `git ls-remote --tags origin "refs/tags/v<version>"` 检查 tag。
4. 用 `pnpm pack` 生成唯一 tarball，确认其中恰好一个 `package.json`，再执行
   `npm publish "$TGZ" --provenance --access public --tag <dist_tag>`。

`dry_run=true` 只加 `--dry-run`，不写 registry，不创建 tag/Release。已存在的
版本或 tag 在 dry run 下只产生 warning。

发布 RC：

1. `dist_tag=rc`、`dry_run=true`，检查日志和 tarball（`dist/styles.css`、
   `dist/theme.css`、`dist/tailwind.css`、`dist/data-grid/styles.css`、
   `README.md`、`LICENSE` 都在）。
2. 完成 `npm-publish` environment 审批后，用 `dry_run=false` 运行，发布到
   `rc` dist-tag。
3. 发布后执行第 7 节 smoke。

发布正式版：合并正式版 Version Packages PR 后，用 `dist_tag=latest` 重复
dry run 与真实发布，最终发布 `1.0.0` 到 `latest`。

## 6. 回滚（rollback）与 dist-tag 纠正

npm 不允许覆盖已发布版本。回滚原则：**发新版本纠正 + 移动 dist-tag 止损 +
deprecate 告知**。非 dry run 时 registry 预检发现目标版本已存在会中止；dry run
下只产生 warning。

1. **`npm deprecate` + patch release**：对受影响版本执行
   `npm deprecate @xunserver/xui@<version> "reason"`，再发布修复版本。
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
   判断是否已经写入 registry。若已写入，不要覆盖；按上面补 tag/Release。若未写入，
   修正后重新运行 workflow。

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
  无输出才继续；超时、5xx、认证或网络错误一律中止。
- **发布方式**：`pnpm pack` 生成 tarball（确认恰好一个 `package.json`），再用
  `npm publish <tarball> --provenance --access public --tag <tag>` 发布；不使用
  `pnpm publish`，不使用 `changesets/action`，不使用通配符 filter。
- **trusted publishing CLI**：发布前显式安装并校验 npm 11.5.1。
- **dry run**：只给 `npm publish` 加 `--dry-run`，不写 registry，不创建
  tag/Release。
- **构建顺序**：`pnpm terminal:build` 在 browser tests 之前；`pnpm build` 在
  `test:artifact` 与 `contracts:check` 之前。
- **tag/Release**：仅在 `dry_run=false` 且 release job 成功后运行，创建
  `v<version>`。
- **权限**：release job 只有 `contents: read` 与 `id-token: write`；
  `contents: write` 仅存在于 `tag` job。

## 9. 已知注意事项

1. 视觉基线是发布硬前置；基线缺失或被回退会使 `test:visual` 失败并阻断发布。
2. 已提交版本与 `dist_tag` 不匹配时发布会失败，必须先修正 Version Packages PR。
3. 首次手动发布不会带 provenance；配置 Trusted Publishing 后，后续发布由
   OIDC 自动生成 provenance。不要把首次发布的临时 token 留在任何 secret 中。
4. DataGrid 与 Core 同版本发布；它的 beta 状态由文档和 `stability: beta`
   表达，不再有独立的 `0.x` 版本或独立 dist-tag。
