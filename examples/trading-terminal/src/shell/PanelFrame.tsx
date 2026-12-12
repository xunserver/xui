import type { ReactNode } from 'react'
import { Panel } from '@xunserver/xui'

export interface PanelFrameProps {
  title: string
  actions?: ReactNode
  children: ReactNode
  testId?: string
  bodyClassName?: string
}

export function PanelFrame({ title, actions, children, testId, bodyClassName }: PanelFrameProps) {
  return (
    <Panel.Root data-testid={testId} className="h-full min-h-0">
      <Panel.Header className="flex items-center justify-between gap-2">
        <span className="truncate">{title}</span>
        {actions}
      </Panel.Header>
      <Panel.Body className={['min-h-0', bodyClassName].filter(Boolean).join(' ')}>
        {children}
      </Panel.Body>
    </Panel.Root>
  )
}
