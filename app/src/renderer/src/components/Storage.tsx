import { useCallback, useEffect, useState } from 'react'
import { language } from '../../../shared/i18n'
import type { StoredMeeting } from '../../../shared/types'
import { Modal, ModalClose } from './Modal'

/** Bé Mõ speaks Vietnamese and English only, so this screen keeps its two languages here instead of in the 32-language table */
const WORDS = {
  vi: {
    heading: 'Các cuộc họp đã lưu', hint: 'Tích chọn những bản muốn xoá. Không có gì tự động bị xoá.', none: 'Chưa có cuộc họp nào được lưu.',
    meeting: 'Cuộc họp', date: 'Ngày', length: 'Độ dài', audio: 'Âm thanh', text: 'Văn bản', min: 'phút', untitled: 'Chưa đặt tên',
    left: (n: number) => `${n} bản được giữ lại: đang ghi âm hoặc đang xử lý.`, del: (n: number) => `Xoá ${n} bản đã chọn`,
    ask: (n: number) => `Xoá ${n} cuộc họp?`, warn: 'Âm thanh, transcript và biên bản của chúng sẽ bị xoá vĩnh viễn khỏi máy này.', yes: 'Xoá', cancel: 'Huỷ',
  },
  en: {
    heading: 'Saved meetings', hint: 'Tick the ones to delete. Nothing is ever deleted on its own.', none: 'No saved meetings yet.',
    meeting: 'Meeting', date: 'Date', length: 'Length', audio: 'Audio', text: 'Text', min: 'min', untitled: 'Untitled',
    left: (n: number) => `${n} left alone: still recording or being worked on.`, del: (n: number) => `Delete ${n} selected`,
    ask: (n: number) => `Delete ${n} meetings?`, warn: 'Their audio, transcript and notes are removed from this computer for good.', yes: 'Delete', cancel: 'Cancel',
  },
}
const words = () => language().startsWith('en') ? WORDS.en : WORDS.vi

const size = (bytes: number) => bytes < 1024 ** 2 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : bytes < 1024 ** 3 ? `${(bytes / 1024 ** 2).toFixed(1)} MB` : `${(bytes / 1024 ** 3).toFixed(2)} GB`
const minutes = (ms: number) => ms ? `${Math.max(1, Math.round(ms / 60_000))} ${words().min}` : '–'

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
  const w = words()
  const total = (rows ?? []).reduce((n, x) => n + x.audioBytes + x.textBytes, 0)

  return <section data-testid="storage-list" aria-labelledby="storage-list-heading" className="settings-group">
    <h3 id="storage-list-heading" className="settings-section-heading">{w.heading}</h3>
    <p className="settings-description">{w.hint} {rows ? `${size(total)}` : ''}</p>
    {rows && !rows.length && <p className="settings-description">{w.none}</p>}
    {!!rows?.length && <table className="storage-table">
      <thead><tr><th /><th>{w.meeting}</th><th>{w.date}</th><th>{w.length}</th><th>{w.audio}</th><th>{w.text}</th></tr></thead>
      <tbody>{rows.map((x) => <tr key={x.id} data-testid={`storage-row-${x.id}`}>
        <td><input type="checkbox" aria-label={x.title || w.untitled} checked={picked.has(x.id)} onChange={() => toggle(x.id)} /></td>
        <td>{x.title || w.untitled}</td>
        <td>{new Date(x.date).toLocaleDateString()}</td>
        <td>{minutes(x.durationMs)}</td>
        <td>{size(x.audioBytes)}</td>
        <td>{size(x.textBytes)}</td>
      </tr>)}</tbody>
    </table>}
    {left > 0 && <p className="modal-error" role="alert">{w.left(left)}</p>}
    <button data-testid="storage-delete" className="workspace-button" disabled={!picked.size || busy} onClick={() => setAsking(true)}>{w.del(picked.size)}</button>
    {asking && <Modal testId="storage-confirm" role="alertdialog" title={w.ask(picked.size)}
      description={w.warn} onCancel={() => setAsking(false)} busy={busy}>
      <div className="modal-actions">
        <button data-testid="storage-yes" onClick={() => void yes()} disabled={busy} className="modal-button danger">{w.yes}</button>
        <ModalClose data-dialog-cancel disabled={busy} className="workspace-button">{w.cancel}</ModalClose>
      </div>
    </Modal>}
  </section>
}
