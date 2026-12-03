import { readFileSync, renameSync, writeFileSync } from 'node:fs'
import type { VoicesProgress } from '../../shared/voicesProgress'

/**
 * The meetings whose voices step the person skipped, in a small file in the profile (ids only): the step is not run
 * again for them by itself, and the summary does not wait for it. "Run again" takes the id out.
 */
export function skippedMeetings(file: string) {
  const ids = new Set<string>()
  try {
    const raw: unknown = JSON.parse(readFileSync(file, 'utf8'))
    if (Array.isArray(raw)) for (const id of raw) if (typeof id === 'string') ids.add(id)
  } catch { /* none skipped yet */ }
  const save = () => {
    try { writeFileSync(file + '.tmp', JSON.stringify([...ids])); renameSync(file + '.tmp', file) } catch (e) { console.warn('voices: could not note the skipped meetings', e) }
  }
  return {
    has: (id: string): boolean => ids.has(id),
    add(id: string) { if (!ids.has(id)) { ids.add(id); save() } },
    remove(id: string) { if (ids.delete(id)) save() },
    all: (): string[] => [...ids],
  }
}

/** the progress of every meeting for a window opened later: the skipped ones keep saying so */
export function withSkipped(progress: Record<string, VoicesProgress>, skipped: string[]): Record<string, VoicesProgress> {
  const out = { ...progress }
  for (const id of skipped) if (!out[id]) out[id] = { phase: 'skipped' }
  return out
}
