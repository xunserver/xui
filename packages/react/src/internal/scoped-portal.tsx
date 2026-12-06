'use client'

import type { ReactNode } from 'react'
import { portalScopeAttributes, usePortalScope } from './context/portal-scope.js'

/**
 * Wraps portaled overlay children so the nearest captured `data-xui-theme` /
 * `data-xui-density` scope travels with the portal. The wrapper uses
 * `display: contents` so it does not affect layout.
 */
export function ScopedPortalContent({ children }: { children?: ReactNode }) {
  const scope = usePortalScope()
  return (
    <div {...portalScopeAttributes(scope)} style={{ display: 'contents' }}>
      {children}
    </div>
  )
}
