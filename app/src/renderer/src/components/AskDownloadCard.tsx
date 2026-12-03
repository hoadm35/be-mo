import { useState } from 'react'
import { language } from '../../../shared/i18n'
import { gb, modelTitle } from './aiPickerModel'

/** Bé Mõ speaks Vietnamese and English only, so this card keeps its two languages here instead of in the 32-language table */
const WORDS = {
  vi: {
    title: 'Hỏi cần AI chạy trên máy này',
    body: (model: string, size: string) => `Để trả lời, Bé Mõ cần tải model ${model}${size ? ` (${size})` : ''} về máy. Tốc độ trả lời phụ thuộc cấu hình máy tính của bạn (chip hoặc GPU, dung lượng RAM): máy yếu, hoặc đang ghi âm cùng lúc, sẽ trả lời chậm hơn nhiều.`,
    download: (size: string) => `Tải model${size ? ` (${size})` : ''} và trả lời`, downloadOnly: (size: string) => `Tải model${size ? ` (${size})` : ''}`, cancel: 'Huỷ câu hỏi', starting: 'Đang bắt đầu tải…',
  },
  en: {
    title: 'Ask needs the AI on this computer',
    body: (model: string, size: string) => `To answer, Bé Mõ must download the ${model} model${size ? ` (${size})` : ''} to this computer. How fast it answers depends on your computer (chip or GPU, RAM): a weaker machine, or one that is recording at the same time, answers much more slowly.`,
    download: (size: string) => `Download the model${size ? ` (${size})` : ''} and answer`, downloadOnly: (size: string) => `Download the model${size ? ` (${size})` : ''}`, cancel: 'Cancel question', starting: 'Starting the download…',
  },
}
const words = () => language().startsWith('en') ? WORDS.en : WORDS.vi

/** Light mode: a question is waiting and the notes model (Gemma 4) is not on this computer yet: ask before downloading it */
export function AskDownloadCard({ bytes, name, onCancel }: { bytes?: number; name?: string; onCancel?: () => void }) {
  const w = words()
  const [starting, setStarting] = useState(false)
  const size = gb(bytes)
  return (
    <div data-testid="ask-download" role="status" className="flex flex-col items-start gap-3 text-sm text-muted">
      <p className="font-medium text-ink">{w.title}</p>
      <p>{w.body(modelTitle(name) || 'Gemma 4', size)}</p>
      {starting ? <p>{w.starting}</p> : <div className="flex flex-wrap gap-2">
        <button type="button" className="workspace-button primary" data-testid="ask-download-start" onClick={() => { setStarting(true); void window.yogurt.setup.fetchNotes() }}>{onCancel ? w.download(size) : w.downloadOnly(size)}</button>
        {onCancel && <button type="button" className="workspace-button" data-testid="ask-download-cancel" onClick={onCancel}>{w.cancel}</button>}
      </div>}
    </div>
  )
}
