import type { VoicesProgress } from './voicesProgress'

/** The steps after a meeting, in order: the timeline on the meeting page shows where it is */
export type StageId = 'transcribe' | 'voices' | 'summary'
export type StageState = 'done' | 'running' | 'waiting' | 'skipped'
export type Stage = { id: StageId; state: StageState; fraction?: number }

/** A voices pass that has run this long gets a hint: skip it, or switch the beta off */
export const SLOW_HINT_MS = 3 * 60_000
export const isSlow = (elapsedMs: number): boolean => elapsedMs >= SLOW_HINT_MS

/** Time left of the voices pass from the time spent and the share done; nothing until 5% is done */
export function voicesEta(elapsedMs: number, fraction: number): number | undefined {
  if (!(fraction >= 0.05)) return undefined
  if (fraction >= 1) return 0
  return Math.max(0, Math.round(Math.max(0, elapsedMs) * (1 - fraction) / fraction))
}

export function pipelineStages(i: { transcribing: boolean; voices: VoicesProgress | undefined; voicesOn: boolean; summary: 'idle' | 'waiting' | 'writing' | 'done' }): Stage[] {
  const out: Stage[] = [{ id: 'transcribe', state: i.transcribing ? 'running' : 'done' }]
  if (i.voices || i.voicesOn) {
    const v = i.voices
    const state: StageState = i.transcribing ? 'waiting' : !v ? 'done' : v.phase === 'skipped' ? 'skipped' : v.phase === 'waiting' ? 'waiting' : 'running'
    out.push(v?.phase === 'listening' ? { id: 'voices', state, fraction: v.fraction } : { id: 'voices', state })
  }
  const voicesBusy = out.some(s => s.id === 'voices' && (s.state === 'running' || s.state === 'waiting'))
  out.push({ id: 'summary', state: i.summary === 'done' ? 'done' : i.transcribing || voicesBusy ? 'waiting' : i.summary === 'idle' ? 'waiting' : 'running' })
  return out
}
