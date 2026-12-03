import { describe, expect, it } from 'vitest'
import { models, machines } from '../../packages/picker/test/fixtures'
import { hardwareReport } from '../src/main/hardwareReport'

describe('hardwareReport', () => {
  it('ok: a card that holds the standard build', () => {
    const r = hardwareReport(machines.rtx3060_32, models)
    expect(r.verdict).toBe('ok')
    expect(r.modelId).toBeTruthy()
    expect(r.gpuName).toContain('RTX 3060')
    expect(r.vramGB).toBe(12)
  })
  it('weak: 8 GB, no graphics, nothing runs', () => {
    const r = hardwareReport(machines.winLaptop8, models.filter((m) => !m.lastResort))
    expect(r.verdict).toBe('weak')
    expect(r.modelId).toBeUndefined()
  })
  it('slow: runs, but under the speed the app wants', () => {
    const r = hardwareReport(machines.cpu32, models, { minTokPerSec: 1000 })
    expect(r.verdict).toBe('slow')
    expect(r.estTokPerSec).toBeGreaterThan(0)
  })
  it('mac: unified memory, no vram number', () => {
    const r = hardwareReport(machines.m3air16, models)
    expect(r.gpuKind).toBe('unified')
    expect(r.verdict).toBe('ok')
  })
})
