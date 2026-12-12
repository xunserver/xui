import { useState, type CSSProperties } from 'react'
import { Button, Dialog } from '@xunserver/xui'

const officialParentStyle = {
  '--x-border': '#6a6e76',
  '--x-divider': '#292a2e',
  background: '#141516',
  color: '#f7f8f8',
  padding: 8,
} as CSSProperties

export function DividerProbe() {
  const [dialogOpen, setDialogOpen] = useState(false)
  return (
    <section aria-label="divider probe" data-testid="divider-probe">
      <div style={officialParentStyle} data-testid="divider-official-parent">
        <div
          data-x-theme="company"
          data-testid="divider-company-nested"
          style={{ background: 'var(--x-background)', color: 'var(--x-foreground)' }}
        >
          <div className="x-dialog-footer" data-testid="divider-dialog-footer" />
          <div className="x-menu-separator" data-testid="divider-menu" />
          <table className="x-table">
            <tbody>
              <tr>
                <td className="x-table-cell" data-testid="divider-table">
                  Cell
                </td>
              </tr>
            </tbody>
          </table>
          <div className="x-data-grid" style={{ height: 80 }}>
            <div className="x-data-grid-viewport">
              <div className="x-data-grid-header">
                <div className="x-data-grid-header-cell" data-testid="divider-grid-header">
                  Header
                </div>
              </div>
            </div>
          </div>

          <Button data-testid="divider-dialog-open" onClick={() => setDialogOpen(true)}>
            Open divider dialog
          </Button>
          <Dialog.Root open={dialogOpen} onOpenChange={setDialogOpen}>
            <Dialog.Content data-testid="divider-dialog-content">
              <Dialog.Header>
                <Dialog.Title>Divider dialog</Dialog.Title>
              </Dialog.Header>
              <Dialog.Footer data-testid="divider-dialog-portal-footer">
                <Dialog.Close>Close</Dialog.Close>
              </Dialog.Footer>
            </Dialog.Content>
          </Dialog.Root>
        </div>

        <div
          data-x-theme="company"
          data-testid="divider-company-explicit"
          style={{ '--x-divider': '#ff00ff' } as CSSProperties}
        >
          <div className="x-dialog-footer" data-testid="divider-explicit" />
        </div>
      </div>
    </section>
  )
}
