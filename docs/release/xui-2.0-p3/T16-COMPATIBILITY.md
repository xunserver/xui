# T16 — LocaleProvider / VisuallyHidden compatibility verification

**Issue:** [#80](https://github.com/xunserver/xui/issues/80) · **Task:** T16 (fixer) · **Criteria:** UT-01..03
**Baseline:** `3f4c97a037a51b6b6a0921f8c1b5922455d1ddd8`
**Test:** `tests/components/p3-locale-visually-hidden.test.tsx`
**Environment:** Node `v24.21.0`, jsdom `31.0.1`, Vitest `3.2.4`, Linux `6.8.0-151-generic`.

T16 is verification only. No visual rule, public prop, export, behavior, or mount strategy changed.

## Results

| Criterion | Result | Evidence |
| --- | --- | --- |
| UT-01 default `en`, `zh-CN` / `de-DE`, nested override, no extra DOM, no document `lang`/`dir` mutation, no added focus, Calendar/DatePicker behavior, long copy | Pass | The provider renders children directly (`childElementCount` stays 1, no `tabindex`); default is `en`; nested `zh-CN` → `de-DE` resolves the nearest value; mounted providers leave `documentElement.lang`/`dir` and `activeElement` unchanged; a long custom locale string is returned intact; Calendar renders a valid grid (7 column headers, ≥28 cells, one tabbable cell, non-empty accessible label) under `en`, `zh-CN`, `de-DE`, and a long locale. Existing `calendar.test.tsx` (13) and `date-picker.test.tsx` (137) remain green. |
| UT-02 accessible name, no layout, AT name, internal focus order | Pass | `VisuallyHidden` renders one `.x-visually-hidden` span with no `tabindex`; a hidden `<a href="#main">` keeps `tabIndex === 0` and receives focus; hidden text inside a button remains its text/accessible-name source; the shared CSS rule keeps `position: absolute`, `1px` box, `overflow: hidden`, `clip-path: inset(50%)`, `white-space: nowrap`, and `border-width: 0`. |
| UT-03 no color/border/size/container/function changes; differences listed rather than expanded | Pass | No new `.x-locale` or VisuallyHidden visual rule was added; `styles.css` has exactly one `.x-visually-hidden` definition; the public `./locale` and `./visually-hidden` subpaths and root exports are unchanged. No follow-up differences were found in the current tree. |

## Commands

```bash
pnpm exec vitest run \
  tests/components/p3-locale-visually-hidden.test.tsx \
  tests/components/locale.test.tsx \
  tests/components/calendar.test.tsx \
  tests/components/date-picker.test.tsx
```

Result: `7` new T16 tests and `152` existing locale/Calendar/DatePicker tests pass. `pnpm verify` also runs `pnpm test:tz`, which exercises Calendar and DatePicker under UTC, Asia/Shanghai, Europe/Berlin, and America/New_York.

## Notes

- The provider is a context provider only; it intentionally has no DOM, document-language, direction, focus, or routing side effects. Applications remain responsible for setting the document language.
- `VisuallyHidden` deliberately does not remove descendants from the tab order; it is a visual-hiding primitive, not a focus trap. The test locks that contract.
- No P3 component consumes LocaleProvider or VisuallyHidden in a new way. The compatibility check is wrapping and semantics only.
- Evidence is local to this worktree; nothing was pushed or published.
