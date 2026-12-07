---
"@xui/react": patch
---

Phase 8 Core hardening: add axe scans, explicit keyboard/ARIA browser tests,
committed Playwright visual baselines, RSC portal/hydration coverage, packed
artifact typecheck/SSR proof, and fixture parity checks. Fixes the Badge
semantic-tone text contrast, deduplicates a controlled `onOpenChange(false)`
when the engine and XUI both request the same close, and documents the accepted
engine DOM metadata range, bundler consumption, Escape propagation, and Toast
scope capture.

- Pagination gains a pressed (`:active`) surface: muted background plus an
  inset strong-border ring, distinguishable from hover and keeping AA text
  contrast in all three themes.
- Indeterminate Progress paints a deterministic 40% stripe on the WebKit
  track and on Firefox's `-moz-progress-bar`; browsers without those
  pseudo-elements fall back to their native indeterminate animation.
