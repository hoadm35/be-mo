import { readFileSync } from 'node:fs'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, test, vi } from 'vitest'
import type { Hardware } from '@yogurt/picker'
import bundled from '../../catalog/catalog.json'
import { enhance } from '../src/main/notes/enhance'
import { respell } from '../src/main/vocab'
import { apiStatus, routed, type ApiConfig } from '../src/main/apiEngine'
import { SetupController } from '../src/main/setup'
import { fakeDownloadDeps } from '../src/main/fake'
import type { Segment } from '../src/main/store'

const W = (jargon: string[]) => ({ title: '', names: [], companies: [], jargon })
const seg = (text: string): Segment => ({ id: 1, meetingId: 'm', track: 'me', startMs: 0, endMs: 1000, text, speaker: 'me' })

test('C1: whisper báo "vietnamese" (tên đầy đủ) vẫn dùng mẫu bốn mục', async () => {
  for (const language of ['vietnamese', 'Vietnamese', 'vi', 'vi-VN']) {
    const prompts: string[] = []
    await enhance({ meeting: { title: 't', attendees: [] }, mine: '', segments: [seg('xin chào')], language }, { contextSize: 100_000, count: async (xs) => xs.map(() => 1), chat: async (p) => { prompts.push(p); return 'x' } }, () => {})
    expect(prompts.at(-1), language).toContain('Vấn đề còn treo')
  }
  const en: string[] = []
  await enhance({ meeting: { title: 't', attendees: [] }, mine: '', segments: [seg('hello')], language: 'english' }, { contextSize: 100_000, count: async (xs) => xs.map(() => 1), chat: async (p) => { en.push(p); return 'x' } }, () => {})
  expect(en.at(-1)).not.toContain('Vấn đề còn treo')
})
test('I1: bỏ dấu không được gộp từ khác nhau: "đang cấp" không thành "đẳng cấp"', () => {
  expect(respell('chúng tôi đang cấp quyền SAP', W(['đẳng cấp']))).toBe('chúng tôi đang cấp quyền SAP')
  expect(respell('trời mát trời', W(['Mặt Trời']))).toBe('trời mát trời')
  expect(respell('mình bàn tài chính', W(['Ban Tài chính']))).toBe('mình bàn tài chính')
})
test('I1: cụm từ 4 từ trở lên vẫn sửa được một dấu sai; cụm ngắn hơn chỉ sửa chữ hoa', () => {
  expect(respell('đi sun world hòn thờm hôm nay', W(['Sun World Hòn Thơm']))).toBe('đi Sun World Hòn Thơm hôm nay')
  expect(respell('đi hòn thơm', W(['Hòn Thơm']))).toBe('đi Hòn Thơm')
})
test('I2: danh sách chỉ có cụm từ ngắn vẫn được sửa (không thoát sớm)', () => {
  expect(respell('bạn đào mạnh hoà', W(['Đào Mạnh Hoà']))).toBe('bạn Đào Mạnh Hoà')
})
test('I3: nhãn API nói đúng phạm vi: biên bản, hỏi đáp, tiêu đề, gợi ý thư mục', () => {
  const s = apiStatus({ provider: 'claude', key: 'k' })!
  for (const w of ['hỏi đáp', 'tiêu đề', 'thư mục']) expect(s).toContain(w)
})
const local = () => ({ load: vi.fn(async () => ({ contextSize: 32768 })), unload: vi.fn(), count: vi.fn(), chat: vi.fn(async () => 'local'), preload: vi.fn(), embed: vi.fn(), unloadEmbed: vi.fn(), onExit: vi.fn(), dispose: vi.fn() })
test('I4: bật API không đổi cửa sổ ngữ cảnh đã báo, nên tắt đi họp dài vẫn được cắt đúng', async () => {
  const l = local(); const e = routed(l as never, () => ({ provider: 'claude', key: 'k' }) as ApiConfig)
  expect((await e.load('/m', 16384, 4096)).contextSize).toBe(16384)
})
test('I4: engine local chết thì lần chat local tiếp theo nạp lại model', async () => {
  const l = local(); const e = routed(l as never, () => undefined)
  await e.load('/m', 1, 1)
  const cb = l.onExit.mock.calls.length ? undefined : undefined; void cb
  e.onExit(() => {})
  const died = l.onExit.mock.calls[0][0] as () => void
  died()
  await e.chat({ messages: [] }, () => {})
  expect(l.load).toHaveBeenCalledTimes(2)
})
const noGpuPc: Hardware = { os: 'win32', arch: 'x64', cpuModel: 'Intel', totalRamGB: 16, freeDiskGB: 500, gpu: { kind: 'none', name: '', vramGB: 0 }, cores: 8 }
const gate = async (requireGpu: boolean | (() => boolean)) => {
  const c = new SetupController({ getHardware: async () => noGpuPc, getCatalog: async () => bundled as never, modelsDir: mkdtempSync(join(tmpdir(), 'bemo-')), download: fakeDownloadDeps({ stepMs: 0 }), sha256Override: 'FAKE', retryDelaysMs: [0, 0], requireGpu })
  await c.start(); await c.idle(); return c
}
test('I5: kiểm tra GPU hỏng/quá giờ (chưa biết có GPU hay không) thì không chặn', async () => {
  expect((await gate(() => false)).state.message ?? '').not.toContain('Vulkan')
  expect((await gate(() => true)).state.phase).toBe('error')
})
test('I6: bản đóng gói không tự cập nhật từ Yogurt và không dùng chung thư mục dữ liệu', () => {
  expect(readFileSync(join(__dirname, '../electron-builder.yml'), 'utf8')).not.toMatch(/FrigadeHQ|repo: yogurt/)
  expect(readFileSync(join(__dirname, '../src/main/paths.ts'), 'utf8')).not.toMatch(/'appData'\), 'Yogurt'\)/)
})
