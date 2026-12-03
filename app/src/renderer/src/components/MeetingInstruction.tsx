import { useEffect, useState } from 'react'
import { instructionWords } from './instructionWords'

/** This meeting's own summary instruction: loaded when the dialog opens, saved when the field loses focus (before the rewrite starts) */
export function MeetingInstruction({ meetingId, active }: { meetingId: string; active: boolean }) {
  const w = instructionWords()
  const [text, setText] = useState(''), [saved, setSaved] = useState('')
  useEffect(() => { if (active) void window.yogurt.instructions.get(meetingId).then((r) => { setText(r.meeting); setSaved(r.meeting) }, () => {}) }, [active, meetingId])
  const save = () => { if (text.trim() !== saved.trim()) void window.yogurt.instructions.setMeeting(meetingId, text).then(() => setSaved(text)) }
  return <label className="mt-2 flex flex-col gap-1 text-[13px] text-muted">{w.meetingLabel}
    <textarea data-testid="note-instruction" rows={3} maxLength={2000} value={text} placeholder={w.meetingPlaceholder}
      onChange={(e) => setText(e.target.value)} onBlur={save} className="summary-regenerate-input summary-text-area" style={{ minHeight: 80 }} />
  </label>
}
