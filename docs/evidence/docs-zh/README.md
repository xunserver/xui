# Docs visual evidence: bundled Chinese font

Captured from the docs Playwright project after `pnpm docs:build`:

```bash
XUI_PW_PORT_OFFSET=6000 pnpm exec playwright test --project=docs \
  tests/browser/docs-visual.spec.ts
```

The environment has no system CJK font. The screenshots prove the bundled
`XUI Noto Sans SC` subset renders Chinese body, navigation, and headings without
tofu.

- `zh-home-dark-1440x900.png` — `/`
- `zh-button-dark-1440x900.png` — `/components/button/`
- `en-button-dark-1440x900.png` — `/en/components/button/`

The matching assertions are in `tests/browser/docs-visual.spec.ts`:
`Chinese typography uses the docs CJK stack and token sizes` (font stack, bundled
face load, token size/line height, Chromium platform-font query) and
`Chinese and English pages produce different screenshots`. CI uploads the full
`visual-evidence` artifact from the `verify` job.
