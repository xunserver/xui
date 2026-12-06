import { cloneElement, type ReactElement, type Ref } from 'react'
import { mergeProps } from './merge-props.js'
import { mergeRefs } from './merge-refs.js'

export type RenderElement = ReactElement<Record<string, unknown>>

export function composeRender(
  render: RenderElement | undefined,
  ownProps: Record<string, unknown>,
  ownRef?: Ref<unknown>,
): ReactElement<Record<string, unknown>> | null {
  if (render === undefined) return null

  const renderProps = render.props as Record<string, unknown>
  const renderPropRef = renderProps.ref as Ref<unknown> | undefined
  const ownPropRef = ownProps.ref as Ref<unknown> | undefined

  const restRenderProps = { ...renderProps }
  delete restRenderProps.ref
  const restOwnProps = { ...ownProps }
  delete restOwnProps.ref

  const merged = mergeProps(restRenderProps, restOwnProps)
  const mergedRef = mergeRefs(renderPropRef, ownPropRef, ownRef)

  return cloneElement(render, { ...merged, ref: mergedRef })
}
