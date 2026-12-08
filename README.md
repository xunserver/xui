# xui

**Docs & live demo:** <https://xunserver.cn/xui/>

Desktop-first React UI foundation. Architecture is frozen in [`docs/architecture.md`](docs/architecture.md).

## Agent tooling

This repository is set up so Cursor and Codex both use the same Superpowers checkout and the same Codebase Memory MCP server.

After clone:

```bash
git submodule update --init --recursive
```

Then restart the coding agent.

| Tool | Cursor | Codex |
| --- | --- | --- |
| [Codebase Memory MCP](https://github.com/DeusData/codebase-memory-mcp) | `.cursor/mcp.json` | `.codex/config.toml` |
| [Superpowers](https://github.com/obra/superpowers) v6.3.0 | project skills + `sessionStart` hook | repo marketplace plugin `superpowers@xui` |

The Superpowers sources live in `vendor/superpowers`. Cursor also discovers them through `.agents/skills/superpowers`. Codex enables the vendored plugin from `.agents/plugins/marketplace.json`.

If you already installed Superpowers from the Cursor or Codex marketplace, you can keep the marketplace copy disabled in this repo to avoid duplicate skills.

## Development

```bash
corepack enable
corepack prepare pnpm@11.25.0 --activate
pnpm install
pnpm verify
pnpm test:browser
```

`pnpm verify` builds unbundled ESM, typechecks, runs contract tests, and dry-run packs public packages.

Phase 1 ships the CSS design foundation: `@xui/theme` semantic tokens,
trading-dark / trading-light scoping, three densities, and the optional
`@xui/tailwind` bridge. Phase 2 adds the unpublished internal infrastructure
inside `@xui/react` (composition, merge helpers, controlled state, allowed
context topics, and overlay adapters over one replaceable behavior engine) and
publishes only `VisuallyHidden`. Button, Input, Field, Popover, and Dialog start
in Phase 3.

Consumer fixtures live in `fixtures/`:

- `vite-react` — Vite + React 19 + Tailwind CSS v4 + official trading-dark
- `no-tailwind` — same stack without Tailwind
- `company-theme` — replaces official theme CSS
- `next-rsc` — Next.js 15 App Router server page

## Documentation site

Phase 12 adds a private, static documentation site at [`apps/docs`](apps/docs). It is never published to npm. Every public component has a Markdown fragment under `docs/components/`, a real compiled example under `docs/components/examples/`, and a generated entry in `apps/docs/public/components.json`; `llms.txt` carries the agent guide and minimal example per component.

Fragments and examples are the source of truth. The manifest, props tables, type shapes, and static site are generated. See [`apps/docs/README.md`](apps/docs/README.md) for the build, check, preview, and evidence commands.

## Local Playwright isolation

Playwright fixture servers use slot-based port offsets so parallel sessions on
one machine do not share builds or fight over ports. `XUI_PW_PORT_OFFSET` must
be a multiple of 3000 from 0 to 60000 (0, 3000, 6000, …); any two different
slots have disjoint port sets. CI uses `0`. Servers are not reused by default:
if a port is already occupied, the run fails instead of attaching to another
checkout's build. Reuse is opt-in only with `XUI_REUSE_SERVERS=1`.

Run parallel sessions from independent checkouts. Two `pnpm test:browser` runs in
the same checkout still contend in the fixture build phase (Next reports
"Another next build process is already running"); build once, then run
Playwright, or use separate checkouts. The authoritative acceptance run is an
isolated checkout or CI.
