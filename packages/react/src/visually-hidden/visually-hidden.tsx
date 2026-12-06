import { forwardRef, type ComponentPropsWithoutRef } from 'react'

export interface VisuallyHiddenProps extends ComponentPropsWithoutRef<'span'> {}

export const VisuallyHidden = forwardRef<HTMLSpanElement, VisuallyHiddenProps>(
  function VisuallyHidden({ className, ...props }, ref) {
    const classes =
      className === undefined ? 'xui-visually-hidden' : `xui-visually-hidden ${className}`
    return <span ref={ref} className={classes} {...props} />
  },
)
