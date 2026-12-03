import { describe, expect, it } from 'vitest'
import { tourSteps } from '../src/renderer/src/components/tourModel'
describe('tour', () => {
  it('has a welcome, four steps, each with words', () => {
    const s = tourSteps()
    expect(s).toHaveLength(5)
    for (const x of s) { expect(x.title).toBeTruthy(); expect(x.body).toBeTruthy() }
  })
})
