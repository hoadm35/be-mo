import { expect, test, vi } from 'vitest'
import { aiPickerHandlers } from '../src/renderer/src/components/AiPickerHost'

const api = () => ({
  ai: { state: vi.fn(), onState: vi.fn(), saveKey: vi.fn(async () => ({ ok: false as const, error: 'bad key' })), clearKey: vi.fn(async () => {}), choose: vi.fn(async (t: string) => (t === 'openai' ? { ok: false as const, error: 'no-key' as const } : { ok: true as const })), setAuto: vi.fn(async () => {}) },
  setup: { fetchNotes: vi.fn(async () => {}), removeLocalNotes: vi.fn(async () => 'ok' as const) },
})
const tick = () => new Promise((r) => setTimeout(r, 0))

test('Viết tóm tắt: chọn rồi mới gọi onWrite; chưa có key (choose thất bại) thì không viết', async () => {
  const a = api(), written = vi.fn()
  const h = aiPickerHandlers(a as never, 'write', written)
  h.onWrite('claude'); await tick()
  expect(a.ai.choose).toHaveBeenCalledWith('claude'); expect(written).toHaveBeenCalledTimes(1)
  h.onWrite('openai'); await tick()
  expect(written).toHaveBeenCalledTimes(1)
})
test('nhập key sai: lỗi trả về cho ô nhập, không gọi onWrite', async () => {
  const a = api(), written = vi.fn()
  const h = aiPickerHandlers(a as never, 'write', written)
  expect(await h.onSaveKey('gemini', 'k', 'm')).toEqual({ ok: false, error: 'bad key' })
  expect(a.ai.saveKey).toHaveBeenCalledWith('gemini', 'k', 'm'); expect(written).not.toHaveBeenCalled()
})
test('Tải & dùng: chọn local, tải, rồi xếp hàng viết (chỉ ở chế độ write); Xoá model gọi setup', async () => {
  const a = api(), written = vi.fn()
  aiPickerHandlers(a as never, 'write', written).onDownloadLocal(); await tick()
  expect(a.ai.choose).toHaveBeenCalledWith('local'); expect(a.setup.fetchNotes).toHaveBeenCalled(); expect(written).toHaveBeenCalledTimes(1)
  const b = api(), w2 = vi.fn()
  aiPickerHandlers(b as never, 'rewrite', w2).onDownloadLocal(); await tick()
  expect(w2).not.toHaveBeenCalled()
  expect(await aiPickerHandlers(b as never, 'settings').onRemoveLocal()).toBe('ok')
})
test('chọn mặc định / xoá key / tự viết đi thẳng tới main', async () => {
  const a = api(), h = aiPickerHandlers(a as never, 'settings')
  h.onChoose('gemini'); h.onClearKey('claude'); h.onSetAuto(true); await tick()
  expect(a.ai.choose).toHaveBeenCalledWith('gemini'); expect(a.ai.clearKey).toHaveBeenCalledWith('claude'); expect(a.ai.setAuto).toHaveBeenCalledWith(true)
})
