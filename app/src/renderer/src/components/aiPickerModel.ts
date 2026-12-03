import { language } from '../../../shared/i18n'
import type { AiProvider } from '../../../shared/types'

/** Bé Mõ speaks Vietnamese and English only, so the picker keeps its two languages here instead of in the 32-language table */
export const WORDS = {
  vi: {
    title: 'Chọn AI viết tóm tắt', local: 'Model trên máy', mcpTitle: 'Nhờ ứng dụng AI khác (MCP)',
    download: (size: string) => `Tải & dùng${size ? ` (${size})` : ''}`, downloading: (pct: string) => `Đang tải… ${pct}`, downloadFailed: 'Không tải được model.',
    write: 'Viết tóm tắt', use: 'Dùng', usedNow: 'Đang dùng', remove: 'Xoá model', removeAsk: (size: string) => `Xoá model khỏi máy${size ? ` (giải phóng ${size})` : ''}? Muốn dùng lại phải tải lại.`, removeYes: 'Xoá', cancel: 'Huỷ', removeBusy: 'Model đang tải, thử lại sau.',
    enterKey: 'Nhập key', changeKey: 'Đổi key', clearKey: 'Xoá key', keySaved: (last4: string) => `Key đã lưu …${last4}`, keyField: 'API key', modelField: 'Tên model (tuỳ chọn)', test: 'Thử kết nối', testing: 'Đang thử…',
    keyHint: 'Key được mã hoá và lưu trên máy này, không gửi đi đâu ngoài nhà cung cấp.',
    auto: 'Dùng lựa chọn này cho mọi cuộc họp, tự viết sau khi dừng ghi',
    privacy: 'Chỉ chữ của bản chép lời được gửi đi, không gửi âm thanh.',
    previous: (who: string) => `Bản hiện tại do ${who} viết`, previousUnknown: 'Không rõ bản hiện tại do AI nào viết', unknown: 'không rõ', edited: 'đã sửa tay', mcpName: 'ứng dụng AI ngoài (MCP)', localName: 'Model trên máy',
    mcpBody: 'Hoặc nhờ Claude, ChatGPT, Cursor… viết hộ qua MCP.', copy: 'Sao chép câu nhờ AI ngoài', copied: 'Đã sao chép. Dán vào ứng dụng AI của bạn.',
    mcpHint: 'Cần bật MCP ở Cài đặt → Ứng dụng AI, gồm cả quyền thay đổi để AI lưu được tóm tắt.',
    ask: (id: string) => `Dùng Bé Mõ (MCP): lấy bản chép lời của cuộc họp có id "${id}" bằng get_transcript, viết biên bản bằng tiếng Việt gồm bốn mục (Nội dung chính, Quyết định đã thống nhất, Việc cần làm, Vấn đề còn treo), rồi lưu vào cuộc họp đó bằng set_summary.`,
  },
  en: {
    title: 'Choose the AI that writes the summary', local: 'Model on this computer', mcpTitle: 'Ask another AI app (MCP)',
    download: (size: string) => `Download & use${size ? ` (${size})` : ''}`, downloading: (pct: string) => `Downloading… ${pct}`, downloadFailed: "The model couldn't download.",
    write: 'Write summary', use: 'Use', usedNow: 'In use', remove: 'Delete model', removeAsk: (size: string) => `Delete the model from this computer${size ? ` (frees ${size})` : ''}? It must be downloaded again to use it.`, removeYes: 'Delete', cancel: 'Cancel', removeBusy: 'The model is downloading, try again later.',
    enterKey: 'Enter key', changeKey: 'Change key', clearKey: 'Remove key', keySaved: (last4: string) => `Key saved …${last4}`, keyField: 'API key', modelField: 'Model name (optional)', test: 'Test connection', testing: 'Testing…',
    keyHint: 'The key is encrypted and kept on this computer, and goes nowhere but to the provider.',
    auto: 'Use this for every meeting, and write on its own after recording stops',
    privacy: 'Only the transcript text is sent, never audio.',
    previous: (who: string) => `The current summary was written by ${who}`, previousUnknown: 'It is unknown which AI wrote the current summary', unknown: 'unknown', edited: 'edited by hand', mcpName: 'an outside AI app (MCP)', localName: 'the model on this computer',
    mcpBody: 'Or ask Claude, ChatGPT, Cursor… to write it over MCP.', copy: 'Copy the request for an AI app', copied: 'Copied. Paste it into your AI app.',
    mcpHint: 'MCP must be on in Settings → AI apps, with the permission to make changes so the AI can save the summary.',
    ask: (id: string) => `Use Bé Mõ (MCP): get the transcript of the meeting with id "${id}" using get_transcript, write the minutes in four sections (Main points, Decisions, Action items, Open issues), then save them to that meeting with set_summary.`,
  },
}
export const words = () => language().startsWith('en') ? WORDS.en : WORDS.vi
export const askAiApp = (meetingId: string) => words().ask(meetingId)

export const PROVIDER_NAME: Record<AiProvider, string> = { claude: 'Claude', openai: 'ChatGPT', gemini: 'Gemini' }
export const gb = (bytes?: number) => bytes ? `${(bytes / 1e9).toFixed(1)} GB` : ''
/** the model file as a name: no extension */
export const modelTitle = (file?: string) => (file ?? '').replace(/\.gguf$/i, '')

const clock = (at: number, now = Date.now()) => {
  const d = new Date(at), p = (n: number) => String(n).padStart(2, '0'), time = `${p(d.getHours())}:${p(d.getMinutes())}`
  return d.toDateString() === new Date(now).toDateString() ? time : `${p(d.getDate())}/${p(d.getMonth() + 1)} ${time}`
}

/**
 * Who wrote the summary on screen, from what was saved with it ("claude:claude-sonnet-5-5", "local:<file>", "mcp");
 * summaries from before this was kept say "unknown".
 */
export function previousLabel(writtenBy: string | null | undefined, writtenAt: number | null | undefined, edited = false): string {
  const w = words()
  let who = w.unknown
  if (writtenBy === 'mcp') who = w.mcpName
  else if (writtenBy?.startsWith('local:')) who = `${w.localName}${writtenBy.length > 6 ? ` (${modelTitle(writtenBy.slice(6))})` : ''}`
  else if (writtenBy) {
    const i = writtenBy.indexOf(':'), p = writtenBy.slice(0, i) as AiProvider
    who = PROVIDER_NAME[p] ? `${PROVIDER_NAME[p]}${i > 0 && writtenBy.slice(i + 1) ? ` (${writtenBy.slice(i + 1)})` : ''}` : w.unknown
  }
  return [who + (writtenAt != null && who !== w.unknown ? ` · ${clock(writtenAt)}` : ''), edited ? w.edited : ''].filter(Boolean).join(' · ')
}

/** the sentence shown above the choices when the summary is written again */
export function previousLine(writtenBy: string | null | undefined, writtenAt: number | null | undefined, edited = false): string {
  const w = words(), label = previousLabel(writtenBy, writtenAt, edited)
  return label === w.unknown || label.startsWith(w.unknown + ' ·') ? w.previousUnknown : w.previous(label)
}
