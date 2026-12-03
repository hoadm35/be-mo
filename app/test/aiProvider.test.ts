import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createAiProvider } from '../src/main/aiProvider'
import { loadSettings } from '../src/main/settings'

let dir: string, file: string
beforeEach(() => { dir = mkdtempSync(join(tmpdir(), 'ai-')); file = join(dir, 'settings.json') })
afterEach(() => rmSync(dir, { recursive: true, force: true }))
const res = (status: number, body: unknown) => ({ ok: status < 400, status, text: async () => JSON.stringify(body) }) as unknown as Response
const good = vi.fn(async () => res(200, { content: [{ type: 'text', text: 'pong' }], choices: [{ message: { content: 'pong' } }], candidates: [{ content: { parts: [{ text: 'pong' }] } }] }))
const make = (fetchFn = good) => { const changed = vi.fn(); return { changed, ai: createAiProvider({ file, seal: (s) => 'sealed:' + s.split('').reverse().join(''), open: (s) => s.slice(7).split('').reverse().join(''), fetchFn: fetchFn as never, changed }) } }

test('ban đầu: local, 3 nhà cung cấp chưa có key, tự viết bật (mặc định after-call)', () => {
  const { ai } = make()
  const s = ai.state()
  expect(s.chosen).toBe('local'); expect(s.auto).toBe(true)
  expect(s.providers.map((p) => [p.provider, p.hasKey])).toEqual([['claude', false], ['openai', false], ['gemini', false]])
})
test('saveKey thành công: chọn nhà cung cấp, chuyển sang thủ công lần đầu, key không lộ ra ngoài và không nằm dạng rõ', async () => {
  const { ai, changed } = make()
  expect(await ai.saveKey('claude', ' sk-AAAA1234 ')).toEqual({ ok: true })
  const s = ai.state()
  expect(s.chosen).toBe('claude'); expect(s.auto).toBe(false)
  expect(s.providers[0]).toMatchObject({ hasKey: true, last4: '1234' })
  expect(JSON.stringify(s)).not.toContain('sk-AAAA')
  expect(readFileSync(file, 'utf8')).not.toContain('sk-AAAA')
  expect(loadSettings(file).summaryTiming).toBe('manual')
  expect(ai.config()).toMatchObject({ provider: 'claude', key: 'sk-AAAA1234' })
  expect(changed).toHaveBeenCalledTimes(1)
})
test('saveKey thất bại (401): không lưu gì, giữ lựa chọn cũ', async () => {
  const { ai, changed } = make(vi.fn(async () => res(401, { error: { message: 'bad key' } })))
  expect(await ai.saveKey('openai', 'sk-x')).toEqual({ ok: false, error: 'bad key' })
  expect(ai.state().chosen).toBe('local'); expect(ai.state().providers[1].hasKey).toBe(false)
  expect(changed).not.toHaveBeenCalled()
  expect(await ai.saveKey('openai', '  ')).toMatchObject({ ok: false })
})
test('đã có cloud thì lưu key thứ hai không đổi lịch tự viết người dùng đã chọn', async () => {
  const { ai } = make()
  await ai.saveKey('claude', 'sk-1111'); ai.setAuto(true)
  await ai.saveKey('gemini', 'sk-2222')
  expect(ai.state().auto).toBe(true); expect(ai.state().chosen).toBe('gemini')
})
test('choose: chưa có key thì từ chối; local luôn được và không đổi lịch', async () => {
  const { ai } = make()
  expect(ai.choose('openai')).toEqual({ ok: false, error: 'no-key' })
  await ai.saveKey('claude', 'sk-1111'); ai.setAuto(true)
  expect(ai.choose('local')).toEqual({ ok: true })
  expect(ai.state()).toMatchObject({ chosen: 'local', auto: true })
  expect(ai.choose('claude')).toEqual({ ok: true }); expect(ai.state().chosen).toBe('claude')
})
test('clearKey nhà cung cấp đang chọn: về local; key khác giữ nguyên', async () => {
  const { ai } = make()
  await ai.saveKey('claude', 'sk-1111'); await ai.saveKey('gemini', 'sk-2222')
  ai.clearKey('gemini')
  expect(ai.state().chosen).toBe('local')
  expect(ai.state().providers.map((p) => p.hasKey)).toEqual([true, false, false])
})
test('setAuto ↔ summaryTiming', () => {
  const { ai } = make()
  ai.setAuto(false); expect(loadSettings(file).summaryTiming).toBe('manual')
  ai.setAuto(true); expect(loadSettings(file).summaryTiming).toBe('after-call')
})
