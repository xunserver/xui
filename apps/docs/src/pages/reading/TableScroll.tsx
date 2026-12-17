import { useRef, type KeyboardEvent, type ReactNode } from 'react'

export function TableScroll({
  label,
  className,
  children,
}: {
  label: string
  className?: string | undefined
  children: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    if (event.key !== 'Home' && event.key !== 'End') return
    const element = event.currentTarget
    if (element.scrollWidth <= element.clientWidth + 1) return
    event.preventDefault()
    if (event.key === 'Home') {
      element.scrollLeft = 0
    } else {
      element.scrollLeft = element.scrollWidth - element.clientWidth
    }
  }

  return (
    <div
      ref={ref}
      className={`x-table-scroll${className === undefined ? '' : ` ${className}`}`}
      role="region"
      aria-label={label}
      tabIndex={0}
      onKeyDown={onKeyDown}
    >
      {children}
    </div>
  )
}
