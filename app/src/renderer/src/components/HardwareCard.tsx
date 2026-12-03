import { useEffect, useState } from 'react'
import type { HardwareInfo } from '../../../shared/types'
import { hardwareAdvice, hardwareWords } from './hardwareCardModel'

/** Settings > AI: what this computer can run, the GPU switch, and a nudge to an API key when it is weak */
export function HardwareCard() {
  const w = hardwareWords()
  const [h, setH] = useState<HardwareInfo>()
  useEffect(() => { void window.yogurt.hardware.report().then(setH, () => {}) }, [])
  if (!h) return null
  const advice = hardwareAdvice(h, w)
  const gpu = h.gpuKind === 'none' ? w.none : `${h.gpuName}${h.vramGB ? ` · ${h.vramGB} GB` : ''}`
  const set = (v: 'auto' | 'off') => { void window.yogurt.hardware.setGpu(v).then(() => window.yogurt.hardware.report()).then(setH) }
  return (
    <div data-testid="hardware-card" className="flex flex-col gap-2 text-[14px] text-muted">
      <p className="font-medium text-ink">{w.title}</p>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
        <dt>{w.ram}</dt><dd className="text-ink">{h.ramGB} GB</dd>
        <dt>{w.gpu}</dt><dd className="text-ink">{gpu}</dd>
        {h.modelName && <><dt>{w.model}</dt><dd className="text-ink">{h.modelName}</dd></>}
        {h.estTokPerSec !== undefined && <><dt>{w.speed}</dt><dd className="text-ink">{w.tok(h.estTokPerSec)}</dd></>}
      </dl>
      <p data-testid="hardware-advice" className={h.verdict === 'ok' && !advice.suggestKey ? '' : 'text-danger'}>{advice.text}</p>
      <div className="flex items-center gap-2">
        <span>{w.gpuSwitch}</span>
        {(['auto', 'off'] as const).map((v) => (
          <button key={v} type="button" data-testid={`hardware-gpu-${v}`} aria-pressed={h.gpuSetting === v}
            className={`workspace-button${h.gpuSetting === v ? ' primary' : ''}`} onClick={() => set(v)}>{v === 'auto' ? w.auto : w.off}</button>
        ))}
      </div>
    </div>
  )
}
