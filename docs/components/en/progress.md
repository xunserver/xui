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

<!-- generated:props -->

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

## Examples

<!-- generated:examples -->

## Related

Related components are listed on the component page.
