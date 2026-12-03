import { existsSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, test } from 'vitest'
import type { Hardware } from '@yogurt/picker'
import bundled from '../../catalog/catalog.json'
import { SetupController, type SetupDeps } from '../src/main/setup'
import { fakeDownloadDeps } from '../src/main/fake'

const mac: Hardware = { os: 'darwin', arch: 'arm64', cpuModel: 'Apple M1', totalRamGB: 16, freeDiskGB: 500, gpu: { kind: 'unified', name: 'Apple M1', vramGB: 16 }, cores: 8 } as Hardware
const make = () => {
  const base = { getHardware: async () => mac, getCatalog: async () => bundled as never, modelsDir: mkdtempSync(join(tmpdir(), 'bemo-rm-')), download: fakeDownloadDeps({ stepMs: 0 }), sha256Override: 'FAKE', retryDelaysMs: [0, 0] }
  return new SetupController({ ...(base as unknown as SetupDeps), notesOnDemand: () => false } as SetupDeps)
}

test('xoá model tóm tắt: file mất, về chế độ nhẹ, model chép lời và model nhúng còn nguyên', async () => {
  const c = make()
  await c.start(); await c.idle()
  const had = c.notesPath()!
  expect(existsSync(had)).toBe(true)
  const asr = c.installed()!.asr, embed = c.installed()!.embed
  expect(await c.removeLocalNotes(async (remove) => remove())).toBe('ok')
  expect(existsSync(had)).toBe(false)
  expect(c.notesPath()).toBeUndefined()
  expect(c.state.notesOnDemand).toBe(true)
  expect(c.installed()!.asr).toBe(asr); expect(c.installed()!.embed).toBe(embed)
  // asked again, it comes back
  await c.fetchNotesModel(); await c.idle()
  expect(c.notesPath()).toBeTruthy(); expect(c.state.notesOnDemand).toBeFalsy()
})
test('xoá lần nữa khi không còn file thì không lỗi; retire từ chối thì file còn nguyên', async () => {
  const c = make()
  await c.start(); await c.idle()
  const had = c.notesPath()!
  await expect(c.removeLocalNotes(async () => { throw new Error('busy') })).rejects.toThrow('busy')
  expect(existsSync(had)).toBe(true); expect(c.notesPath()).toBe(had)
  await c.removeLocalNotes(async (remove) => remove())
  expect(await c.removeLocalNotes(async (remove) => remove())).toBe('ok')
})
