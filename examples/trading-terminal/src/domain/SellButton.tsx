import { Button, type ButtonProps } from '@xunserver/xui'

export function SellButton({ className, loading, children, ...props }: ButtonProps) {
  return (
    <Button
      {...props}
      loading={loading}
      variant="primary"
      className={['terminal-sell-button', className].filter(Boolean).join(' ')}
    >
      {loading ? <span className="terminal-button-spinner" aria-hidden="true" /> : null}
      {children}
    </Button>
  )
}
