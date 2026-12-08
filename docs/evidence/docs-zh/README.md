# Docs visual evidence: bundled Chinese font

Captured from the docs Playwright project after `pnpm docs:build`:

```bash
XUI_PW_PORT_OFFSET=6000 pnpm exec playwright test --project=docs \
  tests/browser/docs-visual.spec.ts
```

The environment has no system CJK font. The screenshots prove the bundled
`XUI Noto Sans SC` subset renders Chinese body, navigation, headings, and code
without tofu.

- `zh-home-dark-1440x900.png` — `/`
- `zh-button-dark-1440x900.png` — `/components/button/`
- `en-button-dark-1440x900.png` — `/en/components/button/`
- `zh-home-code-1440x900.png` — home quick start code, including the Chinese
  comment and button copy
- `zh-guide-code-1440x900.png` — installation guide code block, including the
  Chinese comment
- `zh-button-code-1440x900.png` — button example source expanded; the source
  stays language-neutral and the mono stack still declares the bundled fallback

The matching assertions are in `tests/browser/docs-visual.spec.ts`:
`Chinese typography uses the docs CJK stack and token sizes` (font stack, bundled
face load, token size/line height, Chromium platform-font query),
`code blocks fall back to the bundled font for Chinese` (platform-font query on
`pre code` for home and the installation guide, plus the mono stack on a
language-neutral component example), and
`Chinese and English pages produce different screenshots`. CI uploads the full
`visual-evidence` artifact from the `verify` job.
