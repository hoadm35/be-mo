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

test('viết bằng mây thất bại: ghi chú báo lỗi kèm lý do, không có chữ nào được lưu và không dùng model local', async () => {
  const { openStore } = await import('../src/main/store')
  const { hookNotes } = await import('../src/main/notes')
  const { createQueue } = await import('../src/main/notes/queue')
  const { mkdtempSync, rmSync } = await import('node:fs')
  const { tmpdir } = await import('node:os')
  const { join } = await import('node:path')
  const d = mkdtempSync(join(tmpdir(), 'bemo-fail-'))
  const store = openStore(join(d, 'y.db'))
  try {
    const m = store.createMeeting({ title: 'Sync', startedAt: 1, endedAt: 2, eventId: null, app: null, attendees: [], state: 'stopped' })
    store.addSegments([{ meetingId: m.id, track: 'them', startMs: 0, endMs: 1000, text: 'We ship Tuesday.', speaker: 'Ann' }])
    const l = local()
    const f = vi.fn(async () => res(401, { error: { message: 'Invalid API key' } }))
    const model = createNotesModel({ engine: routed(l, () => cfg, f as never), modelPath: () => notesModelPath(true, '/m.gguf') })
    const sent: Array<{ status: string; error?: string }> = []
    const notes = hookNotes({ store, queue: createQueue({ recording: () => false, smallMac: false }), model, transcribed: async () => {}, language: () => null, onStop: () => {}, send: (v) => sent.push(v), changed: () => {} })
    await notes.writeAgain(m.id).catch(() => {})
    await vi.waitFor(() => expect(notes.view(m.id).status).toBe('failed'), { timeout: 5000 })
    expect(notes.view(m.id).error).toMatch(/Invalid API key/)
    expect(store.notes(m.id).enhanced).toBeNull()
    expect(l.chat).not.toHaveBeenCalled()
  } finally { store.close(); rmSync(d, { recursive: true, force: true }) }
})
