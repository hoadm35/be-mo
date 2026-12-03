import { expect, test, vi } from 'vitest'
import { CLOUD_MODEL, notesModelPath, routed, type ApiConfig } from '../src/main/apiEngine'
import { createNotesModel } from '../src/main/notes/model'
import type { Engine } from '../src/main/engine'

const res = (status: number, body: unknown) => ({ ok: status < 400, status, text: async () => JSON.stringify(body) }) as unknown as Response
const local = () => ({
  load: vi.fn(async () => ({ contextSize: 32768 })), unload: vi.fn(), count: vi.fn(async (t: string[]) => t.map(() => 1)),
  chat: vi.fn(async () => 'local'), preload: vi.fn(async () => 5), embed: vi.fn(async () => [[1]]), unloadEmbed: vi.fn(), onExit: vi.fn(), dispose: vi.fn(),
}) as unknown as Engine & { load: ReturnType<typeof vi.fn>; chat: ReturnType<typeof vi.fn> }
const cfg: ApiConfig = { provider: 'openai', key: 'K' }

test('notesModelPath: mây thì có chỗ giữ chỗ, không thì đường dẫn model local', () => {
  expect(notesModelPath(true, undefined)).toBe(CLOUD_MODEL)
  expect(notesModelPath(false, undefined)).toBeUndefined()
  expect(notesModelPath(false, '/m.gguf')).toBe('/m.gguf')
})
test('chọn mây mà chưa tải model local: viết được, model local không bị chạm tới', async () => {
  const l = local()
  const f = vi.fn(async () => res(200, { choices: [{ message: { content: 'tóm tắt' } }] }))
  const m = createNotesModel({ engine: routed(l, () => cfg, f as never), modelPath: () => notesModelPath(true, undefined) })
  const llm = await m.llm()
  let got = ''
  await llm.chat('xin chào', (t) => { got += t })
  expect(got).toBe('tóm tắt'); expect(f).toHaveBeenCalledTimes(1)
  expect(l.chat).not.toHaveBeenCalled()
})
test('dịch vụ mây báo lỗi (401): lỗi được ném ra, không rơi về model local', async () => {
  const l = local()
  const f = vi.fn(async () => res(401, { error: { message: 'bad key' } }))
  const m = createNotesModel({ engine: routed(l, () => cfg, f as never), modelPath: () => notesModelPath(true, '/m.gguf') })
  const llm = await m.llm()
  await expect(llm.chat('xin chào', () => {})).rejects.toThrow(/bad key/)
  expect(l.chat).not.toHaveBeenCalled()
})
test('không chọn mây và chưa có model: vẫn báo "chưa có model" như cũ', async () => {
  const m = createNotesModel({ engine: routed(local(), () => undefined), modelPath: () => notesModelPath(false, undefined) })
  await expect(m.llm()).rejects.toThrow(/No notes model/)
})
