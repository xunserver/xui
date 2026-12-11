# DS-003 — Form and action visual refresh

- **Status:** Proposed for the second visual refresh
- **Issue:** [#57](https://github.com/xunserver/xui/issues/57), parent [#53](https://github.com/xunserver/xui/issues/53)

The second refresh extends the first round's control language to Button Group, Icon Button, Toggle, Toggle Group, Calendar, Checkbox, Combobox, Date Picker, Input Group, Native Select, Number Field, Radio Group, Select, Switch, and Textarea. It also rewrites the bilingual component index, Installation, and Theming guides.

## Decisions

- **One control surface.** Text entries, pickers, and triggers use `--xui-surface`; read-only fields and grouped addons use `--xui-surface-sunken` or `--xui-muted`. Hover uses `--xui-border-strong`; focus uses the existing offset ring.
- **Explicit disabled states.** Disabled controls keep a muted surface, muted text, and a visible border instead of relying on a single opacity reduction. Disabled text remains readable, and checked/on states keep a distinguishable fill.
- **Pressed states carry three signals.** Toggles and toggle-group items combine a primary-tinted fill, a primary border, and an inset ring. Grouped controls raise the hovered, focused, or active segment above its neighbours so shared borders stay crisp.
- **Pickers are one shell.** Date Picker joins the segmented field, calendar trigger, and clear action inside one border and one `focus-within` ring. Calendar days use a compact 28 px grid with solid selection, an outlined today, muted outside days, and a distinct disabled treatment.
- **Selection controls are larger but still dense.** Checkbox and radio affordances move to 18 px with a 1.5 px border; switch geometry moves to 36 × 20. Labels remain outside the control so existing DOM and ARIA contracts do not change.
- **Docs examples follow the page language.** The documentation wraps examples in `LocaleProvider` (`zh-CN` / `en-US`) and maps `--xui-font-sans` to the bundled Noto Sans SC stack. Components keep their published typography contract; only the docs scope changes.
- **No public API changes.** Props, CSS hooks, semantic tokens, density heights, and interactions are preserved. The changes are styling plus documentation structure.

## Consequences

- Visual regression baselines for Calendar and Date Picker change intentionally; `tests/contracts/frozen-visual.json` is regenerated.
- The Chinese Date Picker displays year-month-day order while the English page keeps month-day-year. Documentation tests locate segments by `data-segment-type` so both locales keep their interaction contract.
- `tests/browser/docs-forms.spec.ts` adds state, focus, preview, CJK, and narrow-viewport coverage for this round.

The [preview and evidence](../release/visual-refresh-round-2/README.md) include the component coverage list, same-scene before/after screenshots, measured contrast, and regression commands.
