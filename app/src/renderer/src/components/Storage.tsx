import { useCallback, useEffect, useState } from 'react'
import { t } from '../../../shared/i18n'
import type { StoredMeeting } from '../../../shared/types'
import { Modal, ModalClose } from './Modal'

const size = (bytes: number) => bytes < 1024 ** 2 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : bytes < 1024 ** 3 ? `${(bytes / 1024 ** 2).toFixed(1)} MB` : `${(bytes / 1024 ** 3).toFixed(2)} GB`
const minutes = (ms: number) => ms ? `${Math.max(1, Math.round(ms / 60_000))} ${t('min')}` : '–'

/** Settings → Storage: every saved meeting and what it takes; the person ticks and deletes. Nothing here is automatic, and there is no "delete all". */
export function Storage() {
  const [rows, setRows] = useState<StoredMeeting[] | null>(null)
  const [picked, setPicked] = useState<Set<string>>(new Set())
  const [asking, setAsking] = useState(false)
  const [busy, setBusy] = useState(false)
  const [left, setLeft] = useState(0)

  const load = useCallback(async () => {
    const xs = await window.yogurt.meetings.stored()
    setRows(xs)
    setPicked((p) => new Set([...p].filter((id) => xs.some((x) => x.id === id))))
  }, [])
  useEffect(() => { void load().catch(() => setRows([])) }, [load])

  const toggle = (id: string) => setPicked((p) => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n })
  const yes = async () => {
    setBusy(true)
    try {
      const r = await window.yogurt.meetings.deleteStored([...picked])
      setLeft(r.busy.length)
      setPicked(new Set(r.busy))
      await load()
    } finally { setBusy(false); setAsking(false) }
  }
  const total = (rows ?? []).reduce((n, x) => n + x.audioBytes + x.textBytes, 0)

  return <section data-testid="storage-list" aria-labelledby="storage-list-heading" className="settings-group">
    <h3 id="storage-list-heading" className="settings-section-heading">{t('Saved meetings')}</h3>
    <p className="settings-description">{t('Tick the ones to delete. Nothing is ever deleted on its own.')} {rows ? `${size(total)}` : ''}</p>
    {rows && !rows.length && <p className="settings-description">{t('No saved meetings yet.')}</p>}
    {!!rows?.length && <table className="storage-table">
      <thead><tr><th /><th>{t('Meeting')}</th><th>{t('Date')}</th><th>{t('Length')}</th><th>{t('Audio')}</th><th>{t('Text')}</th></tr></thead>
      <tbody>{rows.map((x) => <tr key={x.id} data-testid={`storage-row-${x.id}`}>
        <td><input type="checkbox" aria-label={x.title || t('Untitled')} checked={picked.has(x.id)} onChange={() => toggle(x.id)} /></td>
        <td>{x.title || t('Untitled')}</td>
        <td>{new Date(x.date).toLocaleDateString()}</td>
        <td>{minutes(x.durationMs)}</td>
        <td>{size(x.audioBytes)}</td>
        <td>{size(x.textBytes)}</td>
      </tr>)}</tbody>
    </table>}
    {left > 0 && <p className="modal-error" role="alert">{t('{count} left alone: still recording or being worked on.', { count: left })}</p>}
    <button data-testid="storage-delete" className="workspace-button" disabled={!picked.size || busy} onClick={() => setAsking(true)}>{t('Delete {count} selected', { count: picked.size })}</button>
    {asking && <Modal testId="storage-confirm" role="alertdialog" title={t('Delete {count} meetings?', { count: picked.size })}
      description={t('Their audio, transcript and notes are removed from this computer for good.')} onCancel={() => setAsking(false)} busy={busy}>
      <div className="modal-actions">
        <button data-testid="storage-yes" onClick={() => void yes()} disabled={busy} className="modal-button danger">{t('Delete')}</button>
        <ModalClose data-dialog-cancel disabled={busy} className="workspace-button">{t('Cancel')}</ModalClose>
      </div>
    </Modal>}
  </section>
}
