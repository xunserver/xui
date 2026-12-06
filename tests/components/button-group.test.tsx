// @vitest-environment jsdom
import { createElement } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { ButtonGroup } from '../../packages/react/src/button-group/button-group.tsx'
import { render } from './test-helpers.tsx'

afterEach(() => {
  document.body.replaceChildren()
})

describe('ButtonGroup', () => {
  it('renders a grouped surface with a horizontal default', () => {
    const view = render(
      createElement(
        ButtonGroup,
        null,
        createElement('button', { type: 'button' }, 'One'),
        createElement('button', { type: 'button' }, 'Two'),
      ),
    )
    const group = view.container.querySelector('.xui-button-group')!
    expect(group.getAttribute('role')).toBe('group')
    expect(group.getAttribute('data-orientation')).toBe('horizontal')
    expect(group.querySelectorAll('button')).toHaveLength(2)
    view.unmount()
  })

  it('supports vertical orientation and merges className', () => {
    const view = render(
      createElement(ButtonGroup, { orientation: 'vertical', className: 'extra' }),
    )
    const group = view.container.querySelector('.xui-button-group')!
    expect(group.getAttribute('data-orientation')).toBe('vertical')
    expect(group.className).toBe('xui-button-group extra')
    view.unmount()
  })

  it('does not expose a value or selection API', () => {
    const props = ButtonGroup as unknown as { propTypes?: Record<string, unknown> }
    expect(props.propTypes?.value).toBeUndefined()
  })
})
