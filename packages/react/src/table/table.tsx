'use client'

import { forwardRef, type ComponentPropsWithoutRef } from 'react'

function joinClassNames(...values: Array<string | undefined>): string {
  return values.filter((value): value is string => Boolean(value)).join(' ')
}

export interface TableRootProps extends ComponentPropsWithoutRef<'table'> {}

export const TableRoot = forwardRef<HTMLTableElement, TableRootProps>(function TableRoot(
  { className, ...props },
  ref,
) {
  return <table {...props} ref={ref} className={joinClassNames('xui-table', className)} />
})

export interface TableHeaderProps extends ComponentPropsWithoutRef<'thead'> {}

export const TableHeader = forwardRef<HTMLTableSectionElement, TableHeaderProps>(
  function TableHeader({ className, ...props }, ref) {
    return (
      <thead {...props} ref={ref} className={joinClassNames('xui-table-header', className)} />
    )
  },
)

export interface TableBodyProps extends ComponentPropsWithoutRef<'tbody'> {}

export const TableBody = forwardRef<HTMLTableSectionElement, TableBodyProps>(
  function TableBody({ className, ...props }, ref) {
    return <tbody {...props} ref={ref} className={joinClassNames('xui-table-body', className)} />
  },
)

export interface TableFooterProps extends ComponentPropsWithoutRef<'tfoot'> {}

export const TableFooter = forwardRef<HTMLTableSectionElement, TableFooterProps>(
  function TableFooter({ className, ...props }, ref) {
    return <tfoot {...props} ref={ref} className={joinClassNames('xui-table-footer', className)} />
  },
)

export interface TableRowProps extends ComponentPropsWithoutRef<'tr'> {}

export const TableRow = forwardRef<HTMLTableRowElement, TableRowProps>(function TableRow(
  { className, ...props },
  ref,
) {
  return <tr {...props} ref={ref} className={joinClassNames('xui-table-row', className)} />
})

export interface TableHeadProps extends ComponentPropsWithoutRef<'th'> {}

export const TableHead = forwardRef<HTMLTableCellElement, TableHeadProps>(function TableHead(
  { className, ...props },
  ref,
) {
  return <th {...props} ref={ref} className={joinClassNames('xui-table-head', className)} />
})

export interface TableCellProps extends ComponentPropsWithoutRef<'td'> {}

export const TableCell = forwardRef<HTMLTableCellElement, TableCellProps>(function TableCell(
  { className, ...props },
  ref,
) {
  return <td {...props} ref={ref} className={joinClassNames('xui-table-cell', className)} />
})

export interface TableCaptionProps extends ComponentPropsWithoutRef<'caption'> {}

export const TableCaption = forwardRef<HTMLTableCaptionElement, TableCaptionProps>(
  function TableCaption({ className, ...props }, ref) {
    return (
      <caption {...props} ref={ref} className={joinClassNames('xui-table-caption', className)} />
    )
  },
)
