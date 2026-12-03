import { useLayoutEffect, useState, type ReactNode } from 'react'
import { MeetingRegenerate } from './MeetingRegenerate'
import { X } from './Icons'
import { REWRITE_NOTE_MAX } from '../../../shared/rewriteNote'
import { t } from '../../../shared/i18n'

export function RegenerateForm({ meetingId, active, edited, disabled, hasSummary, onClose, onSubmit, picker }: {
  /** which AI writes it (the note's picker); the dialog's own button writes with the one picked */
  picker?: ReactNode
  meetingId?: string
  hasSummary: boolean; active: boolean; edited: boolean; disabled: boolean; onClose: () => void; onSubmit: (note: string) => void
}) {
  if (meetingId) return <MeetingRegenerate meetingId={meetingId} picker={picker} active={active} hasSummary={hasSummary} edited={edited} disabled={disabled} onClose={onClose} onSubmit={onSubmit} />
  const [note, setNote] = useState('')
  useLayoutEffect(() => { if (active) setNote('') }, [active])
  const action = hasSummary ? t('Regenerate summary') : t('Generate summary')
  return <form onSubmit={(e) => { e.preventDefault(); if (!disabled) onSubmit(note.trim()) }}>
    <div className="summary-regenerate-heading"><span>{action}</span>
      <button type="button" className="ghost-btn workspace-icon" aria-label={t('Close')} onClick={onClose}><X size={14} aria-hidden="true" /></button>
    </div>
    {picker && <div className="mb-3" data-testid="note-regenerate-picker">{picker}</div>}
    <input autoFocus data-testid="note-regenerate-input" className="summary-regenerate-input" aria-label={t('Note for the summary')}
      placeholder={t('Add a note, like shorter or in Spanish')} maxLength={REWRITE_NOTE_MAX} value={note}
      onChange={(e) => setNote(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && e.nativeEvent.isComposing) e.preventDefault() }} />
    {edited && <p id="note-rewrite-description" data-testid="note-confirm" className="summary-regenerate-warning">{t('Your edits to the summary will be replaced.')}</p>}
    <div className="summary-regenerate-actions"><button data-testid="note-write-again-confirm" type="submit" disabled={disabled} className="workspace-button primary">{hasSummary ? t('Regenerate') : t('Generate summary')}</button></div>
  </form>
}
