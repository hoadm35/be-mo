import { useEffect, useLayoutEffect, useState } from 'react'
import { markTourSeen, TOUR_EVENT, tourSeen, tourSteps, tourWords } from './tourModel'

type Box = { top: number; left: number; width: number; height: number }

/** First-run guided tour over the main window: dims the page, lights the step's target, Next/Back/Skip. Replayable (TOUR_EVENT). */
export function Tour() {
  const [open, setOpen] = useState(false), [i, setI] = useState(0), [box, setBox] = useState<Box | null>(null)
  const steps = tourSteps(), w = tourWords(), step = steps[i]
  useEffect(() => {
    if (!tourSeen()) setOpen(true)
    const replay = () => { setI(0); setOpen(true) }
    window.addEventListener(TOUR_EVENT, replay)
    return () => window.removeEventListener(TOUR_EVENT, replay)
  }, [])
  useLayoutEffect(() => {
    if (!open || !step?.target) { setBox(null); return }
    const el = document.querySelector(step.target)
    const r = el?.getBoundingClientRect()
    setBox(r && r.width > 0 ? { top: r.top, left: r.left, width: r.width, height: r.height } : null)
  }, [open, i, step])
  if (!open || !step) return null
  const close = () => { markTourSeen(); setOpen(false) }
  const last = i === steps.length - 1
  const card: React.CSSProperties = box
    ? { top: Math.min(box.top + box.height + 12, window.innerHeight - 220), left: Math.max(12, Math.min(box.left, window.innerWidth - 372)) }
    : { top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }
  return (
    <div data-testid="tour" role="dialog" aria-modal="true" aria-label={step.title} className="fixed inset-0 z-[90]" onKeyDown={(e) => { if (e.key === 'Escape') close() }}>
      {box
        ? <div aria-hidden="true" className="pointer-events-none absolute rounded-xl" style={{ ...box, boxShadow: '0 0 0 9999px rgba(0,0,0,0.5)' }} />
        : <div aria-hidden="true" className="absolute inset-0 bg-black/50" />}
      <div className="absolute w-[360px] max-w-[calc(100vw-24px)] rounded-2xl border border-line bg-bg p-4 text-[14px] text-muted shadow-xl" style={card}>
        <p className="mb-1 font-medium text-ink" data-testid="tour-title">{step.title}</p>
        <p>{step.body}</p>
        <div className="mt-3 flex items-center justify-between gap-2">
          <span className="text-[13px]">{w.of(i + 1, steps.length)}</span>
          <span className="flex gap-2">
            {!last && <button type="button" className="workspace-button" data-testid="tour-skip" onClick={close}>{w.skip}</button>}
            {i > 0 && <button type="button" className="workspace-button" data-testid="tour-back" onClick={() => setI(i - 1)}>{w.back}</button>}
            <button type="button" autoFocus className="workspace-button primary" data-testid="tour-next" onClick={() => (last ? close() : setI(i + 1))}>{last ? w.done : w.next}</button>
          </span>
        </div>
      </div>
    </div>
  )
}
