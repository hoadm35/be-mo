import { existsSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import type { Store } from './store'

export type StoredMeeting = { id: string; title: string; date: number; durationMs: number; audioBytes: number; textBytes: number }

type Deps = {
  store: Pick<Store, 'meetings' | 'segments' | 'notes'>
  dirOf: (id: string) => string
}

const AUDIO = /\.(m4a|ogg|wav|f32|mp3|mp4|webm)(\.joined|\.tmp|\.part)?$/i

/** bytes of the audio files in a meeting's folder (original/ included: it holds the exact inputs of a join) */
function audioBytesIn(dir: string): number {
  if (!existsSync(dir)) return 0
  let total = 0
  const walk = (d: string) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name)
      if (e.isDirectory()) walk(p)
      else if (AUDIO.test(e.name)) { try { total += statSync(p).size } catch { /* gone while we looked */ } }
    }
  }
  walk(dir)
  return total
}

/** Every saved meeting, newest first, with what it takes on disk. Meetings in the Trash are not listed (the store hides them) though they still hold their audio until they are purged. */
export function listStored(d: Deps): StoredMeeting[] {
  return d.store.meetings({ limit: 100_000 }).map((m) => {
    const text = d.store.segments(m.id).reduce((n, s) => n + Buffer.byteLength(s.text), 0)
    const n = d.store.notes(m.id)
    const notes = Buffer.byteLength(n.enhanced ?? '') + Buffer.byteLength(n.mine ?? '')
    return {
      id: m.id, title: m.title, date: m.startedAt,
      durationMs: m.endedAt ? Math.max(0, m.endedAt - m.startedAt) : 0,
      audioBytes: audioBytesIn(d.dirOf(m.id)), textBytes: text + notes,
    }
  }).sort((a, b) => b.date - a.date)
}

/**
 * Delete what the person picked, for good: audio, transcript and notes (deleteMeeting.ts does the removing).
 * A meeting that is recording, being transcribed or written up is left alone and returned in `busy`; so is one the
 * remover refused or failed on. One at a time, so a refusal never stops the rest.
 */
export async function deleteStored(ids: string[], d: {
  busy: (id: string) => boolean
  remove: (id: string) => Promise<string>
}): Promise<{ deleted: string[]; busy: string[] }> {
  const deleted: string[] = [], busy: string[] = []
  for (const id of new Set(ids)) {
    if (d.busy(id)) { busy.push(id); continue }
    ;(await d.remove(id) === 'deleted' ? deleted : busy).push(id)
  }
  return { deleted, busy }
}
