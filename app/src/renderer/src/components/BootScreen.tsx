import { useEffect, useState } from 'react'
import mascot from '../assets/brand/mascot.png'
import { BOOT } from '../../../shared/onboarding'

/**
 * While Bé Mõ starts: the mark with a soft light passing over it. It fades in only after BOOT.showAfterMs from the
 * page's start (not from this mount), so a quick start never flashes it; App keeps it up for BOOT.minShownMs once seen.
 */
export function BootScreen() {
  const delay = Math.max(0, BOOT.showAfterMs - performance.now())
  return (
    <div data-testid="boot-screen" className="boot-screen" style={{ animationDelay: `${delay}ms` }} role="status" aria-label="Bé Mõ">
      <img src={mascot} alt="" width={64} height={64} aria-hidden="true" className="boot-mark" draggable={false} />
    </div>
  )
}

/** The existing native material sits behind the whole window. Only expose it during launch. */
export function MacLaunch({ active }: { active: boolean }) {
  const [showMark, setShowMark] = useState(() => performance.now() >= BOOT.showAfterMs)
  useEffect(() => {
    if (!active || showMark) return
    const timer = setTimeout(() => setShowMark(true), Math.max(0, BOOT.showAfterMs - performance.now()))
    return () => clearTimeout(timer)
  }, [active, showMark])
  return <div className="mac-launch" data-active={active || undefined} aria-hidden={!active || undefined}
    data-testid={active ? 'boot-screen' : undefined} role="status" aria-label="Bé Mõ">
    {showMark && <img src={mascot} alt="" width={64} height={64} aria-hidden="true" className="mac-launch-mark" draggable={false} />}
  </div>
}
