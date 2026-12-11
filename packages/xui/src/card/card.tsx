'use client'

import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { joinClassNames } from '../internal/composition/join-class-names.js'

export interface CardRootProps extends ComponentPropsWithoutRef<'div'> {}

export const CardRoot = forwardRef<HTMLDivElement, CardRootProps>(function CardRoot(
  { className, ...props },
  ref,
) {
  return <div {...props} ref={ref} className={joinClassNames('xui-card', className)} />
})

export interface CardHeaderProps extends ComponentPropsWithoutRef<'div'> {}

export const CardHeader = forwardRef<HTMLDivElement, CardHeaderProps>(function CardHeader(
  { className, ...props },
  ref,
) {
  return <div {...props} ref={ref} className={joinClassNames('xui-card-header', className)} />
})

export interface CardTitleProps extends ComponentPropsWithoutRef<'h3'> {}

export const CardTitle = forwardRef<HTMLHeadingElement, CardTitleProps>(function CardTitle(
  { className, ...props },
  ref,
) {
  return <h3 {...props} ref={ref} className={joinClassNames('xui-card-title', className)} />
})

export interface CardDescriptionProps extends ComponentPropsWithoutRef<'p'> {}

export const CardDescription = forwardRef<HTMLParagraphElement, CardDescriptionProps>(
  function CardDescription({ className, ...props }, ref) {
    return (
      <p {...props} ref={ref} className={joinClassNames('xui-card-description', className)} />
    )
  },
)

export interface CardContentProps extends ComponentPropsWithoutRef<'div'> {}

export const CardContent = forwardRef<HTMLDivElement, CardContentProps>(function CardContent(
  { className, ...props },
  ref,
) {
  return <div {...props} ref={ref} className={joinClassNames('xui-card-content', className)} />
})

export interface CardFooterProps extends ComponentPropsWithoutRef<'div'> {}

export const CardFooter = forwardRef<HTMLDivElement, CardFooterProps>(function CardFooter(
  { className, ...props },
  ref,
) {
  return <div {...props} ref={ref} className={joinClassNames('xui-card-footer', className)} />
})
