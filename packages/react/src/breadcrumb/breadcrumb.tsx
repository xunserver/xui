'use client'

import {
  forwardRef,
  type ComponentPropsWithoutRef,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react'
import { composeRender } from '../internal/composition/render.js'
import { joinClassNames } from '../internal/composition/join-class-names.js'

export interface BreadcrumbRootProps extends ComponentPropsWithoutRef<'nav'> {
  'aria-label'?: string | undefined
}

export const BreadcrumbRoot = forwardRef<HTMLElement, BreadcrumbRootProps>(
  function BreadcrumbRoot({ className, 'aria-label': ariaLabel, ...props }, ref) {
    return (
      <nav
        {...props}
        ref={ref as Ref<HTMLElement>}
        aria-label={ariaLabel ?? 'Breadcrumb'}
        className={joinClassNames('xui-breadcrumb', className)}
      />
    )
  },
)

export interface BreadcrumbListProps extends ComponentPropsWithoutRef<'ol'> {}

export const BreadcrumbList = forwardRef<HTMLOListElement, BreadcrumbListProps>(
  function BreadcrumbList({ className, ...props }, ref) {
    return (
      <ol {...props} ref={ref} className={joinClassNames('xui-breadcrumb-list', className)} />
    )
  },
)

export interface BreadcrumbItemProps extends ComponentPropsWithoutRef<'li'> {}

export const BreadcrumbItem = forwardRef<HTMLLIElement, BreadcrumbItemProps>(
  function BreadcrumbItem({ className, ...props }, ref) {
    return (
      <li {...props} ref={ref} className={joinClassNames('xui-breadcrumb-item', className)} />
    )
  },
)

export interface BreadcrumbLinkProps extends ComponentPropsWithoutRef<'a'> {
  render?: ReactElement<Record<string, unknown>> | undefined
}

export const BreadcrumbLink = forwardRef<HTMLAnchorElement, BreadcrumbLinkProps>(
  function BreadcrumbLink({ className, render, children, ...props }, ref) {
    const ownProps: Record<string, unknown> = {
      ...props,
      children,
      className: joinClassNames('xui-breadcrumb-link', className),
    }
    if (render !== undefined) {
      const composed = composeRender(render, ownProps, ref)
      if (composed !== null) return composed
    }
    return <a {...(ownProps as ComponentPropsWithoutRef<'a'>)} ref={ref} />
  },
)

export interface BreadcrumbPageProps extends ComponentPropsWithoutRef<'span'> {}

export const BreadcrumbPage = forwardRef<HTMLSpanElement, BreadcrumbPageProps>(
  function BreadcrumbPage({ className, ...props }, ref) {
    return (
      <span
        {...props}
        ref={ref}
        aria-current="page"
        data-state="current"
        className={joinClassNames('xui-breadcrumb-page', className)}
      />
    )
  },
)

export interface BreadcrumbSeparatorProps extends ComponentPropsWithoutRef<'li'> {
  children?: ReactNode
}

export const BreadcrumbSeparator = forwardRef<HTMLLIElement, BreadcrumbSeparatorProps>(
  function BreadcrumbSeparator({ className, children, ...props }, ref) {
    return (
      <li
        {...props}
        ref={ref}
        role="presentation"
        aria-hidden="true"
        className={joinClassNames('xui-breadcrumb-separator', className)}
      >
        {children ?? '/'}
      </li>
    )
  },
)
