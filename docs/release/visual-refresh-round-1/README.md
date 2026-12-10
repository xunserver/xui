# XUI 视觉改版第一轮

基线为 `1a34a0c54ff0d04150b6a8fd25157aabb52be0db`。此轮覆盖中英文首页、共用组件详情模板，以及 Button、Input、Field 的发布样式。首页的通知设置使用这三个组件，提交只更新示例中的状态。组件详情优先呈现实例，保留源码、API、用法、主题和无障碍说明。完整组件与页面盘点见 [#53 的分批清单](https://github.com/xunserver/xui/issues/53#issuecomment-7595109165)。

## 本地预览

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm docs:dev
```

在 `http://127.0.0.1:4190/` 打开中文首页。英文首页为 `/en/`，表单域详情为 `/components/field/` 和 `/en/components/field/`。输入不完整的邮箱并提交可试用错误提示，再输入 `dev@example.com` 提交可试用成功反馈。用页头切换深浅主题和密度。若需连同 Trading Terminal 一起预览，运行 `pnpm site:build` 和 `pnpm site:preview`，访问 `http://127.0.0.1:4192/xui/`。

## Orca 同场景对照

| 场景 | 改版前 | 改版后 |
| --- | --- | --- |
| 中文首页 · 深色 · 1440 × 900 | [前](before-home-desktop-dark.png) | [后](after-home-desktop-dark.png) |
| 中文首页 · 深色 · 390 × 844 | [前](before-home-mobile-dark.png) | [后](after-home-mobile-dark.png) |
| 表单域详情 · 浅色 · 1440 × 900 | [前](before-field-desktop-light.png) | [后](after-field-desktop-light.png) |
| 表单域详情 · 浅色 · 390 × 844 | [前](before-field-mobile-light.png) | [后](after-field-mobile-light.png) |
| 表单域校验示例 · 浅色 · 390 × 844 | [前](before-field-validation-mobile-light.png) | [后](after-field-validation-mobile-light.png) |

## 验证

- Orca 在 1440 px 和 390 px 下检查同场景前后效果，并在 320 px 的英文首页验证无横向溢出、语言切换可见、无效提交后焦点回到输入框、按 Enter 可成功提交。
- 官网 Playwright 套件覆盖中英文示例、键盘焦点、窄屏导航、双主题 axe 扫描和文字对比度。组件视觉回归覆盖默认、悬停、加载、无效和键盘焦点状态。

| 首页表单对比度 | 深色 | 浅色 |
| --- | ---: | ---: |
| 主按钮文字 / 默认填充 | 5.17:1 | 6.70:1 |
| 主按钮文字 / 悬停填充 | 6.15:1 | 5.30:1 |
| 输入占位文字 / 输入背景 | 7.28:1 | 5.77:1 |
| 输入边框 / 表单背景 | 3.19:1 | 3.54:1 |
| 焦点环 / 表单背景 | 7.03:1 | 5.17:1 |
| 错误文字 / 表单背景 | 6.46:1 | 6.47:1 |
| 成功文字 / 表单背景 | 10.25:1 | 5.02:1 |

## 评审复验

- [#55 Calendar 与 Toolbar 窄屏裁切](issue-55/README.md)
- [#56 源码区键盘顺序](issue-56/README.md)
