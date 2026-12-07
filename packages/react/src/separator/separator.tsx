'use client'

import { forwardRef, type ComponentPropsWithoutRef, type Ref } from 'react'
import { joinClassNames } from '../internal/composition/join-class-names.js'

export type SeparatorOrientation = 'horizontal' | 'vertical'

export interface SeparatorProps extends Omit<ComponentPropsWithoutRef<'hr'>, 'color'> {
  orientation?: SeparatorOrientation | undefined
  decorative?: boolean | undefined
}

export const Separator = forwardRef<HTMLElement, SeparatorProps>(function Separator(
  { className, orientation = 'horizontal', decorative = false, ...props },
  ref,
) {
  if (orientation === 'vertical') {
    const divProps: Record<string, unknown> = { ...props }
    for (const legacy of ['size', 'width', 'align', 'noshade']) delete divProps[legacy]
    return (
      <div
        {...(divProps as ComponentPropsWithoutRef<'div'>)}
        ref={ref as Ref<HTMLDivElement>}
        role={decorative ? 'presentation' : 'separator'}
        aria-orientation={decorative ? undefined : 'vertical'}
        data-orientation="vertical"
        className={joinClassNames('xui-separator', 'xui-separator-vertical', className)}
      />
    )
  }
  return (
    <hr
      {...props}
      ref={ref as Ref<HTMLHRElement>}
      role={decorative ? 'presentation' : undefined}
      data-orientation="horizontal"
      className={joinClassNames('xui-separator', 'xui-separator-horizontal', className)}
    />
  )
})
