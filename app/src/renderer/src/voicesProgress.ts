import { useEffect, useState } from 'react'
import type { VoicesProgress } from '../../shared/voicesProgress'

/** Where telling the speakers apart has got to, by meeting (a meeting that is not in it has no pass running) */
export function useVoicesProgress(): Record<string, VoicesProgress> {
  const [all, setAll] = useState<Record<string, VoicesProgress>>({})
  useEffect(() => {
    let live = true, told = false
    const off = window.yogurt.voicesProgress.on((id, p) => {
      told = true
      setAll(now => { const next = { ...now }; if (p) next[id] = p; else delete next[id]; return next })
    })
    // a window opened mid-pass starts from what main already knows, unless an update came first
    void window.yogurt.voicesProgress.all().then(now => { if (live && !told) setAll(now) }).catch(() => {})
    return () => { live = false; off() }
  }, [])
  return all
}
