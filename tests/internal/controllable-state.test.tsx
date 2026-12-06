// @vitest-environment jsdom
import { act, type ReactElement } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useCheckedState } from '../../packages/react/src/internal/state/use-checked-state.ts'
import { useControllableState } from '../../packages/react/src/internal/state/use-controllable-state.ts'
import { useOpenState } from '../../packages/react/src/internal/state/use-open-state.ts'
import { usePressedState } from '../../packages/react/src/internal/state/use-pressed-state.ts'
import { useValueState } from '../../packages/react/src/internal/state/use-value-state.ts'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

function render(element: ReactElement) {
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  act(() => root.render(element))
  return {
    container,
    rerender: (next: ReactElement) => act(() => root.render(next)),
    unmount: () => {
      act(() => root.unmount())
      container.remove()
    },
  }
}

afterEach(() => {
  document.body.replaceChildren()
})

describe('useControllableState', () => {
  it('updates uncontrolled state and reports changes', () => {
    const onChange = vi.fn()
    function Harness() {
      const [count, setCount] = useControllableState({
        value: undefined,
        defaultValue: 0,
        onChange,
      })
      return <button onClick={() => setCount((previous) => previous + 1)}>{count}</button>
    }
    const view = render(<Harness />)
    const button = view.container.querySelector('button')!
    act(() => button.click())
    expect(button.textContent).toBe('1')
    expect(onChange).toHaveBeenLastCalledWith(1)
    view.unmount()
  })

  it('does not update controlled state but reports the requested value', () => {
    const onChange = vi.fn()
    function Harness() {
      const [open, setOpen] = useOpenState({ open: true, onOpenChange: onChange })
      return <button onClick={() => setOpen(false)}>{open ? 'open' : 'closed'}</button>
    }
    const view = render(<Harness />)
    const button = view.container.querySelector('button')!
    act(() => button.click())
    expect(button.textContent).toBe('open')
    expect(onChange).toHaveBeenCalledWith(false)
    view.unmount()
  })

  it('follows a controlled prop change', () => {
    function Harness({ open }: { open: boolean }) {
      const [value] = useOpenState({ open })
      return <span>{value ? 'open' : 'closed'}</span>
    }
    const view = render(<Harness open={false} />)
    expect(view.container.textContent).toBe('closed')
    view.rerender(<Harness open />)
    expect(view.container.textContent).toBe('open')
    view.unmount()
  })

  it('does not report a no-op change', () => {
    const onChange = vi.fn()
    function Harness() {
      const [open, setOpen] = useOpenState({ defaultOpen: false, onOpenChange: onChange })
      return <button onClick={() => setOpen(false)}>{open ? 'open' : 'closed'}</button>
    }
    const view = render(<Harness />)
    act(() => view.container.querySelector('button')!.click())
    expect(onChange).not.toHaveBeenCalled()
    view.unmount()
  })

  it('exposes the §13 vocabulary wrappers with uncontrolled defaults', () => {
    function Harness() {
      const [open, setOpen] = useOpenState({})
      const [value, setValue] = useValueState({ defaultValue: '' })
      const [checked, setChecked] = useCheckedState({})
      const [pressed, setPressed] = usePressedState({})
      return (
        <div>
          <button onClick={() => setOpen(true)}>{open ? 'open' : 'closed'}</button>
          <button onClick={() => setValue('a')}>{value || 'none'}</button>
          <button onClick={() => setChecked(true)}>{checked ? 'checked' : 'unchecked'}</button>
          <button onClick={() => setPressed(true)}>{pressed ? 'pressed' : 'idle'}</button>
        </div>
      )
    }
    const view = render(<Harness />)
    const buttons = [...view.container.querySelectorAll('button')]
    for (const button of buttons) act(() => button.click())
    expect(buttons.map((button) => button.textContent)).toEqual(['open', 'a', 'checked', 'pressed'])
    view.unmount()
  })
})
