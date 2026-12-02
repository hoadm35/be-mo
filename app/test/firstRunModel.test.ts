import { expect, test } from 'vitest'
import { asrCandidates, pickAsr, type Catalog, type Hardware } from '@yogurt/picker'
import bundled from '../../catalog/catalog.json'

const catalog = bundled as unknown as Catalog
const win = (gpu: Hardware['gpu']): Hardware => ({ os: 'win32', arch: 'x64', cpuModel: 'Intel Core i5-1135G7', totalRamGB: 16, freeDiskGB: 500, gpu, cores: 8 })
const mac: Hardware = { os: 'darwin', arch: 'arm64', cpuModel: 'Apple M1', totalRamGB: 8, freeDiskGB: 100, gpu: { kind: 'unified', name: 'Apple M1', vramGB: 8 } }

test('Windows có GPU tích hợp: model đầu tiên thử là whisper turbo, không phải small', () => {
  const ids = asrCandidates(win({ kind: 'unified', name: 'Intel(R) Iris(R) Xe Graphics', vramGB: 1 }), catalog).map((a) => a.id)
  expect(ids[0]).toBe('whisper-large-v3-turbo-q5_0')
})
test('Mac 8GB: model chính là turbo (tải ở lần chạy đầu, có tiến trình)', () => {
  expect(pickAsr(mac, catalog).model.id).toBe('whisper-large-v3-turbo-q5_0')
})
test('không nhúng model nào vào installer: electron-builder không đóng gói file .bin', async () => {
  const yml = (await import('node:fs')).readFileSync(new URL('../electron-builder.yml', import.meta.url), 'utf8')
  expect(yml).not.toMatch(/ggml-.*\.bin/)
})
