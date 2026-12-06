import { describe, expect, it } from 'vitest'
import { Dialog } from '../../packages/react/src/dialog/dialog.tsx'

describe('Dialog public parts', () => {
  it('exposes exactly the documented shallow parts', () => {
    expect(Object.keys(Dialog).sort()).toEqual(
      ['Body', 'Close', 'Content', 'Description', 'Footer', 'Header', 'Root', 'Title', 'Trigger'].sort(),
    )
  })
})
