import { useEffect, useRef, useState } from 'react'
import { language } from '../../../shared/i18n'
import { isSlow, pipelineStages, voicesEta, type Stage } from '../../../shared/pipelineStages'
import type { VoicesProgress } from '../../../shared/voicesProgress'

/** Bé Mõ speaks Vietnamese and English only, so the timeline keeps its two languages here instead of in the 32-language table */
const WORDS = {
  vi: {
    transcribe: 'Chép lời', voices: 'Phân tích giọng nói', summary: 'Tóm tắt',
    done: 'xong', running: 'đang chạy', waiting: 'đang chờ', skipped: 'đã bỏ qua',
    skip: 'Bỏ qua', rerun: 'Chạy lại', settings: 'Mở Cài đặt', estimating: 'đang ước lượng…',
    eta: (min: number) => (min < 1 ? 'còn <1 phút' : `còn ~${min} phút`),
    slow: "Máy hơi chậm: bấm Bỏ qua để sang Tóm tắt ngay, hoặc tắt Beta 'Tell speakers apart' trong Cài đặt.",
  },
  en: {
    transcribe: 'Transcript', voices: 'Telling speakers apart', summary: 'Summary',
    done: 'done', running: 'running', waiting: 'waiting', skipped: 'skipped',
    skip: 'Skip', rerun: 'Run again', settings: 'Open Settings', estimating: 'estimating…',
    eta: (min: number) => (min < 1 ? '<1 min left' : `~${min} min left`),
    slow: "This computer is slow: Skip goes straight to the summary, or turn off the 'Tell speakers apart' beta in Settings.",
  },
}
const words = () => (language().startsWith('en') ? WORDS.en : WORDS.vi)

export type TimelineProps = { id: string; voices: VoicesProgress | undefined; transcribing: boolean; summary: 'idle' | 'waiting' | 'writing' | 'done'; voicesOn: boolean }

/** Where a meeting is after it ends: Transcript → Telling speakers apart → Summary; the voices step can be skipped */
export function PipelineTimeline({ id, voices, transcribing, summary, voicesOn }: TimelineProps) {
  const w = words()
  const stages = pipelineStages({ transcribing, voices, voicesOn, summary })
  // when the pass left the queue and began, for the time left and for the hint when it takes long; the last few
  // estimates are averaged so the number does not jump
  const began = useRef<number | undefined>(undefined)
  const recent = useRef<number[]>([])
  const [, tick] = useState(0)
  const running = voices?.phase === 'listening' || voices?.phase === 'grouping'
  useEffect(() => {
    if (!running) { began.current = undefined; recent.current = []; return }
    began.current ??= Date.now()
    const t = setInterval(() => tick(n => n + 1), 5000)
    return () => clearInterval(t)
  }, [running, id])
  const elapsed = began.current ? Date.now() - began.current : 0
  const voicesStage = stages.find(s => s.id === 'voices')
  let eta: number | undefined
  if (voicesStage?.state === 'running' && voices?.phase === 'listening') {
    const raw = voicesEta(elapsed, voices.fraction)
    if (raw !== undefined) { recent.current = [...recent.current.slice(-2), raw]; eta = recent.current.reduce((a, b) => a + b, 0) / recent.current.length }
  }
  const label = (s: Stage) => {
    const state = w[s.state]
    if (s.id !== 'voices' || s.state !== 'running') return state
    const pct = voices?.phase === 'listening' ? ` ${Math.floor(Math.max(0, Math.min(1, voices.fraction)) * 100)}%` : ''
    return `${state}${pct} · ${eta === undefined ? w.estimating : w.eta(Math.ceil(eta / 60_000))}`
  }
  const slow = running && isSlow(elapsed)
  return <div data-testid="pipeline-timeline" role="status" className="text-xs text-muted">
    <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
      {stages.map((s, i) => <li key={s.id} data-stage={s.id} data-state={s.state} className="inline-flex items-center gap-1.5">
        {i > 0 && <span aria-hidden="true">→</span>}
        <span className={s.state === 'running' ? 'font-medium text-foreground' : ''}>{w[s.id]}</span>
        <span>({label(s)})</span>
        {s.id === 'voices' && (s.state === 'running' || s.state === 'waiting') && <button type="button" className="underline" onClick={() => { void window.yogurt.voicesProgress.skip(id) }}>{w.skip}</button>}
        {s.id === 'voices' && s.state === 'skipped' && <button type="button" className="underline" onClick={() => { void window.yogurt.voicesProgress.rerun(id) }}>{w.rerun}</button>}
      </li>)}
    </ol>
    {slow && <p data-testid="pipeline-slow" className="mt-1">{w.slow} <button type="button" className="underline" onClick={() => window.yogurt.nav.go('/settings/tellSpeakersApart')}>{w.settings}</button></p>}
  </div>
}
