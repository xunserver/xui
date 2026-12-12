---
name: Progress
slug: progress
category: feedback
package: "@xunserver/xui"
importPath: "@xunserver/xui/progress"
stability: stable
since: 1.0.0-rc.0
summary: Determinate or indeterminate progress indicator.
parts:
  - name: Progress
    props: ProgressProps
    element: progress
examples:
  - id: basic
    title: Basic usage
    description: Show determinate and indeterminate progress.
  - id: values
    title: Progress values
    description: Compare the filled state at 0%, 25%, 60%, and 100%.
  - id: low
    title: Low percentages and fractions
    description: Show 0%, 1%, 5%, 99%, 100%, and 3 of 12 without padding low values.
propDefaults:
  max: "100"
a11y:
  keyboard:
    - keys: Not focusable
      description: The progress bar itself is not in the tab order.
  notes:
    - Use progressbar semantics with a label and current value; do not fake a percentage when indeterminate.
theming:
  classes:
    - .x-progress
  dataAttributes:
    - data-state
  cssVariables:
    - --progress-bar
    - --progress-track
related:
  - alert
  - toast
  - spinner
  - skeleton
whenToUse:
  - Use determinate progress to show the completion ratio of a task.
  - Use indeterminate progress when the duration is unknown but work is ongoing.
  - Use when screen readers should read the progress value and label.
notes:
  - Do not fake a percentage for indeterminate work; omit value.
  - Progress is not focusable; pair it with text when it is the only status signal.
  - For cancellable long tasks, place the cancel action outside Progress.
  - Do not use Progress for ratings or capacity; it represents task progress.
keywords:
  - progress
  - loading
  - determinate
---

## Overview

Progress reports task completion. Omit `value` when the duration is unknown.

## Usage

```tsx
import { Progress } from '@xunserver/xui'

<Progress value={60} max={100} label="Upload" />
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/progress`. Only components that own browser state need a client boundary.

## Props

### `Progress`

Props type: `ProgressProps`. Renders `<progress>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `value` | Current value. | `number` | — |
| `max` | Maximum selectable value. | `number` | `100` |
| `label` | Visible label text. | `string` | — |

Also accepts native `<progress>` props: `value`, `max`, `className`, `children`.

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**Keyboard**

- **Not focusable**: The progress bar itself is not in the tab order.

**Notes**

- Use progressbar semantics with a label and current value; do not fake a percentage when indeterminate.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.x-progress`

**Data attributes**

- `data-state`

**CSS variables**

- `--progress-bar`
- `--progress-track`

## Examples

### Basic usage

Show determinate and indeterminate progress.

Published source: [`docs/examples/progress/basic.tsx`](../examples/progress/basic.tsx).

```tsx
import { Progress } from '@xunserver/xui'

export default function ProgressBasic() {
  return (
    <div data-testid="example-progress-basic">
      <Progress value={60} max={100} label="Upload progress" />
      <Progress label="Indeterminate progress" />
    </div>
  )
}
```

### Progress values

Compare the filled state at 0%, 25%, 60%, and 100%.

Published source: [`docs/examples/progress/values.tsx`](../examples/progress/values.tsx).

```tsx
import { Progress } from '@xunserver/xui'

const values = [0, 25, 60, 100]

export default function ProgressValues() {
  return (
    <div data-testid="example-progress-values" style={{ display: 'grid', gap: 12 }}>
      {values.map((value) => (
        <div key={value} style={{ display: 'grid', gap: 4 }}>
          <span style={{ fontSize: 'var(--x-font-size-sm)', color: 'var(--x-muted-foreground)' }}>
            {value}% complete
          </span>
          <Progress value={value} max={100} label={`${value}% complete`} />
        </div>
      ))}
      <Progress label="Reconciling ledger" />
    </div>
  )
}
```

### Low percentages and fractions

Show 0%, 1%, 5%, 99%, 100%, and 3 of 12 without padding low values.

Published source: [`docs/examples/progress/low.tsx`](../examples/progress/low.tsx).

```tsx
import { Progress } from '@xunserver/xui'

import { useLocale } from '@xunserver/xui'

// Shared docs examples keep Chinese copy as escapes so English artifacts
// never embed CJK while both locales render the same components.
const p2Copy = {
  zh: {
      complete: (value: number | string) => `\u5b8c\u6210 ${value}%`,
      steps: '3 / 12 \u6b65',
      indeterminate: '\u4e0d\u786e\u5b9a',
      ledger: '\u6b63\u5728\u6838\u5bf9\u8d26\u672c',
    },
  en: {
      complete: (value: number | string) => `${value}% complete`,
      steps: '3 of 12 steps',
      indeterminate: 'Indeterminate',
      ledger: 'Reconciling ledger',
    },
} as const

function useP2Copy() {
  return useLocale().startsWith('zh') ? p2Copy.zh : p2Copy.en
}

const values = [0, 1, 5, 25, 60, 99, 100]

export default function ProgressLow() {
  const t = useP2Copy()
  return (
    <div data-testid="example-progress-low" style={{ display: 'grid', gap: 10, maxWidth: 260 }}>
      {values.map((value) => (
        <div key={value} style={{ display: 'grid', gap: 4 }}>
          <span style={{ fontSize: 'var(--x-font-size-xs)', color: 'var(--x-muted-foreground)' }}>
            {`${value}%`}
          </span>
          <Progress value={value} max={100} label={t.complete(value)} />
        </div>
      ))}
      <div style={{ display: 'grid', gap: 4 }}>
        <span style={{ fontSize: 'var(--x-font-size-xs)', color: 'var(--x-muted-foreground)' }}>
          {t.steps}
        </span>
        <Progress value={3} max={12} label={t.steps} />
      </div>
      <div style={{ display: 'grid', gap: 4 }}>
        <span style={{ fontSize: 'var(--x-font-size-xs)', color: 'var(--x-muted-foreground)' }}>
          {t.indeterminate}
        </span>
        <Progress label={t.ledger} />
      </div>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [Alert](../alert.md) — Inline status message with five tones and an optional action.
- [Skeleton](../skeleton.md) — Placeholder shape for content that is still loading.
- [Spinner](../spinner.md) — Compact loading indicator with an accessible label.
- [Toast](../toast.md) — Transient notification queue owned by Toast.Provider.
