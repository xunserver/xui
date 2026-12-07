# XUI v1 Execution Program

> **Kind:** Execution program (coordination plan).
> **Date:** 2026-12-06
> **Owner directive:** ship a complete, feature-rich, AI-friendly desktop React UI library that can stand next to mature UI frameworks. Autonomous delivery; no owner intervention needed until completion.
> **Spec:** [`docs/architecture.md`](../../architecture.md) (Architecture Freeze) and [`2026-09-16-xui-v1-phase-index.md`](./2026-09-16-xui-v1-phase-index.md) (phase division).
> **This file does not replace any phase plan.** Each phase still writes its own TDD implementation plan before code.

## 1. North star

XUI v1 is complete when all of the following are true:

1. Every component in `docs/architecture.md` §22 exists, is documented, tested (unit + browser + a11y), and works in all four consumer fixtures (`vite-react`, `no-tailwind`, `company-theme`, `next-rsc`) from packed artifacts.
2. The theme contract is real: semantic tokens, `trading-dark` / `trading-light`, three densities, `company-theme` replacement, namespaced `@xui/tailwind` bridge, and CSS-layer overrides.
3. `@xui/data-grid` ships a 0.x beta matching §28, independently releasable.
4. `examples/trading-terminal` composes a dense desktop shell from public APIs only.
5. Core packages reach `1.0.0` RC with frozen public unions, classes, tokens and data attributes.
6. An AI-facing layer exists: per-component machine-readable docs, a generated component manifest, and agent guidance (`llms.txt`, examples) so an assistant can build screens from XUI without guessing.

Then, and only then, the catalog expands past the freeze (DatePicker, Tree, MultiSelect, …) through ADRs — expansion never reopens frozen contracts.

## 2. Tracks

```text
Track A (critical path)
  Phase 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 11

Track B (independent package, starts after Phase 2)
  Phase 9  DataGrid Beta ................ parallel with 3–8

Track C (reference application, after Phase 6 and 8)
  Phase 10 Trading Terminal Reference

Track D (AI-facing layer, parallel with Phase 10; expansion after 1.0)
  Phase 12 AI-Friendly Layer and Docs Site ... after Phase 8 + COMP-001, parallel with 10
  Phase 13 Catalog Expansion (ADR-driven, after 1.0)
```

Parallelism inside a phase is the phase worker's job (Superpowers `subagent-driven-development`): split the phase plan into independent component slices, run subagents on disjoint files, integrate in the phase worktree.

Across phases: only Track B may run beside Track A. Two Track A phases never run at once because each consumes the previous phase's public contracts.

## 3. Rules for every phase

1. **Plan before code.** The phase worker writes a TDD implementation plan at
   `docs/superpowers/plans/YYYY-MM-DD-phase-N-<slug>-implementation.md`, following the repository's Superpowers workflow. Phase 0 is the reference for plan quality.
2. **TDD.** Contracts and tests first; no component code merged without tests.
3. **Scope discipline.** Implement the phase scope exactly. Deferred items (§23, §18.4, §28 deferred) never appear. New ideas go to an ADR or a later phase, not into the current PR.
4. **Gate before PR.**
   - `pnpm verify` green.
   - `pnpm test:browser` green.
   - All affected consumer fixtures boot.
   - `git status` clean of generated artifacts.
   - Changeset added for every public API or contract change.
5. **Evidence in the PR.** Paste the phase scope's Definition-of-Done checklist with the command output or test names that prove each line, plus decisions taken (palette, engine choice) and ADR links.
6. **One phase, one branch, one PR.** Branch `xui/phase-N-<slug>`, base `main`. Do not touch files owned by another phase.
7. **PR ownership.** The worker owns its PR until it is ready to merge: it watches checks, fixes failures, resolves conflicts, answers review, and reports. It does not merge.
8. **Merge policy.** The coordinator (宙斯) reads the report, verifies checks and scope, and merges. Phase N+1 starts only after Phase N is on `main`.
9. **Architecture wins.** The freeze and ARCH-001–020 override local convenience. Contract tests lock the invariants (no engine leakage, no trading semantics in Core, no Tailwind runtime dependency).

## 4. Phase deliverables and acceptance gates

| Phase | Deliverable | Must be true before merge |
| --- | --- | --- |
| 1 | Design foundation | Nested `data-xui-theme` / `data-xui-density` change visuals by CSS only; `no-tailwind` works; `company-theme` replaces trading CSS; `@xui/tailwind` maps `bg-xui-*`; packed theme CSS is what fixtures consume; palette recorded (DS-* ADR if normative) |
| 2 | Internal infrastructure | `render` merge preserves className/ref/handlers/ARIA; controlled helpers follow §13 vocabulary; portal/position/focus/dismiss/presence/layer/scroll-lock internals tested with test-only overlays; no engine types in public `.d.ts`; `VisuallyHidden` public |
| 3 | First validation components | Button, Input, Field, Popover, Dialog work in all four fixtures with keyboard/ARIA tests, without Tailwind, with company theme, through Next server entry; packed artifact installs |
| 4 | Form and choice controls | §16–18 compositionally complete (Textarea, InputGroup, NumberField, NativeSelect, Select, Combobox, Checkbox, Radio/RadioGroup, Switch, Toggle/ToggleGroup, IconButton, ButtonGroup); no form framework, no MultiSelect |
| 5 | Overlay and navigation | Tooltip, DropdownMenu, ContextMenu, AlertDialog, Drawer, Tabs, Accordion, Collapsible; §19 boundaries hold; Tabs are not a router |
| 6 | Desktop foundation | Toolbar, Panel, Resizable, Table compose a dense shell with Tailwind; no Workspace/docking APIs; resize performance evidence |
| 7 | Supporting components | Alert, Toast, Progress, Spinner, Skeleton, EmptyState, Badge, Avatar, Card, Kbd, Separator, DescriptionList, Breadcrumb, Pagination; §22 catalog complete except DataGrid |
| 8 | Core hardening | §61 evidence: themes, tokens, Tailwind override, no-Tailwind, no engine leakage, overlay a11y, RSC/SSR, visual regression baseline, packed artifacts |
| 9 | DataGrid beta | `@xui/data-grid` 0.x matches §28 included list; Core releases without it; no leak into `@xui/react` |
| 10 | Trading terminal reference | `examples/trading-terminal` uses only public XUI APIs + app-owned store; no Core fork; no domain components added to Core |
| 11 | Core 1.0 RC | packages at `1.0.0-rc`; public unions/classes/tokens/data-attrs frozen; docs cover the frozen API; changelog; artifact verification |
| 12 | AI-friendly layer | After Phase 8 + COMP-001, parallel with Phase 10: per-component docs with props/examples/a11y/theming; generated `components.json` manifest; `llms.txt`; static prerendered docs site with AI artifacts at the artifact root |
| 13 | Catalog expansion | Post-1.0 components from §23 deferred list, one ADR each; release remains SemVer-compliant |

Implementation plans:

- Phase 10: [2026-12-07-phase-10-trading-terminal-implementation.md](./2026-12-07-phase-10-trading-terminal-implementation.md)
- Phase 11: [2026-12-07-phase-11-core-rc-implementation.md](./2026-12-07-phase-11-core-rc-implementation.md)
- Phase 12: [2026-12-07-phase-12-ai-friendly-docs-implementation.md](./2026-12-07-phase-12-ai-friendly-docs-implementation.md) — decision: [DOCS-001](../../adr/DOCS-001-docs-site-and-manifest.md)

## 5. AI-friendliness requirements

Applies to every component from Phase 3 on; Phase 12 formalizes and publishes it.

- **Stable machine contracts.** Documented `.xui-*` classes, `data-*` state attributes, CSS variables, and prop unions. If it is not documented, it is not public (ARCH-015).
- **One vocabulary.** `open`, `value`, `checked`, `pressed`, `invalid`, `disabled`, `readOnly`, `loading` mean the same thing everywhere.
- **Native first.** Inputs stay native `<input>`; semantics and native React APIs are preserved (ARCH-008).
- **Explicit over magic.** No prop aliases, no `as`/`asChild` duplication, no hidden context values.
- **Documentation as data.** Every component ships a docs fragment (frontmatter + props table + examples + a11y notes + theming hooks) that Phase 12 compiles into the site and the manifest.
- **Verifiable examples.** Every documented example is a real, tested file, not prose.

## 6. Risks and mitigations

| Risk | Mitigation |
| --- | --- |
| Phase scope too large for one worker context | Phase worker decomposes into component slices and runs subagents; coordinator splits a phase into two workers if a worker reports context exhaustion |
| Behavior engine adds dependency churn | Phase 2 records engine choice in an ADR and wraps it behind an adapter; contract tests forbid leakage |
| Browser/a11y tests flaky in CI | Retry policy stays local to the phase; no `--no-verify`; failures fixed, not skipped |
| Parallel branches conflict | Only Phase 9 runs parallel with Track A; it owns a separate package and its own files |
| Scope creep from "match mature frameworks" | Freeze governs v1; expansion happens only in Phase 13 with ADRs |
| Owner needs visibility | Orca items per phase carry status, PR link and evidence; the master item carries the program |

## 7. Tracking

- Master item: **XUI v1 完整组件库交付**.
- One item per phase; its worker links itself at start (`worker-start --item`), reports evidence as a comment, and the coordinator closes it when the PR merges.
- Program-level changes (reordering, splitting a phase, adding a phase) are recorded on the master item before they are executed.
