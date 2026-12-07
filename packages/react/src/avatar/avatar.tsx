'use client'

import {
  forwardRef,
  useState,
  type ComponentPropsWithoutRef,
  type ReactEventHandler,
} from 'react'
import { joinClassNames } from '../internal/composition/join-class-names.js'

export type AvatarSize = 'sm' | 'md' | 'lg'
export type AvatarShape = 'circle' | 'square'

export interface AvatarProps extends Omit<ComponentPropsWithoutRef<'div'>, 'onError'> {
  src?: string | undefined
  alt?: string | undefined
  name?: string | undefined
  size?: AvatarSize | undefined
  shape?: AvatarShape | undefined
  onError?: ReactEventHandler<HTMLImageElement> | undefined
}

export const Avatar = forwardRef<HTMLDivElement, AvatarProps>(function Avatar(
  { className, src, alt, name, size = 'md', shape = 'circle', onError, ...props },
  ref,
) {
  const [failed, setFailed] = useState(false)
  const showImage = src !== undefined && !failed
  const initials = name
    ? name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join('')
    : ''
  return (
    <div
      {...props}
      ref={ref}
      data-size={size}
      data-shape={shape}
      className={joinClassNames('xui-avatar', className)}
    >
      {showImage ? (
        <img
          className="xui-avatar-image"
          src={src}
          alt={alt ?? name ?? ''}
          onError={(event) => {
            setFailed(true)
            onError?.(event)
          }}
        />
      ) : (
        <span
          className="xui-avatar-fallback"
          role={alt !== undefined ? 'img' : undefined}
          aria-label={alt}
        >
          {initials}
        </span>
      )}
    </div>
  )
})
