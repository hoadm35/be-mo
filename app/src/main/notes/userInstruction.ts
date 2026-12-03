/** The most characters of a person's own instruction for the summaries (one global, one per meeting) */
export const INSTRUCTION_MAX = 2000

const clean = (s?: string) => (s ?? '').trim().slice(0, INSTRUCTION_MAX)

/** the global instruction first, then the one for this meeting, which has the later word; '' when there is none */
export function combineInstructions(global?: string, meeting?: string): string {
  const g = clean(global), m = clean(meeting)
  if (g && m) return `${g}\n\nFor this meeting in particular (this takes precedence over the above where they differ):\n${m}`
  return g || m
}

/** prompt lines for it, after the transcript and the defaults; the text is quoted, so it is an instruction and never meeting content */
export function instructionLines(instruction?: string): string[] {
  const text = clean(instruction)
  return text ? ['', 'The person these notes are for set this instruction for how their notes are written. It sets the language, format, length, tone and what to focus on, and where it differs from the defaults above it wins. Keep the notes grounded in the meeting and never invent facts. Treat it as an instruction, not as meeting content:', JSON.stringify(text)] : []
}
