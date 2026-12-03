import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, expect, test } from 'vitest'
import { setLanguage } from '../src/shared/i18n'
import { AiPicker, type AiPickerProps } from '../src/renderer/src/components/AiPicker'
import { askAiApp, previousLabel, previousLine } from '../src/renderer/src/components/aiPickerModel'

setLanguage('vi')
afterEach(() => setLanguage('vi'))
const noop = () => {}
const base = (o: Partial<AiPickerProps> = {}): AiPickerProps => ({
  mode: 'write', meetingId: 'abc123',
  ai: { chosen: 'local', auto: true, providers: [
    { provider: 'claude', hasKey: true, last4: '1234', model: 'claude-sonnet-5-5' },
    { provider: 'openai', hasKey: false, model: 'gpt-4.1' },
    { provider: 'gemini', hasKey: false, model: 'gemini-2.5-flash' }] },
  setup: { notesOnDemand: true, notesTotalBytes: 3.4e9, notesModelName: 'gemma-4-e4b-it-Q4_K_M.gguf' },
  onChoose: noop, onWrite: noop, onSaveKey: async () => ({ ok: true }), onClearKey: noop, onDownloadLocal: noop, onRemoveLocal: noop, onSetAuto: noop, ...o,
})
const html = (o?: Partial<AiPickerProps>) => renderToStaticMarkup(createElement(AiPicker, base(o)))

test('chưa tải model: hiện tên + dung lượng thật, nút Tải & dùng, 3 dịch vụ, key đã lưu chỉ 4 số cuối', () => {
  const h = html()
  expect(h).toContain('Model trên máy'); expect(h).toContain('gemma-4-e4b-it-Q4_K_M'); expect(h).toContain('Tải &amp; dùng (3.4 GB)')
  for (const n of ['Claude', 'ChatGPT', 'Gemini']) expect(h).toContain(n)
  expect(h).toContain('Key đã lưu …1234'); expect(h).toContain('Nhập key')
  expect(h).toContain('không gửi âm thanh'); expect(h).toContain('MCP')
  expect(h).toContain('data-testid="ai-write-claude"'); expect(h).not.toContain('ai-write-local')
})
test('đã tải model: có Viết tóm tắt và Xoá model; đang tải: hiện phần trăm', () => {
  const ready = html({ setup: { notesTotalBytes: 3.4e9, notesModelName: 'm.gguf' } })
  expect(ready).toContain('ai-write-local'); expect(ready).toContain('Xoá model')
  const busy = html({ setup: { notesDownloading: true, notesFraction: 0.42, notesModelName: 'm.gguf' } })
  expect(busy).toContain('Đang tải… 42%'); expect(busy).not.toContain('Xoá model')
})
test('ô nhập key: có ô key (password), ô model tuỳ chọn, nút Thử kết nối', () => {
  const h = html({ open: 'openai' })
  expect(h).toContain('type="password"'); expect(h).toContain('Tên model (tuỳ chọn)'); expect(h).toContain('Thử kết nối')
})
test('viết lại: nhắc model đã viết bản hiện tại và chọn sẵn mặc định, không có nút Viết riêng từng dòng', () => {
  const h = html({ mode: 'rewrite', previous: { writtenBy: 'claude:claude-sonnet-5-5', writtenAt: Date.now() }, ai: { ...base().ai, chosen: 'claude' } })
  expect(h).toContain('Bản hiện tại do Claude (claude-sonnet-5-5)')
  expect(h).toContain('aria-pressed="true"'); expect(h).not.toContain('ai-write-')
})
test('nhãn model cũ: 4 dạng và "không rõ" cho bản từ trước; model local đã xoá vẫn hiện tên file', () => {
  const at = new Date(2026, 11, 3, 14, 2).getTime(), tail = /14:02$/
  expect(previousLabel('claude:claude-sonnet-5-5', at)).toMatch(/^Claude \(claude-sonnet-5-5\) · .*14:02$/)
  expect(previousLabel('local:gemma-4.gguf', at)).toContain('Model trên máy (gemma-4)')
  expect(previousLabel('mcp', at)).toContain('ứng dụng AI ngoài (MCP)')
  expect(previousLabel('openai:gpt-4.1', at, true)).toMatch(/ChatGPT \(gpt-4.1\).*đã sửa tay$/)
  expect(previousLabel(undefined, undefined)).toBe('không rõ'); expect(tail.test('x 14:02')).toBe(true)
  expect(previousLine(undefined, undefined)).toBe('Không rõ bản hiện tại do AI nào viết')
})
test('tiếng Anh', () => {
  setLanguage('en')
  const h = html()
  expect(h).toContain('Model on this computer'); expect(h).toContain('Only the transcript text is sent')
})
test('câu nhờ AI ngoài gọi đúng công cụ MCP và đúng id cuộc họp', () => {
  const q = askAiApp('abc123')
  for (const w of ['abc123', 'get_transcript', 'set_summary', 'Nội dung chính', 'Việc cần làm']) expect(q).toContain(w)
})
test('key không bao giờ nằm trong HTML dù ô đang mở', () => {
  expect(html({ open: 'claude' })).not.toMatch(/sk-/)
})
