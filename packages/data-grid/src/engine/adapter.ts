'use client'

import type {
  ReactVirtualizer as TanStackReactVirtualizer,
  VirtualItem as TanStackVirtualItem,
} from '@tanstack/react-virtual'

export { Virtualizer as XuiVirtualizerEngine } from '@tanstack/react-virtual'
export { useVirtualizer as useXuiVirtualizer } from '@tanstack/react-virtual'

export type XuiVirtualItem = TanStackVirtualItem
export type XuiVirtualizer = TanStackReactVirtualizer<HTMLDivElement, HTMLDivElement>
