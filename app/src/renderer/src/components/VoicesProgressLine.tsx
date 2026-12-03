import { language } from '../../../shared/i18n'
import type { VoicesProgress } from '../../../shared/voicesProgress'
import { LoaderCircle } from './Icons'

/** Bé Mõ speaks Vietnamese and English only, so this line keeps its two languages here instead of in the 32-language table */
const WORDS = {
  vi: { waiting: 'Đang chờ đến lượt tách người nói…', listening: (percent: number) => `Đang tách người nói… ${percent}%`, grouping: 'Đang gom nhóm người nói…', skipped: 'Đã bỏ qua tách người nói' },
  en: { waiting: 'Waiting to tell speakers apart…', listening: (percent: number) => `Telling speakers apart… ${percent}%`, grouping: 'Grouping the speakers…', skipped: 'Speaker separation skipped' },
}

export function voicesProgressLabel(p: VoicesProgress): string {
  const w = language().startsWith('en') ? WORDS.en : WORDS.vi
  return p.phase === 'waiting' ? w.waiting : p.phase === 'grouping' ? w.grouping : p.phase === 'skipped' ? w.skipped : w.listening(Math.floor(Math.max(0, Math.min(1, p.fraction)) * 100))
}

/** One line saying that telling the speakers apart is still going on, so a wait is never silent */
export function VoicesProgressLine({ p, className }: { p: VoicesProgress; className?: string }) {
  return <span role="status" data-testid="voices-progress" className={`inline-flex items-center gap-1.5 tabular-nums ${className ?? ''}`}>
    <LoaderCircle size={12} aria-hidden="true" className="flex-none animate-spin motion-reduce:animate-none" />{voicesProgressLabel(p)}
  </span>
}
