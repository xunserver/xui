import { describe, expect, it } from 'vitest'
import { toggleRowSelection } from '../../packages/xui/src/data-grid/model/selection.ts'
import {
  nextGridCell,
  type GridKeyContext,
  type GridKeyInput,
} from '../../packages/xui/src/data-grid/interaction/keyboard.ts'
import { clampColumnWidth } from '../../packages/xui/src/data-grid/interaction/resize.ts'

const context: GridKeyContext = {
  rowCount: 100,
  columnCount: 5,
  rowIndex: 2,
  columnIndex: 2,
  pageSize: 10,
}

function key(input: Partial<GridKeyInput> & { key: string }, override: Partial<GridKeyContext> = {}) {
  return nextGridCell(
    { ctrlKey: false, metaKey: false, shiftKey: false, altKey: false, ...input },
    { ...context, ...override },
  )
}

describe('toggleRowSelection', () => {
  it('does nothing in none mode', () => {
    expect(toggleRowSelection('none', ['a'], 'b')).toEqual(['a'])
  })

  it('replaces in single mode and toggles off', () => {
    expect(toggleRowSelection('single', ['a'], 'b')).toEqual(['b'])
    expect(toggleRowSelection('single', ['b'], 'b')).toEqual([])
  })

  it('toggles in multiple mode', () => {
    expect(toggleRowSelection('multiple', ['a'], 'b')).toEqual(['a', 'b'])
    expect(toggleRowSelection('multiple', ['a', 'b'], 'a')).toEqual(['b'])
  })
})

describe('nextGridCell', () => {
  it('moves one cell with the arrow keys', () => {
    expect(key({ key: 'ArrowUp' })).toMatchObject({
      rowIndex: 1,
      columnIndex: 2,
      handled: true,
    })
    expect(key({ key: 'ArrowDown' })).toMatchObject({
      rowIndex: 3,
      columnIndex: 2,
      handled: true,
    })
    expect(key({ key: 'ArrowLeft' })).toMatchObject({
      rowIndex: 2,
      columnIndex: 1,
      handled: true,
    })
    expect(key({ key: 'ArrowRight' })).toMatchObject({
      rowIndex: 2,
      columnIndex: 3,
      handled: true,
    })
  })

  it('clamps at the edges', () => {
    expect(key({ key: 'ArrowUp' }, { rowIndex: 0 })).toMatchObject({ rowIndex: 0 })
    expect(key({ key: 'ArrowDown' }, { rowIndex: 99 })).toMatchObject({ rowIndex: 99 })
    expect(key({ key: 'ArrowLeft' }, { columnIndex: 0 })).toMatchObject({ columnIndex: 0 })
    expect(key({ key: 'ArrowRight' }, { columnIndex: 4 })).toMatchObject({ columnIndex: 4 })
  })

  it('moves to the row or grid edges with Home and End', () => {
    expect(key({ key: 'Home' })).toMatchObject({ rowIndex: 2, columnIndex: 0 })
    expect(key({ key: 'End' })).toMatchObject({ rowIndex: 2, columnIndex: 4 })
    expect(key({ key: 'Home', ctrlKey: true })).toMatchObject({ rowIndex: 0, columnIndex: 0 })
    expect(key({ key: 'End', ctrlKey: true })).toMatchObject({
      rowIndex: 99,
      columnIndex: 4,
    })
    expect(key({ key: 'Home', metaKey: true })).toMatchObject({ rowIndex: 0, columnIndex: 0 })
    expect(key({ key: 'End', metaKey: true })).toMatchObject({
      rowIndex: 99,
      columnIndex: 4,
    })
  })

  it('pages by the viewport-derived page size', () => {
    expect(key({ key: 'PageDown' })).toMatchObject({ rowIndex: 12 })
    expect(key({ key: 'PageUp' })).toMatchObject({ rowIndex: 0 })
    expect(key({ key: 'PageDown' }, { rowIndex: 95 })).toMatchObject({ rowIndex: 99 })
    expect(key({ key: 'PageUp', }, { rowIndex: 3, pageSize: 10 })).toMatchObject({ rowIndex: 0 })
  })

  it('marks Space as selection and Enter as activation', () => {
    expect(key({ key: ' ' })).toMatchObject({ select: true, activate: false, handled: true })
    expect(key({ key: 'Enter' })).toMatchObject({
      select: false,
      activate: true,
      handled: true,
    })
  })

  it('does not handle unrelated keys or an empty grid', () => {
    expect(key({ key: 'Tab' }).handled).toBe(false)
    expect(key({ key: 'a' }).handled).toBe(false)
    expect(key({ key: 'ArrowDown' }, { rowCount: 0 }).handled).toBe(false)
    expect(key({ key: 'ArrowRight' }, { columnCount: 0 }).handled).toBe(false)
  })
})

describe('clampColumnWidth', () => {
  it('clamps within min and max', () => {
    expect(clampColumnWidth(100, 60, 200)).toBe(100)
    expect(clampColumnWidth(10, 60, 200)).toBe(60)
    expect(clampColumnWidth(300, 60, 200)).toBe(200)
  })

  it('falls back to min for non-finite values and inverted bounds', () => {
    expect(clampColumnWidth(Number.NaN, 60, 200)).toBe(60)
    expect(clampColumnWidth(Number.POSITIVE_INFINITY, 60, 200)).toBe(200)
    expect(clampColumnWidth(100, 200, 60)).toBe(200)
  })
})
