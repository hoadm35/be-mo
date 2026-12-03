import { useEffect, useState } from 'react'
import type { AiProvider, AiState, AiTarget, NoteView, SetupState, YogurtApi } from '../../../shared/types'
import { AiPicker } from './AiPicker'

type Api = Pick<YogurtApi, 'ai'> & { setup: Pick<YogurtApi['setup'], 'fetchNotes' | 'removeLocalNotes'> }
/** what each choice does: a pick is saved (main/aiProvider.ts); "write" picks then asks the note to be written; "download" picks local, fetches, and (write mode) queues the write */
export function aiPickerHandlers(api: Api, mode: 'write' | 'rewrite' | 'settings', onWrite?: () => void) {
  return {
    onChoose: (t: AiTarget) => { void api.ai.choose(t) },
    onWrite: (t: AiTarget) => { void api.ai.choose(t).then((r) => { if (r.ok) onWrite?.() }) },
    onSaveKey: (p: AiProvider, key: string, model?: string) => api.ai.saveKey(p, key, model),
    onClearKey: (p: AiProvider) => { void api.ai.clearKey(p) },
    onDownloadLocal: () => { void api.ai.choose('local').then(() => api.setup.fetchNotes()).then(() => { if (mode === 'write') onWrite?.() }) },
    onRemoveLocal: () => api.setup.removeLocalNotes(),
    onSetAuto: (on: boolean) => { void api.ai.setAuto(on) },
  }
}

/**
 * The AI choices wired to the app: what is saved (main/aiProvider.ts) and what is on this computer (setup).
 * Until both have answered, `fallback` stands in (the plain "write the summary" button).
 */
export function AiPickerHost({ meetingId, heading, mode, notes, onWrite, fallback }: {
  meetingId?: string; heading?: boolean; mode: 'write' | 'rewrite' | 'settings'
  notes?: Pick<NoteView, 'writtenBy' | 'writtenAt' | 'edited'>
  /** a choice that writes now was made (write mode) */
  onWrite?: () => void
  fallback?: React.ReactNode
}) {
  const [ai, setAi] = useState<AiState>()
  const [setup, setSetup] = useState<SetupState>()
  useEffect(() => {
    const offAi = window.yogurt.ai.onState(setAi), offSetup = window.yogurt.setup.onState(setSetup)
    void window.yogurt.ai.state().then((s) => setAi((cur) => cur ?? s))
    void window.yogurt.setup.state().then((s) => setSetup((cur) => cur ?? s))
    return () => { offAi(); offSetup() }
  }, [])
  if (!ai || !setup) return <>{fallback ?? null}</>
  return <AiPicker
    mode={mode} heading={heading} ai={ai} setup={setup} meetingId={meetingId}
    {...(notes ? { previous: { writtenBy: notes.writtenBy, writtenAt: notes.writtenAt, edited: notes.edited } } : {})}
    {...aiPickerHandlers(window.yogurt, mode, onWrite)}
  />
}
