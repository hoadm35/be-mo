import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, test } from 'vitest'
import type { Hardware } from '@yogurt/picker'
import bundled from '../../catalog/catalog.json'
import { noGpu, needsGpu } from '../src/main/localCheck'
import { SetupController, type SetupDeps } from '../src/main/setup'
import { fakeDownloadDeps } from '../src/main/fake'

const hw = (over: Partial<Hardware>): Hardware => ({ os: 'win32', arch: 'x64', cpuModel: 'Intel Core i5-1135G7', totalRamGB: 16, freeDiskGB: 500, gpu: { kind: 'none', name: '', vramGB: 0 }, cores: 8, ...over })
const noGraphics = hw({}), igpu = hw({ gpu: { kind: 'unified', name: 'Intel(R) Iris(R) Xe Graphics', vramGB: 1 } })
const run = async (h: Hardware, requireGpu?: boolean) => {
  const deps: SetupDeps = { getHardware: async () => h, getCatalog: async () => bundled as never, modelsDir: mkdtempSync(join(tmpdir(), 'bemo-gate-')), download: fakeDownloadDeps({ stepMs: 0 }), sha256Override: 'FAKE', retryDelaysMs: [0, 0], requireGpu }
  const c = new SetupController(deps)
  await c.start(); await c.idle()
  return c
}

test('thông báo nói rõ cần GPU và Vulkan, bằng tiếng Việt', () => {
  const m = noGpu('win32')
  expect(m).toMatch(/Vulkan/)
  expect(m).toMatch(/card đồ hoạ|GPU/)
  expect(m).toMatch(/small|không/i)
})
test('needsGpu: Windows/Linux không có GPU dùng được thì bị chặn; GPU tích hợp thì qua; Mac luôn qua', () => {
  expect(needsGpu(noGraphics)).toBe(noGpu('win32'))
  expect(needsGpu(igpu)).toBeNull()
  expect(needsGpu(hw({ os: 'darwin', arch: 'arm64', gpu: { kind: 'unified', name: 'Apple M1', vramGB: 8 } }))).toBeNull()
  expect(needsGpu(hw({ os: 'darwin', gpu: { kind: 'none', name: '', vramGB: 0 } }))).toBeNull()
})
test('máy không có GPU: setup báo lỗi rõ ràng, không chọn whisper-small', async () => {
  const c = await run(noGraphics, true)
  expect(c.state.phase).toBe('error')
  expect(c.state.message).toBe(noGpu('win32'))
  expect(c.installed()?.asr).toBeUndefined()
})
test('máy có GPU tích hợp: không bị chặn', async () => {
  const c = await run(igpu, true)
  expect(c.state.phase).not.toBe('error')
})
test('không bật requireGpu thì giữ hành vi gốc của Yogurt', async () => {
  const c = await run(noGraphics)
  expect(c.state.message ?? '').not.toBe(noGpu('win32'))
})
