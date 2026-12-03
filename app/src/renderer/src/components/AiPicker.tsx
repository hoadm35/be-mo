import { useState } from 'react'
import type { AiProvider, AiState, AiTarget, SetupState } from '../../../shared/types'
import { askAiApp, gb, modelTitle, PROVIDER_NAME, previousLine, words } from './aiPickerModel'

type Setup = Pick<SetupState, 'notesOnDemand' | 'notesTotalBytes' | 'notesModelName' | 'notesDownloading' | 'notesFraction' | 'notesError'>
export type AiPickerProps = {
  /** write: each ready choice has "Write summary"; rewrite: the choices only pick, the dialog's own button writes; settings: like rewrite, no summary yet */
  mode: 'write' | 'rewrite' | 'settings'
  ai: AiState
  setup: Setup
  /** rewrite: who wrote the summary on screen */
  previous?: { writtenBy?: string; writtenAt?: number; edited?: boolean }
  /** the meeting, for the line that asks an outside AI app (MCP) to write it */
  meetingId?: string
  onChoose(t: AiTarget): void
  onWrite(t: AiTarget): void
  onSaveKey(p: AiProvider, key: string, model?: string): Promise<{ ok: true } | { ok: false; error: string }>
  onClearKey(p: AiProvider): void
  onDownloadLocal(): void
  onRemoveLocal(): Promise<'ok' | 'busy'> | void
  onSetAuto(on: boolean): void
  /** the title line; the Settings section has its own heading */
  heading?: boolean
  /** tests: start with this provider's key form open */
  open?: AiProvider
}

const PROVIDERS: AiProvider[] = ['claude', 'openai', 'gemini']
const row = 'flex flex-col gap-1.5 rounded-xl border border-line px-3 py-2.5'

export function AiPicker(p: AiPickerProps) {
  const w = words()
  const [keyFor, setKeyFor] = useState<AiProvider | undefined>(p.open)
  const [key, setKey] = useState(''), [model, setModel] = useState('')
  const [testing, setTesting] = useState(false), [error, setError] = useState<string>()
  const [confirmRemove, setConfirmRemove] = useState(false), [removeNote, setRemoveNote] = useState<string>()
  const [copied, setCopied] = useState(false)

  const downloading = !!p.setup.notesDownloading || (p.setup.notesFraction !== undefined && !p.setup.notesError)
  const localReady = !p.setup.notesOnDemand && !downloading && !p.setup.notesError
  const size = gb(p.setup.notesTotalBytes)
  const pct = `${Math.floor((p.setup.notesFraction ?? 0) * 100)}%`

  const action = (target: AiTarget) => p.mode === 'write'
    ? <button type="button" className="workspace-button primary" data-testid={`ai-write-${target}`} onClick={() => p.onWrite(target)}>{w.write}</button>
    : <button type="button" className={`workspace-button${p.ai.chosen === target ? ' primary' : ''}`} aria-pressed={p.ai.chosen === target} data-testid={`ai-use-${target}`} onClick={() => p.onChoose(target)}>{p.ai.chosen === target ? w.usedNow : w.use}</button>

  const test = async () => {
    if (!keyFor || !key.trim()) return
    setTesting(true); setError(undefined)
    const r = await p.onSaveKey(keyFor, key, model.trim() || undefined).catch((e: unknown) => ({ ok: false as const, error: e instanceof Error ? e.message : String(e) }))
    setTesting(false)
    // the key never stays in the form: saved or not, it is cleared here and kept only by the main process
    setKey('')
    if (r.ok) { setKeyFor(undefined); setModel('') } else setError(r.error)
  }

  return (
    <div data-testid="ai-picker" className="flex flex-col items-stretch gap-2 text-[14px] text-muted">
      {p.heading !== false && <p className="font-medium text-ink">{w.title}</p>}
      {p.mode === 'rewrite' && <p data-testid="ai-previous" className="text-[13px]">{previousLine(p.previous?.writtenBy, p.previous?.writtenAt, p.previous?.edited)}</p>}

      <div className={row} data-testid="ai-row-local">
        <div className="flex items-center justify-between gap-3">
          <span className="text-ink">{w.local}<span className="ms-2 text-[13px] text-muted">{modelTitle(p.setup.notesModelName)}{size ? ` · ${size}` : ''}</span></span>
          {localReady ? action('local') : downloading
            ? <span>{w.downloading(pct)}</span>
            : <button type="button" className="workspace-button" data-testid="ai-download-local" onClick={p.onDownloadLocal}>{w.download(size)}</button>}
        </div>
        {p.setup.notesError && !downloading && <p className="text-danger">{w.downloadFailed}</p>}
        {localReady && !confirmRemove && <button type="button" className="self-start text-[13px] text-action" data-testid="ai-remove-local" onClick={() => { setConfirmRemove(true); setRemoveNote(undefined) }}>{w.remove}</button>}
        {localReady && confirmRemove && <div className="flex flex-wrap items-center gap-2" data-testid="ai-remove-confirm">
          <span>{w.removeAsk(size)}</span>
          <button type="button" className="workspace-button" onClick={() => { setConfirmRemove(false); void Promise.resolve(p.onRemoveLocal()).then((r) => { if (r === 'busy') setRemoveNote(w.removeBusy) }) }}>{w.removeYes}</button>
          <button type="button" className="workspace-button" onClick={() => setConfirmRemove(false)}>{w.cancel}</button>
        </div>}
        {removeNote && <p>{removeNote}</p>}
      </div>

      {PROVIDERS.map((id) => {
        const info = p.ai.providers.find((x) => x.provider === id)
        const has = !!info?.hasKey
        return (
          <div key={id} className={row} data-testid={`ai-row-${id}`}>
            <div className="flex items-center justify-between gap-3">
              <span className="text-ink">{PROVIDER_NAME[id]}{has && <span className="ms-2 text-[13px] text-muted">{w.keySaved(info?.last4 ?? '····')} · {info?.model}</span>}</span>
              {has ? action(id) : <button type="button" className="workspace-button" data-testid={`ai-enter-key-${id}`} onClick={() => { setKeyFor(id); setKey(''); setModel(''); setError(undefined) }}>{w.enterKey}</button>}
            </div>
            {has && p.mode === 'settings' && keyFor !== id && <div className="flex gap-3 text-[13px]">
              <button type="button" className="text-action" onClick={() => { setKeyFor(id); setKey(''); setModel(''); setError(undefined) }}>{w.changeKey}</button>
              <button type="button" className="text-action" data-testid={`ai-clear-key-${id}`} onClick={() => p.onClearKey(id)}>{w.clearKey}</button>
            </div>}
            {keyFor === id && <form data-testid={`ai-key-form-${id}`} className="flex flex-col gap-2" onSubmit={(e) => { e.preventDefault(); void test() }}>
              <input type="password" autoComplete="off" spellCheck={false} aria-label={w.keyField} placeholder={w.keyField} className="summary-regenerate-input" value={key} onChange={(e) => setKey(e.target.value)} />
              <input type="text" autoComplete="off" spellCheck={false} aria-label={w.modelField} placeholder={`${w.modelField}: ${info?.model ?? ''}`} className="summary-regenerate-input" value={model} onChange={(e) => setModel(e.target.value)} />
              <div className="flex items-center gap-2">
                <button type="submit" className="workspace-button primary" disabled={testing || !key.trim()}>{testing ? w.testing : w.test}</button>
                <button type="button" className="workspace-button" onClick={() => { setKeyFor(undefined); setKey(''); setError(undefined) }}>{w.cancel}</button>
              </div>
              <p className="text-[13px]">{w.keyHint}</p>
              {error && <p role="alert" data-testid="ai-key-error" className="text-danger">{error}</p>}
            </form>}
          </div>
        )
      })}

      <label className="flex items-start gap-2 text-ink"><input type="checkbox" data-testid="ai-auto" className="mt-1" checked={p.ai.auto} onChange={(e) => p.onSetAuto(e.target.checked)} />{w.auto}</label>
      <p className="text-[13px]" data-testid="ai-privacy">{w.privacy}</p>

      {p.meetingId && <div className={row} data-testid="ai-row-mcp">
        <p className="text-ink">{w.mcpTitle}</p>
        <p>{w.mcpBody}</p>
        <button type="button" className="workspace-button self-start" onClick={() => { void navigator.clipboard.writeText(askAiApp(p.meetingId!)); setCopied(true) }}>{w.copy}</button>
        {copied && <p>{w.copied}</p>}
        <p className="text-[13px]">{w.mcpHint}</p>
      </div>}
    </div>
  )
}
