import { forwardRef, type ComponentPropsWithoutRef } from 'react'

export type ButtonGroupOrientation = 'horizontal' | 'vertical'

export interface ButtonGroupProps extends ComponentPropsWithoutRef<'div'> {
  orientation?: ButtonGroupOrientation | undefined
}

function joinClassNames(...values: Array<string | undefined>): string {
  return values.filter((value): value is string => Boolean(value)).join(' ')
}

export const ButtonGroup = forwardRef<HTMLDivElement, ButtonGroupProps>(function ButtonGroup(
  { orientation = 'horizontal', className, role = 'group', ...props },
  ref,
) {
  return (
    <div
      {...props}
      ref={ref}
      role={role}
      className={joinClassNames('xui-button-group', className)}
      data-orientation={orientation}
    />
  )
})
