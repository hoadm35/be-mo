import { describe, expect, it } from 'vitest'
import { hardwareAdvice } from '../src/renderer/src/components/hardwareCardModel'
import type { HardwareInfo } from '../src/shared/types'

const base: HardwareInfo = { ramGB: 16, gpuKind: 'discrete', gpuName: 'RTX', vramGB: 8, verdict: 'ok', device: 'gpu', estTokPerSec: 40, gpuSetting: 'auto' }
describe('hardwareAdvice', () => {
  it('ok: no key nudge', () => expect(hardwareAdvice(base).suggestKey).toBe(false))
  it('slow and weak point at an API key', () => {
    expect(hardwareAdvice({ ...base, verdict: 'slow' }).suggestKey).toBe(true)
    expect(hardwareAdvice({ ...base, verdict: 'weak' }).suggestKey).toBe(true)
  })
  it('processor-only on a PC nudges too, a Mac does not', () => {
    expect(hardwareAdvice({ ...base, device: 'cpu' }).suggestKey).toBe(true)
    expect(hardwareAdvice({ ...base, device: 'cpu', gpuKind: 'unified' }).suggestKey).toBe(false)
  })
})
