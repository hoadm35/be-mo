import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, test } from 'vitest'
import type { Hardware } from '@yogurt/picker'
import bundled from '../../catalog/catalog.json'
import { SetupController, type SetupDeps } from '../src/main/setup'
import { fakeDownloadDeps } from '../src/main/fake'

const mac: Hardware = { os: 'darwin', arch: 'arm64', cpuModel: 'Apple M1', totalRamGB: 16, freeDiskGB: 500, gpu: { kind: 'unified', name: 'Apple M1', vramGB: 16 }, cores: 8 } as Hardware
const make = (notesOnDemand: boolean) => {
  const base = { getHardware: async () => mac, getCatalog: async () => bundled as never, modelsDir: mkdtempSync(join(tmpdir(), 'bemo-lazy-')), download: fakeDownloadDeps({ stepMs: 0 }), sha256Override: 'FAKE', retryDelaysMs: [0, 0] }
  return new SetupController({ ...(base as unknown as SetupDeps), notesOnDemand: () => notesOnDemand } as SetupDeps)
}

test('chế độ nhẹ: ghi âm sẵn sàng, model tóm tắt KHÔNG tự tải', async () => {
  const c = make(true)
  await c.start(); await c.idle()
  expect(c.state.phase).toBe('ready')
  expect(c.state.notesOnDemand).toBe(true)
  expect(c.state.notesDownloading).toBeUndefined()
  expect(c.installed()?.llm).toBeUndefined()
  expect(c.installed()?.asr).toBeTruthy()
})

test('bấm tải theo nhu cầu: model tóm tắt về, cờ tắt', async () => {
  const c = make(true)
  await c.start(); await c.idle()
  await c.fetchNotesModel(); await c.idle()
  expect(c.state.notesOnDemand).toBeFalsy()
  expect(c.installed()?.llm ?? c.installed()?.recommendedLlm).toBeTruthy()
})

test('không bật chế độ nhẹ thì tải như trước', async () => {
  const c = make(false)
  await c.start(); await c.idle()
  expect(c.state.notesOnDemand).toBeFalsy()
  expect(c.installed()?.llm ?? c.installed()?.recommendedLlm).toBeTruthy()
})
