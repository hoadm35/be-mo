import { pick, type CatalogModel, type Hardware } from '@yogurt/picker'

/** What Settings shows about this computer and the notes model it can run (the picker's own judgement, nothing new) */
export type HardwareReport = {
  ramGB: number
  gpuKind: 'unified' | 'discrete' | 'none'
  gpuName: string
  vramGB: number
  /** ok: runs at the speed the app wants; slow: runs, but below it; weak: no notes model runs here */
  verdict: 'ok' | 'slow' | 'weak'
  modelId?: string
  modelName?: string
  device?: 'gpu' | 'split' | 'cpu'
  estTokPerSec?: number
}

export function hardwareReport(hw: Hardware, models: CatalogModel[], opts: { minTokPerSec?: number } = {}): HardwareReport {
  const base = { ramGB: hw.totalRamGB, gpuKind: hw.gpu.kind, gpuName: hw.gpu.name, vramGB: hw.gpu.vramGB }
  const good = pick(hw, models, opts).recommended
  // nothing keeps up: the best that runs at all, however slowly
  const choice = good ?? pick(hw, models, { minTokPerSec: 0 }).recommended
  if (!choice) return { ...base, verdict: 'weak' }
  return {
    ...base, verdict: good ? 'ok' : 'slow',
    modelId: choice.model.id, modelName: choice.model.name, device: choice.device, estTokPerSec: choice.estTokPerSec,
  }
}
