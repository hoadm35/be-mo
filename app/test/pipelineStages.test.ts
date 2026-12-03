import { expect, it } from 'vitest'
import { isSlow, pipelineStages, SLOW_HINT_MS, voicesEta } from '../src/shared/pipelineStages'

it('estimates the time left from the share done', () => {
  expect(voicesEta(60_000, 0.5)).toBe(60_000)
  expect(voicesEta(60_000, 0.04)).toBeUndefined()
  expect(voicesEta(1000, 0)).toBeUndefined()
  expect(voicesEta(1000, 1)).toBe(0)
  expect(voicesEta(-5, 0.5)).toBe(0)
})
it('calls a pass slow after three minutes', () => {
  expect(isSlow(SLOW_HINT_MS)).toBe(true)
  expect(isSlow(SLOW_HINT_MS - 1)).toBe(false)
})
const ids = (s: ReturnType<typeof pipelineStages>) => s.map(x => `${x.id}:${x.state}`)
it('shows the three steps in order while transcribing', () => {
  expect(ids(pipelineStages({ transcribing: true, voices: undefined, voicesOn: true, summary: 'idle' }))).toEqual(['transcribe:running', 'voices:waiting', 'summary:waiting'])
})
it('shows the voices step running with its share', () => {
  const s = pipelineStages({ transcribing: false, voices: { phase: 'listening', fraction: 0.5 }, voicesOn: true, summary: 'idle' })
  expect(ids(s)).toEqual(['transcribe:done', 'voices:running', 'summary:waiting'])
  expect(s[1].fraction).toBe(0.5)
})
it('a skipped voices step lets the summary run', () => {
  expect(ids(pipelineStages({ transcribing: false, voices: { phase: 'skipped' }, voicesOn: true, summary: 'writing' }))).toEqual(['transcribe:done', 'voices:skipped', 'summary:running'])
})
it('leaves the voices step out when the beta is off', () => {
  expect(ids(pipelineStages({ transcribing: false, voices: undefined, voicesOn: false, summary: 'waiting' }))).toEqual(['transcribe:done', 'summary:running'])
})
