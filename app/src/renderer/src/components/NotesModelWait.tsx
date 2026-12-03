import { useEffect, useState, type ReactNode } from 'react'
import type { AiState, SetupState } from '../../../shared/types'
import { t } from '../../../shared/i18n'
import { notesPercent } from '../notesSetup'

/**
 * Waiting notes and answers share the first model's failure and its existing setup retry. downloading: what to show
 * instead while the first notes model is still downloading (every system reports how far it is, as percent).
 */
export function NotesModelWait({ children, downloading, onDemand }: { children: ReactNode; downloading?: (percent: string) => ReactNode; /** light mode: what to show instead while the notes model has not been downloaded */ onDemand?: (bytes?: number, name?: string) => ReactNode }) {
  const [setup, setSetup] = useState<SetupState>()
  const [ai, setAi] = useState<AiState>()
  const [retrying, setRetrying] = useState(false)
  const [retryFailed, setRetryFailed] = useState(false)
  useEffect(() => {
    const off = window.yogurt.setup.onState((s) => { setSetup(s); if (!s.notesError) setRetryFailed(false) })
    void window.yogurt.setup.state().then((s) => setSetup((current) => current ?? s))
    const offAi = window.yogurt.ai.onState(setAi)
    void window.yogurt.ai.state().then((s) => setAi((current) => current ?? s))
    return () => { off(); offAi() }
  }, [])
  const retry = async () => {
    setRetrying(true); setRetryFailed(false)
    try { await window.yogurt.setup.retry() } catch { setRetryFailed(true) }
    finally { setRetrying(false) }
  }
  // a cloud AI chosen needs no model on this computer: the notes simply wait their turn to be written
  if (onDemand && setup?.notesOnDemand && ai?.chosen === 'local') return onDemand(setup.notesTotalBytes, setup.notesModelName)
  if (ai && ai.chosen !== 'local') return children
  if (!setup?.notesError) {
    if (downloading && setup && (setup.notesFraction !== undefined || setup.notesDownloading)) return downloading(notesPercent(setup.notesFraction ?? 0))
    return children
  }
  return (
    <div data-testid="notes-model-error" role="status" className="flex flex-col items-start gap-2 text-[14px] text-muted">
      <p className="font-medium text-ink">{t("The notes model couldn't download.")}</p>
      <p>{setup.notesError}</p>
      <button data-testid="notes-model-retry" onClick={() => void retry()} disabled={retrying} className="text-action">
        {retrying ? t('Retrying…') : t('Retry download')}
      </button>
      {retryFailed && <p className="text-danger">{t("Bé Mõ couldn't restart the download.")}</p>}
    </div>
  )
}
