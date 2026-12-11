import { forwardRef, type ComponentPropsWithoutRef } from 'react'

function joinClassNames(...values: Array<string | undefined>): string {
  return values.filter((value): value is string => Boolean(value)).join(' ')
}

export interface InputGroupRootProps extends ComponentPropsWithoutRef<'div'> {}

export const InputGroupRoot = forwardRef<HTMLDivElement, InputGroupRootProps>(
  function InputGroupRoot({ className, ...props }, ref) {
    return (
      <div {...props} ref={ref} className={joinClassNames('xui-input-group', className)} />
    )
  },
)

export interface InputGroupPrefixProps extends ComponentPropsWithoutRef<'span'> {}

export const InputGroupPrefix = forwardRef<HTMLSpanElement, InputGroupPrefixProps>(
  function InputGroupPrefix({ className, ...props }, ref) {
    return (
      <span
        {...props}
        ref={ref}
        className={joinClassNames('xui-input-group-prefix', className)}
      />
    )
  },
)

export interface InputGroupSuffixProps extends ComponentPropsWithoutRef<'span'> {}

export const InputGroupSuffix = forwardRef<HTMLSpanElement, InputGroupSuffixProps>(
  function InputGroupSuffix({ className, ...props }, ref) {
    return (
      <span
        {...props}
        ref={ref}
        className={joinClassNames('xui-input-group-suffix', className)}
      />
    )
  },
)

export interface InputGroupAddonProps extends ComponentPropsWithoutRef<'span'> {}

export const InputGroupAddon = forwardRef<HTMLSpanElement, InputGroupAddonProps>(
  function InputGroupAddon({ className, ...props }, ref) {
    return (
      <span {...props} ref={ref} className={joinClassNames('xui-input-group-addon', className)} />
    )
  },
)

export interface InputGroupActionProps extends ComponentPropsWithoutRef<'div'> {}

export const InputGroupAction = forwardRef<HTMLDivElement, InputGroupActionProps>(
  function InputGroupAction({ className, ...props }, ref) {
    return (
      <div {...props} ref={ref} className={joinClassNames('xui-input-group-action', className)} />
    )
  },
)

export const InputGroup = {
  Root: InputGroupRoot,
  Prefix: InputGroupPrefix,
  Suffix: InputGroupSuffix,
  Addon: InputGroupAddon,
  Action: InputGroupAction,
}
