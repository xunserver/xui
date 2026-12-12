# Visual baseline review: `fdd9dc0..8cceb18`

- Resolved: `fdd9dc098639ebf835cb15b8c6e26b639f484918` → `8cceb182b5fedd5005b337a0df4b02601325efb6`
- Files: **6**
- Reason: This-round fixes: company divider restoration, sticky selection marker, Select wrapping
- Command: `node docs/release/xui-2.0-p0-fixes/review-baselines.mjs --from fdd9dc0 --to 8cceb18 --out docs/release/xui-2.0-p0-fixes/baseline-review-fdd9dc0-8cceb18 --reason "This-round fixes: company divider restoration, sticky selection marker, Select wrapping"`

## Groups

| Project | Files | Changed pixels | Size changes | Wholesale | Anomalies |
| --- | --- | --- | --- | --- | --- |
| company-theme | 2 | 176 | 0 | 0 | 0 |
| visual-theme | 4 | 11680 | 0 | 0 | 0 |

## Files

| File | Project | Changed px | Ratio | Size before → after | BBox x,y,w,h | Top diff colors (after) | Scope | Anomaly | Reason |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `tests/visual/__screenshots__/company-theme/calendar--company--compact--default.png` | company-theme | 170 | 0.06% | 1280×232 → 1280×232 | 1,199,261,30 | rgba(255,255,255,255)<br>rgba(147,182,179,255)<br>rgba(148,183,180,255)<br>rgba(222,233,232,255)<br>rgba(234,241,240,255)<br>rgba(244,248,248,255) | localized | no | This-round fixes: company divider restoration, sticky selection marker, Select wrapping |
| `tests/visual/__screenshots__/company-theme/collapsible--company--compact--closed.png` | company-theme | 6 | 0.02% | 1280×25 → 1280×25 | 1,0,8,1 | rgba(240,253,250,255) | localized | no | This-round fixes: company divider restoration, sticky selection marker, Select wrapping |
| `tests/visual/__screenshots__/visual-theme/dropdown-menu--company--comfortable--open.png` | visual-theme | 160 | 0.41% | 170×232 → 170×232 | 5,94,160,1 | rgba(15,118,110,255) | localized | no | This-round fixes: company divider restoration, sticky selection marker, Select wrapping |
| `tests/visual/__screenshots__/visual-theme/table--company--comfortable--default.png` | visual-theme | 3840 | 2.33% | 1280×129 → 1280×129 | 0,32,1280,51 | rgba(15,118,110,255) | localized | no | This-round fixes: company divider restoration, sticky selection marker, Select wrapping |
| `tests/visual/__screenshots__/visual-theme/table--company--compact--default.png` | visual-theme | 3840 | 2.48% | 1280×121 → 1280×121 | 0,24,1280,51 | rgba(15,118,110,255) | localized | no | This-round fixes: company divider restoration, sticky selection marker, Select wrapping |
| `tests/visual/__screenshots__/visual-theme/table--company--default--default.png` | visual-theme | 3840 | 2.40% | 1280×125 → 1280×125 | 0,28,1280,51 | rgba(15,118,110,255) | localized | no | This-round fixes: company divider restoration, sticky selection marker, Select wrapping |
