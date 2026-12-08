# Bundled CJK subset

The docs site ships a subset of **Noto Sans SC** so Chinese text renders in
Chromium without a system CJK font. The XUI theme tokens are not modified.

- Source: <https://github.com/notofonts/noto-cjk> (`Sans/SubsetOTF/SC`)
- License: SIL Open Font License 1.1 (`apps/docs/public/fonts/OFL.txt`)
- Output: `apps/docs/src/assets/fonts/NotoSansSC-{Regular,Bold}-subset.woff2`
- Coverage input: `scripts/fonts/subset-chars.txt` (all site content characters
  plus the GB2312 level-1 common set, 3755 ideographs)
- `tests/docs/font-coverage.test.ts` reads the woff2 cmap with `fontkit` and
  fails if any CJK character in the fragments, navigation chrome, home copy, or
  generated AI artifacts is missing.

Regenerate the character list and fonts with Python 3 + fonttools:

```bash
# 1. Collect all non-ASCII characters used by the site plus GB2312 level-1.
python3 scripts/fonts/collect-chars.py

# 2. Download NotoSansSC-Regular.otf / NotoSansSC-Bold.otf and Sans/LICENSE
#    from the Noto CJK repository, then subset:
uvx --from 'fonttools[woff]' pyftsubset NotoSansSC-Regular.otf \
  --text-file=scripts/fonts/subset-chars.txt \
  --output-file=apps/docs/src/assets/fonts/NotoSansSC-Regular-subset.woff2 \
  --flavor=woff2 --layout-features='' --no-hinting --desubroutinize
uvx --from 'fonttools[woff]' pyftsubset NotoSansSC-Bold.otf \
  --text-file=scripts/fonts/subset-chars.txt \
  --output-file=apps/docs/src/assets/fonts/NotoSansSC-Bold-subset.woff2 \
  --flavor=woff2 --layout-features='' --no-hinting --desubroutinize
```

`apps/docs/src/styles.css` loads the subset with `font-display: swap` and a CJK
`unicode-range`, then falls back to PingFang SC, Hiragino Sans GB, Microsoft
YaHei, and the existing `--xui-font-sans` token. English and code keep their
existing stacks.
