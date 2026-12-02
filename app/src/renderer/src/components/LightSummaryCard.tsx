import { useState } from 'react'
import { language } from '../../../shared/i18n'

/** Bé Mõ speaks Vietnamese and English only, so this card keeps its two languages here instead of in the 32-language table */
const WORDS = {
  vi: {
    title: 'Chưa có model tóm tắt trên máy này',
    body: 'Để máy nhẹ và không tốn GPU, Bé Mõ chưa tải AI viết tóm tắt. Bạn có thể nhờ một ứng dụng AI khác (Claude, ChatGPT, Cursor…) viết hộ qua MCP, hoặc tải model về máy.',
    copy: 'Sao chép câu nhờ AI ngoài', copied: 'Đã sao chép. Dán vào ứng dụng AI của bạn.',
    hint: 'Cần bật MCP ở Cài đặt → Ứng dụng AI, gồm cả quyền thay đổi để AI lưu được tóm tắt.',
    download: (size: string) => `Tải model tóm tắt${size ? ` (${size})` : ''}`, starting: 'Đang bắt đầu tải…',
    ask: (id: string) => `Dùng Bé Mõ (MCP): lấy bản chép lời của cuộc họp có id "${id}" bằng get_transcript, viết biên bản bằng tiếng Việt gồm bốn mục (Nội dung chính, Quyết định đã thống nhất, Việc cần làm, Vấn đề còn treo), rồi lưu vào cuộc họp đó bằng set_summary.`,
  },
  en: {
    title: 'No summary model on this computer',
    body: "To keep this computer light and off the GPU, Bé Mõ has not downloaded the AI that writes summaries. Another AI app (Claude, ChatGPT, Cursor…) can write it over MCP, or you can download the model.",
    copy: 'Copy the request for an AI app', copied: 'Copied. Paste it into your AI app.',
    hint: 'MCP must be on in Settings → AI apps, with the permission to make changes so the AI can save the summary.',
    download: (size: string) => `Download the summary model${size ? ` (${size})` : ''}`, starting: 'Starting the download…',
    ask: (id: string) => `Use Bé Mõ (MCP): get the transcript of the meeting with id "${id}" using get_transcript, write the minutes in four sections (Main points, Decisions, Action items, Open issues), then save them to that meeting with set_summary.`,
  },
}
const words = () => language().startsWith('en') ? WORDS.en : WORDS.vi

export const askAiApp = (meetingId: string) => words().ask(meetingId)
const gb = (bytes?: number) => bytes ? `${(bytes / 1e9).toFixed(1)} GB` : ''

/** Light mode: shown where the summary would be while the notes model has not been downloaded */
export function LightSummaryCard({ meetingId, bytes }: { meetingId: string; bytes?: number }) {
  const w = words()
  const [done, setDone] = useState<'copied' | 'starting'>()
  return (
    <div data-testid="light-summary" role="status" className="flex flex-col items-start gap-3 text-[14px] text-muted">
      <p className="font-medium text-ink">{w.title}</p>
      <p>{w.body}</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="workspace-button primary" onClick={() => { void navigator.clipboard.writeText(askAiApp(meetingId)); setDone('copied') }}>{w.copy}</button>
        <button type="button" className="workspace-button" onClick={() => { setDone('starting'); void window.yogurt.setup.fetchNotes() }}>{w.download(gb(bytes))}</button>
      </div>
      {done && <p>{done === 'copied' ? w.copied : w.starting}</p>}
      <p className="text-[13px]">{w.hint}</p>
    </div>
  )
}
