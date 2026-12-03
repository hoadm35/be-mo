import { expect, test, vi } from 'vitest'
import { apiConfig, migrateApiKey, pingApi, providerLabel } from '../src/main/apiEngine'

const open = (s: string) => 'k-' + s
const res = (status: number, body: unknown) => ({ ok: status < 400, status, text: async () => JSON.stringify(body) }) as unknown as Response

test('apiConfig: key của nhà cung cấp đang chọn, mở khoá bằng open; thiếu key thì undefined', () => {
  expect(apiConfig({ apiProvider: 'claude', apiKeys: { claude: 'sealed' } }, open)).toEqual({ provider: 'claude', key: 'k-sealed' })
  expect(apiConfig({ apiProvider: 'claude', apiKeys: { openai: 'x' } }, open)).toBeUndefined()
  expect(apiConfig({ apiProvider: 'gemini', apiKeys: { gemini: 's' }, apiModels: { gemini: ' g-x ' } }, open)).toEqual({ provider: 'gemini', key: 'k-s', model: 'g-x' })
  expect(apiConfig({ apiProvider: 'claude', apiKeys: { claude: 's' } }, () => { throw new Error('bad') })).toBeUndefined()
})
test('providerLabel', () => { expect(providerLabel('openai')).toBe('ChatGPT') })
test('pingApi: ok, 401 báo đúng lời, mất mạng báo lỗi; chỉ gửi chữ cố định, ngắn', async () => {
  const cfg = { provider: 'claude' as const, key: 'K' }
  const ok = vi.fn(async () => res(200, { content: [{ type: 'text', text: 'pong' }] }))
  expect(await pingApi(cfg, ok as never)).toEqual({ ok: true })
  const body = String((ok.mock.calls[0] as unknown as [string, { body: string }])[1].body)
  expect(JSON.parse(body).max_tokens).toBeLessThanOrEqual(8)
  expect(body).toContain('ping')
  expect(await pingApi(cfg, (async () => res(401, { error: { message: 'bad key' } })) as never)).toEqual({ ok: false, error: 'bad key' })
  expect(await pingApi(cfg, (async () => { throw new Error('offline') }) as never)).toEqual({ ok: false, error: 'offline' })
})
test('migrateApiKey: key cũ dạng chữ được niêm phong rồi bỏ; không có key cũ thì không làm gì', () => {
  const seal = (s: string) => 's:' + s
  expect(migrateApiKey({ apiProvider: 'openai', apiKey: 'RAW', apiModel: 'gpt-x' }, seal)).toEqual({ apiKeys: { openai: 's:RAW' }, apiKey: undefined, apiModels: { openai: 'gpt-x' } })
  expect(migrateApiKey({ apiProvider: 'openai', apiKeys: { openai: 's:A' } }, seal)).toBeUndefined()
  expect(migrateApiKey({ apiKey: 'RAW' }, seal)).toEqual({ apiKeys: {}, apiKey: undefined })
})
