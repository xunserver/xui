'use client'

import { forwardRef, type ComponentPropsWithoutRef, type Ref } from 'react'
import { joinClassNames } from '../internal/composition/join-class-names.js'

type PageItem = number | 'ellipsis'

function pageItems(page: number, pageCount: number, siblingCount: number): PageItem[] {
  const total = siblingCount * 2 + 5
  if (pageCount <= total) {
    return Array.from({ length: pageCount }, (_, index) => index + 1)
  }
  const left = Math.max(page - siblingCount, 1)
  const right = Math.min(page + siblingCount, pageCount)
  const items: PageItem[] = [1]
  if (left > 2) items.push('ellipsis')
  for (let value = Math.max(left, 2); value <= Math.min(right, pageCount - 1); value += 1) {
    items.push(value)
  }
  if (right < pageCount - 1) items.push('ellipsis')
  items.push(pageCount)
  return items
}

export interface PaginationProps extends Omit<ComponentPropsWithoutRef<'nav'>, 'onChange'> {
  page: number
  pageCount: number
  onPageChange?: ((page: number) => void) | undefined
  siblingCount?: number | undefined
  label?: string | undefined
  previousLabel?: string | undefined
  nextLabel?: string | undefined
}

export const Pagination = forwardRef<HTMLElement, PaginationProps>(function Pagination(
  {
    className,
    page,
    pageCount,
    onPageChange,
    siblingCount = 1,
    label = 'Pagination',
    previousLabel = 'Previous page',
    nextLabel = 'Next page',
    'aria-label': ariaLabel,
    ...props
  },
  ref,
) {
  const count = Math.max(pageCount, 1)
  const current = Math.min(Math.max(page, 1), count)
  const go = (next: number) => {
    if (next >= 1 && next <= pageCount && next !== current) onPageChange?.(next)
  }
  return (
    <nav
      {...props}
      ref={ref as Ref<HTMLElement>}
      aria-label={ariaLabel ?? label}
      className={joinClassNames('xui-pagination', className)}
    >
      <ul className="xui-pagination-list">
        <li className="xui-pagination-item">
          <button
            type="button"
            className="xui-pagination-link"
            aria-label={previousLabel}
            disabled={current <= 1}
            data-disabled={current <= 1 ? '' : undefined}
            onClick={() => go(current - 1)}
          >
            {'\u2039'}
          </button>
        </li>
        {pageItems(current, count, siblingCount).map((item, index) => (
          <li
            key={item === 'ellipsis' ? `ellipsis-${index}` : item}
            className="xui-pagination-item"
          >
            {item === 'ellipsis' ? (
              <span aria-hidden="true" className="xui-pagination-ellipsis">
                {'\u2026'}
              </span>
            ) : (
              <button
                type="button"
                className="xui-pagination-link"
                data-state={item === current ? 'active' : undefined}
                aria-current={item === current ? 'page' : undefined}
                onClick={() => go(item)}
              >
                {item}
              </button>
            )}
          </li>
        ))}
        <li className="xui-pagination-item">
          <button
            type="button"
            className="xui-pagination-link"
            aria-label={nextLabel}
            disabled={current >= pageCount}
            data-disabled={current >= pageCount ? '' : undefined}
            onClick={() => go(current + 1)}
          >
            {'\u203a'}
          </button>
        </li>
      </ul>
    </nav>
  )
})
