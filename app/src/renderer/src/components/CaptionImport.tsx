import { language } from '../../../shared/i18n'
import { toasts } from './TrashToast'

/** Bé Mõ speaks Vietnamese and English only, so these words stay here instead of in the 32-language table */
const WORDS = {
  vi: { menu: 'Nhập bản chép lời (.vtt, .srt)', type: 'Chỉ nhận tệp .vtt hoặc .srt.', empty: 'Không thấy dòng thoại nào trong tệp này.', big: 'Tệp quá lớn để nhập.', fail: 'Bé Mõ không đọc được tệp này.' },
  en: { menu: 'Import a transcript (.vtt, .srt)', type: 'Only .vtt or .srt files.', empty: 'No spoken lines found in this file.', big: 'This file is too large to import.', fail: "Bé Mõ couldn't read this file." },
}
export const captionWords = () => language().startsWith('en') ? WORDS.en : WORDS.vi

/** Picks a subtitle file and opens the meeting made from it */
export async function importCaptions(onCreated?: (id: string) => void) {
  const w = captionWords()
  try {
    const r = await window.yogurt.captions.import()
    if (!r) return
    if ('error' in r) toasts.add({ title: w[r.error] })
    else onCreated?.(r.id)
  } catch { toasts.add({ title: w.fail }) }
}
