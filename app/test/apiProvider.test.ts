import { expect, test, vi } from 'vitest'
import { apiConfig, apiStatus, buildApiRequest, parseApiResponse, routed, type ApiConfig } from '../src/main/apiEngine'
import type { Engine } from '../src/main/engine'

const messages = [{ role: 'system' as const, content: 'Viết biên bản' }, { role: 'user' as const, content: 'You: xin chào cả nhà' }]
const cfg = (provider: ApiConfig['provider']): ApiConfig => ({ provider, key: 'SECRET-KEY', model: 'm1' })

test('mặc định là LLM local: không có provider hay key thì không có cấu hình API', () => {
  const open = (x: string) => 'k-' + x
  expect(apiConfig({}, open)).toBeUndefined()
  expect(apiConfig({ apiProvider: 'claude' }, open)).toBeUndefined()
  expect(apiConfig({ apiProvider: 'claude', apiKeys: { claude: '' } }, open)).toBeUndefined()
  expect(apiConfig({ apiProvider: 'bogus' as never, apiKeys: { claude: 'k' } }, open)).toBeUndefined()
  expect(apiConfig({ apiProvider: 'openai', apiKeys: { openai: 's' } }, open)).toMatchObject({ provider: 'openai', key: 'k-s' })
})
test.each(['claude', 'openai', 'gemini'] as const)('%s: chỉ chữ của transcript được gửi đi, không có audio, key không nằm trong body', (p) => {
  const r = buildApiRequest(cfg(p), { messages, maxTokens: 500 })
  expect(r.url.startsWith('https://')).toBe(true)
  expect(r.url).not.toContain('SECRET-KEY')
  expect(r.body).not.toContain('SECRET-KEY')
  expect(r.body).not.toMatch(/audio|buffer|wav|m4a|base64/i)
  expect(r.body).toContain('xin chào cả nhà')
  expect(Object.values(r.headers).join(' ')).toContain('SECRET-KEY')
})
test('đọc đúng câu trả lời của từng provider', () => {
  expect(parseApiResponse('claude', { content: [{ type: 'text', text: 'a' }, { type: 'text', text: 'b' }] })).toBe('ab')
  expect(parseApiResponse('openai', { choices: [{ message: { content: 'x' } }] })).toBe('x')
  expect(parseApiResponse('gemini', { candidates: [{ content: { parts: [{ text: 'y' }, { text: 'z' }] } }] })).toBe('yz')
  expect(() => parseApiResponse('openai', { error: { message: 'bad key' } })).toThrow(/bad key/)
})
test('đang bật API thì có nhãn hiện rõ trong lúc họp (không giấu trong menu)', () => {
  expect(apiStatus(undefined)).toBeNull()
  expect(apiStatus(cfg('claude'))).toMatch(/Claude/)
  expect(apiStatus(cfg('claude'))).toMatch(/văn bản|transcript/i)
})
const local = (): Engine & { chat: ReturnType<typeof vi.fn>; load: ReturnType<typeof vi.fn> } => ({
  load: vi.fn(async () => ({ contextSize: 32768 })), unload: vi.fn(), count: vi.fn(async (t: string[]) => t.map(() => 1)),
  chat: vi.fn(async () => 'local'), preload: vi.fn(async () => 5), embed: vi.fn(async () => [[1]]), unloadEmbed: vi.fn(), onExit: vi.fn(), dispose: vi.fn(),
}) as never
test('bật API: chat đi qua mạng, không chạm model local; tắt API: quay lại local và nạp model nếu chưa nạp', async () => {
  const l = local(); let on: ApiConfig | undefined = cfg('openai')
  const fetchFn = vi.fn(async () => new Response(JSON.stringify({ choices: [{ message: { content: 'từ API' } }] })))
  const e = routed(l, () => on, fetchFn as never)
  expect((await e.load('/m.gguf', 32768, 4096)).contextSize).toBe(32768)
  expect(l.load).not.toHaveBeenCalled()
  const tokens: string[] = []
  expect(await e.chat({ messages }, (t) => tokens.push(t))).toBe('từ API')
  expect(tokens.join('')).toBe('từ API'); expect(l.chat).not.toHaveBeenCalled(); expect(fetchFn).toHaveBeenCalledOnce()
  expect(await e.preload(messages)).toBe(0)
  on = undefined
  expect(await e.chat({ messages }, () => {})).toBe('local')
  expect(l.load).toHaveBeenCalledWith('/m.gguf', 32768, 4096)
})
test('API lỗi thì báo lỗi rõ, không im lặng chuyển sang local', async () => {
  const e = routed(local(), () => cfg('claude'), (async () => new Response('{"error":{"message":"invalid x-api-key"}}', { status: 401 })) as never)
  await e.load('/m.gguf', 1, 1)
  await expect(e.chat({ messages }, () => {})).rejects.toThrow(/invalid x-api-key/)
})
