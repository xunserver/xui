import { VisuallyHidden, type VisuallyHiddenProps } from '@xui/react'

export const hidden = <VisuallyHidden>Screen reader only</VisuallyHidden>

export const props: VisuallyHiddenProps = { children: 'Screen reader only' }

// @ts-expect-error -- Dialog is not part of the Phase 2 public API
import { Dialog } from '@xui/react'

// @ts-expect-error -- internal subpaths are not exported
import { composeRender } from '@xui/react/internal/composition/render.js'

// @ts-expect-error -- the public contract does not accept asChild
export const asChild = <VisuallyHidden asChild />

// @ts-expect-error -- the public contract does not accept as
export const asAlias = <VisuallyHidden as="div" />
