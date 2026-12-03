/** A transcript as WebVTT (the .vtt other tools read): one cue per line spoken, the speaker as a <v Name> voice tag */
type Line = { track: 'me' | 'them'; startMs: number; endMs: number; text: string; speaker?: string | null; hidden?: boolean }

const pad = (n: number, w = 2) => String(n).padStart(w, '0')
export function vttTime(ms: number): string {
  const t = Math.max(0, Math.floor(ms))
  return `${pad(Math.floor(t / 3_600_000))}:${pad(Math.floor(t / 60_000) % 60)}:${pad(Math.floor(t / 1000) % 60)}.${pad(t % 1000, 3)}`
}
/** the cue text may not hold markup characters or a blank line (it would end the cue) */
const cueText = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').split(/\r?\n/).map((l) => l.trim()).filter(Boolean).join('\n')

export function toVtt(segments: Line[], me: string): string {
  const cues = segments
    .filter((s) => !s.hidden && s.text.trim())
    .sort((a, b) => a.startMs - b.startMs)
    .map((s) => {
      const who = (s.speaker?.trim() || (s.track === 'me' ? me.trim() || 'You' : 'Them')).replace(/[<>&\n]/g, ' ')
      return `${vttTime(s.startMs)} --> ${vttTime(Math.max(s.startMs, s.endMs))}\n<v ${who}>${cueText(s.text)}`
    })
  return ['WEBVTT', ...cues].join('\n\n') + '\n'
}
