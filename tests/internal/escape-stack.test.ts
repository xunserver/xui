import { describe, expect, it, vi } from 'vitest'
import {
  claimEscape,
  registerEscapeLayer,
  unregisterEscapeLayer,
} from '../../packages/react/src/internal/escape-stack.ts'

function escapeEvent() {
  return {
    prevented: false,
    stopped: false,
    preventDefault() {
      this.prevented = true
    },
    stopImmediatePropagation() {
      this.stopped = true
    },
  }
}

describe('escape stack', () => {
  it('closes the newest open layer, not the newest created layer', () => {
    const closeA = vi.fn()
    const closeB = vi.fn()

    // Created in this order, but opened in the reverse order.
    const createdA = registerEscapeLayer(closeA)
    const createdB = registerEscapeLayer(closeB)
    unregisterEscapeLayer(createdA)
    unregisterEscapeLayer(createdB)

    const openedB = registerEscapeLayer(closeB)
    const openedA = registerEscapeLayer(closeA)

    const event = escapeEvent()
    expect(claimEscape(openedB, event)).toBe(true)
    expect(closeA).toHaveBeenCalledTimes(1)
    expect(closeB).not.toHaveBeenCalled()
    expect(event.prevented).toBe(true)

    expect(claimEscape(openedA, event)).toBe(true)
    expect(closeA).toHaveBeenCalledTimes(1)
    unregisterEscapeLayer(openedA)
    unregisterEscapeLayer(openedB)
  })

  it('never closes a lower layer from a layer that already left the stack', () => {
    const closeLower = vi.fn()
    const closeUpper = vi.fn()
    const lower = registerEscapeLayer(closeLower)
    const upper = registerEscapeLayer(closeUpper)

    // Radix closed the upper layer for this Escape and its cleanup already ran.
    unregisterEscapeLayer(upper)

    const event = escapeEvent()
    expect(claimEscape(upper, event)).toBe(false)
    expect(closeLower).not.toHaveBeenCalled()
    expect(event.prevented).toBe(false)

    // The surviving layer is now the top and owns Escape.
    expect(claimEscape(lower, event)).toBe(false)
    unregisterEscapeLayer(lower)
  })

  it('ignores an unknown layer entirely', () => {
    const close = vi.fn()
    const known = registerEscapeLayer(close)
    const ghost = registerEscapeLayer(() => {})
    unregisterEscapeLayer(ghost)

    const event = escapeEvent()
    expect(claimEscape(ghost, event)).toBe(false)
    expect(event.prevented).toBe(false)
    expect(close).not.toHaveBeenCalled()

    unregisterEscapeLayer(known)
  })
})
