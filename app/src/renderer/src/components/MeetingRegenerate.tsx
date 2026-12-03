import { useEffect, useLayoutEffect, useState, type ReactNode } from 'react'
import { language } from '../../../shared/i18n'
import { REWRITE_NOTE_MAX } from '../../../shared/rewriteNote'
import { PROVIDER_NAME, modelTitle } from './aiPickerModel'
import { X } from './Icons'
import type { AiState } from '../../../shared/types'

/** Bé Mõ speaks Vietnamese and English only, so this panel keeps its two languages here instead of in the 32-language table */
const WORDS = {
  vi: {
    write: 'Viết tóm tắt', again: 'Tạo lại tóm tắt', close: 'Đóng', ai: 'AI viết', change: 'Đổi', fold: 'Thu gọn', local: 'Model trên máy',
    label: 'Yêu cầu cho bản tóm tắt này', placeholder: 'Ví dụ: Chỉ cần danh sách việc cần làm. Hoặc: ngắn hơn, bằng tiếng Anh.',
    remember: 'Nhớ cho cuộc họp này', rememberHint: 'Dùng cho mọi lần tạo lại của cuộc họp này, ưu tiên hơn chỉ dẫn chung trong Cài đặt.',
    once: 'Chỉ dùng cho lần này.', keeps: 'Chỉ dẫn đã lưu của cuộc họp vẫn áp dụng.', edits: 'Chỗ bạn đã sửa tay sẽ bị thay thế.', go: 'Tạo lại', make: 'Viết tóm tắt',
  },
  en: {
    write: 'Write summary', again: 'Regenerate summary', close: 'Close', ai: 'Written by', change: 'Change', fold: 'Hide', local: 'Model on this computer',
    label: 'Request for this summary', placeholder: 'For example: Only the action items. Or: shorter, in Spanish.',
    remember: 'Remember for this meeting', rememberHint: 'Used every time this meeting is regenerated, and wins over the general instruction in Settings.',
    once: 'Used this time only.', keeps: "This meeting's saved instruction still applies.", edits: 'Your edits to the summary will be replaced.', go: 'Regenerate', make: 'Write summary',
  },
}
const words = () => (language().startsWith('en') ? WORDS.en : WORDS.vi)

/** which AI the summary will be written with, in a few words */
export function aiName(s: AiState | undefined, localName?: string): string {
  const w = words()
  if (!s) return ''
  return s.chosen === 'local' ? `${w.local}${localName ? ` (${modelTitle(localName)})` : ''}` : PROVIDER_NAME[s.chosen]
}

/** what a press of the button does: remembered text is saved for the meeting (when it changed) and the note stays empty; a one-time text goes as the note */
export function regenerateAction(remember: boolean, text: string, saved: string): { save?: string; note: string } {
  if (remember) return text.trim() !== saved.trim() ? { save: text, note: '' } : { note: '' }
  return { note: text.trim().slice(0, REWRITE_NOTE_MAX) }
}

/**
 * Regenerate dialog: one line saying which AI writes it (Change opens the whole picker), one request box (kept for this
 * meeting or used once), and the button at the bottom where it stays in view.
 */
export function MeetingRegenerate({ meetingId, active, edited, disabled, hasSummary, onClose, onSubmit, picker }: {
  picker?: ReactNode; meetingId: string
  hasSummary: boolean; active: boolean; edited: boolean; disabled: boolean; onClose: () => void; onSubmit: (note: string) => void
}) {
  const w = words()
  const [ai, setAi] = useState<AiState>(), [localName, setLocalName] = useState<string>()
  const [pickerOpen, setPickerOpen] = useState(false)
  const [text, setText] = useState(''), [saved, setSaved] = useState(''), [stash, setStash] = useState('')
  const [remember, setRemember] = useState(true)
  useEffect(() => {
    const off = window.yogurt.ai.onState(setAi)
    void window.yogurt.ai.state().then((s) => setAi((cur) => cur ?? s), () => {})
    void window.yogurt.setup.state().then((s) => setLocalName((s as { notesModelName?: string }).notesModelName), () => {})
    return off
  }, [])
  useLayoutEffect(() => { if (active) { setPickerOpen(false); setRemember(true); setStash('') } }, [active])
  useEffect(() => { if (active) void window.yogurt.instructions.get(meetingId).then((r) => { setText(r.meeting); setSaved(r.meeting) }, () => {}) }, [active, meetingId])
  const toggle = (on: boolean) => {
    setRemember(on)
    // off: the box is for this time only, so it starts empty; on again brings back what was there
    if (!on) { setStash(text); setText('') } else { setText(stash); setStash('') }
  }
  const submit = async () => {
    if (disabled) return
    const a = regenerateAction(remember, text, saved)
    if (a.save !== undefined) await window.yogurt.instructions.setMeeting(meetingId, a.save).catch(() => {})
    onSubmit(a.note)
  }
  const action = hasSummary ? w.again : w.write
  return <form className="flex max-h-[80vh] flex-col" onSubmit={(e) => { e.preventDefault(); void submit() }}>
    <div className="summary-regenerate-heading"><span>{action}</span>
      <button type="button" className="ghost-btn workspace-icon" aria-label={w.close} onClick={onClose}><X size={14} aria-hidden="true" /></button>
    </div>
    <div className="min-h-0 flex-1 overflow-y-auto pe-1">
      <div className="flex items-center justify-between gap-3 text-[14px]" data-testid="note-regenerate-ai">
        <span className="text-muted">{w.ai} <span className="text-ink">{aiName(ai, localName)}</span></span>
        {picker && <button type="button" className="workspace-button" aria-expanded={pickerOpen} onClick={() => setPickerOpen((o) => !o)}>{pickerOpen ? w.fold : w.change}</button>}
      </div>
      {picker && pickerOpen && <div className="mt-3" data-testid="note-regenerate-picker">{picker}</div>}
      <label className="mt-4 flex flex-col gap-1.5 text-[13px] text-muted">{w.label}
        <textarea autoFocus data-testid="note-instruction" rows={4} maxLength={remember ? 2000 : REWRITE_NOTE_MAX} value={text} placeholder={w.placeholder}
          onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && e.nativeEvent.isComposing) e.preventDefault() }}
          className="summary-regenerate-input summary-text-area" style={{ minHeight: 96 }} />
      </label>
      <label className="mt-2 flex items-start gap-2 text-[13px] text-muted">
        <input type="checkbox" data-testid="note-remember" checked={remember} onChange={(e) => toggle(e.target.checked)} className="mt-0.5" />
        <span><span className="text-ink">{w.remember}</span> · {remember ? w.rememberHint : `${w.once}${saved.trim() ? ` ${w.keeps}` : ''}`}</span>
      </label>
      {edited && <p id="note-rewrite-description" data-testid="note-confirm" className="summary-regenerate-warning">{w.edits}</p>}
    </div>
    <div className="summary-regenerate-actions"><button data-testid="note-write-again-confirm" type="submit" disabled={disabled} className="workspace-button primary">{hasSummary ? w.go : w.make}</button></div>
  </form>
}
