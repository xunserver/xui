# 展开源码后的 Tab 顺序

在 390 × 844 的 Orca 视口打开英文 Field 基本示例。聚焦 Source code，按 Enter 展开，再按一次 Tab。[修复前](before-field-source-tab.png)焦点落在源码文件链接，[修复后](after-field-source-tab.png)焦点落在摘要同行的 Copy code。

源码摘要仍使用原生 disclosure。展开后的 DOM 和视觉顺序均为摘要、复制按钮、文件链接和代码滚动区，Shift+Tab 逆序返回。Playwright 在中英文的 390 和 1440 px 视口验证折叠与展开、焦点样式、Enter 与 Space 复制及剪贴板内容，并在窄屏用方向键滚动代码。

复验用例可用 `pnpm exec playwright test --project=docs tests/browser/docs.spec.ts -g 'source controls follow'` 运行。先执行 `pnpm docs:build`。
