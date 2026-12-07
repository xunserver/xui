# ENG-001: Core 1.0 RC release policy

- **Status:** Accepted (Phase 11)
- **Date:** 2026-12-07
- **Phase:** 11 (Core 1.0 RC)
- **Spec:** `docs/architecture.md` §§54–55, 59, 61; Phase 11 scope; release audit; 运维 draft `docs/release/RELEASE.md` / PR #27.
- **Supersedes:** none

## Context

All four packages are at `0.0.0`. Changesets is configured for independent
SemVer, but there is no release workflow, no provenance configuration, no
contract snapshot, and no packed-artifact full gate. The release audit
(`docs/release/2026-12-06-ci-release-readiness-audit.md`) lists these as
blockers for any npm publish, including an RC.

Phase 11 must freeze Core contracts and produce a release candidate while
`@xui/data-grid` remains an independent 0.x beta. It must also leave 运维 a
repeatable, verifiable release handoff without putting npm credentials in the
repository.

## Decision

### Version path

- Core packages (`@xui/react`, `@xui/theme`, `@xui/tailwind`) move to
  `1.0.0-rc.0` through changesets pre mode:

  ```bash
  pnpm changeset pre enter rc
  # one major changeset per Core package (0.0.0 -> 1.0.0-rc.0)
  pnpm changeset version
  ```

- `@xui/data-grid` moves independently. Its existing changeset may be applied by
  `changeset version`, but the **Core release ignores it**: the Core publish
  step names `@xui/theme`, `@xui/react`, and `@xui/tailwind` explicitly and never
  publishes DataGrid. DataGrid is published separately, only when its own
  `publish_data_grid` input is enabled, under the `beta` dist-tag, with a guard
  that its version starts with `0.`.
- Never use `changeset publish`, `pnpm -r publish`, or a wildcard filter for the
  release. The 运维 draft (`docs/release/RELEASE.md`, PR #27) enforces the
  explicit list.
- No package version is edited by hand. `package.json` versions are owned by
  `changeset version`.
- The final `1.0.0` follows the RC soak: `pnpm changeset pre exit`,
  `pnpm changeset version`, and the same gate. The RC is the contract freeze;
  `1.0.0` may only contain fixes that keep the frozen snapshots unchanged.

### Contract freeze

Commit generated snapshots under `tests/contracts/`:

```text
frozen-exports.json     root exports + subpaths
frozen-props.json       public interfaces, keys, literal unions
frozen-css.json         .xui-* classes, data-* attributes, --xui-* variables
frozen-tokens.json      semantic token names and values per theme
frozen-behavior.json    documented defaults and keyboard behavior
frozen-data-grid.json   DataGrid 0.x public surface
frozen-visual.json      visual baseline identifiers per component
```

`pnpm contracts:check` regenerates them and fails on any diff. An intentional
diff requires a changeset and, for a public-contract change, an ADR. The
snapshots are the machine-readable half; `docs/release/1.0.0-rc-contract.md` is
the human-readable half.

### Experimental APIs

- Mark with `@experimental` in JSDoc and `status: experimental` in the docs
  frontmatter.
- Experimental APIs appear in the manifest with `stability: experimental`, are
  listed in `docs/release/experimental.md`, and are excluded from the SemVer
  freeze promise while remaining in the snapshot for visibility.
- The RC ships no new experimental Core API. DataGrid is beta by package
  version, not by an `experimental` tag.

### Release gate on packed artifacts

`pnpm verify:release` runs on tarballs, not workspace source:

1. build and pack all four packages into `artifacts/release/`;
2. install the tarballs into a clean consumer workspace;
3. run typecheck, Vite build, Next RSC build/SSR, no-tailwind and company-theme
   consumers, Playwright interaction/a11y, the Core visual baseline suite, and
   the packed-artifact test (`pnpm test:artifact`);
4. `npm publish --dry-run --tag rc --provenance` for each Core package by its
   explicit name; DataGrid is dry-run separately under `beta` when requested.

The release workflow itself (OIDC trusted publishing, the `npm-publish`
environment, explicit package names, the `rc`/`latest` guard, and the separate
`publish_data_grid` step) is owned by 运维 and drafted in PR #27 /
`docs/release/RELEASE.md`. Phase 11 delivers the verified tarballs, the
checklist, and the exact commands; it does not publish and does not add npm
credentials to the repository.

## Alternatives considered

### Publish `1.0.0` directly

Rejected. There is no release workflow yet, no provenance, and no packed full
gate. An RC gives one soak cycle without claiming final stability.

### Publish all four packages as 1.0

Rejected by §59 and ARCH-017. DataGrid is a separate 0.x subsystem; coupling its
version to Core would make Core 1.0 wait on DataGrid polish.

### Hand-edit versions

Rejected. Changesets is the single writer; hand edits break changelogs and
internal dependency ranges.

### Keep only human-readable release notes

Rejected. The freeze needs machine-checkable snapshots; prose cannot fail CI.

## Consequences

- `1.0.0-rc.0` is a prerelease on the `rc` dist-tag; `latest` is not touched.
- DataGrid can release `0.1.x` on its own cadence.
- Any public API drift after the freeze is visible as a snapshot diff and needs
  an explicit decision.
- The release audit's provenance prerequisites (repository fields, OIDC, LICENSE
  in tarballs) become Phase 11 gate items; 运维 owns the workflow.
- The freeze does not add components or reopen token architecture.

## Enforcement

- `tests/contracts/*.test.ts` fail on snapshot drift.
- `tests/architecture/phase-11-contract.test.ts` asserts the four Core package
  versions are `1.0.0-rc.*`, DataGrid is `0.x`, no `@xui/workspace` exists, and
  no §23 component was added.
- `scripts/release/verify-packed.mjs` is the only release gate entry point; CI
  and 运维 run the same command.
- `docs/release/1.0.0-rc.0-checklist.md` records the evidence and the handoff.
