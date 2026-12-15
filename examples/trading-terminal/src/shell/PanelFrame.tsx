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
    <Panel.Root data-testid={testId} className="terminal-panel h-full min-h-0">
      <Panel.Header className="terminal-panel-header flex items-center justify-between gap-2">
        <span className="terminal-panel-title truncate">{title}</span>
        {actions === undefined ? null : (
          <div className="terminal-panel-actions">{actions}</div>
        )}
      </Panel.Header>
      <Panel.Body
        className={['terminal-panel-body min-h-0 overflow-hidden', bodyClassName]
          .filter(Boolean)
          .join(' ')}
      >
        {children}
      </Panel.Body>
    </Panel.Root>
  )
}
