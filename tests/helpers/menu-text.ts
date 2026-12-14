import { expect, type Locator } from '@playwright/test'

export interface VisibleText {
  total: number
  visible: number
  text: string
}

/**
 * Counts non-whitespace characters whose glyph box is fully inside the
 * panel's content box and whose center is hit-tested back to the item.
 * This rejects clipped glyphs and characters covered by another surface.
 */
export async function visibleText(item: Locator, panel: Locator): Promise<VisibleText> {
  const panelHandle = await panel.elementHandle()
  if (panelHandle === null) throw new Error('menu panel has no element handle')
  return item.evaluate((element, panelElement) => {
    const panel = panelElement as unknown as HTMLElement
    const bounds = panel.getBoundingClientRect()
    const style = getComputedStyle(panel)
    const left = bounds.left + Number.parseFloat(style.borderLeftWidth)
    const right = bounds.right - Number.parseFloat(style.borderRightWidth)
    const top = bounds.top + Number.parseFloat(style.borderTopWidth)
    const bottom = bounds.bottom - Number.parseFloat(style.borderBottomWidth)
    let total = 0
    let visible = 0
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
    let node = walker.nextNode()
    while (node !== null) {
      const text = (node as Text).data
      for (let index = 0; index < text.length; index += 1) {
        if (text[index].trim() === '') continue
        total += 1
        const range = document.createRange()
        range.setStart(node, index)
        range.setEnd(node, index + 1)
        const rect = [...range.getClientRects()].find(
          (candidate) => candidate.width > 0 && candidate.height > 0,
        )
        if (rect === undefined) continue
        const fullyInside =
          rect.left >= left - 0.5 &&
          rect.right <= right + 0.5 &&
          rect.top >= top - 0.5 &&
          rect.bottom <= bottom + 0.5
        if (!fullyInside) continue
        const hit = document.elementFromPoint(
          rect.left + rect.width / 2,
          rect.top + rect.height / 2,
        )
        if (hit !== null && element.contains(hit)) visible += 1
      }
      node = walker.nextNode()
    }
    return { total, visible, text: element.textContent?.trim().slice(0, 40) ?? '' }
  }, panelHandle)
}

export async function expectTextFullyVisible(
  item: Locator,
  panel: Locator,
  label: string,
): Promise<void> {
  const result = await visibleText(item, panel)
  expect(result.total, `${label} has text`).toBeGreaterThan(0)
  expect(result.visible, `${label} glyphs are fully visible and hit-testable`).toBe(result.total)
}
