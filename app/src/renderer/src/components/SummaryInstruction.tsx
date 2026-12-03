import { useEffect, useState } from 'react'
import { instructionWords } from './instructionWords'

/** Settings > AI: the instruction every summary follows (a meeting can add its own when it is regenerated) */
export function SummaryInstruction() {
  const w = instructionWords()
  const [text, setText] = useState(''), [saved, setSaved] = useState<string>()
  useEffect(() => { void window.yogurt.instructions.get().then((r) => { setText(r.global); setSaved(r.global) }, () => {}) }, [])
  const [tpl, setTpl] = useState<string>(), [tplDefault, setTplDefault] = useState('')
  useEffect(() => { void window.yogurt.instructions.getTemplate().then((r) => { setTpl(r.text); setTplDefault(r.defaultText) }, () => {}) }, [])
  if (saved === undefined) return null
  const save = () => { if (text.trim() === saved.trim()) return; void window.yogurt.instructions.setGlobal(text).then(() => setSaved(text)) }
  return (
    <div data-testid="summary-instruction" className="flex flex-col gap-1.5 text-[14px] text-muted">
      <p className="font-medium text-ink">{w.globalTitle}</p>
      <p className="text-[13px]">{w.globalHint}</p>
      <textarea data-testid="summary-instruction-input" rows={4} maxLength={2000} value={text} placeholder={w.globalPlaceholder}
        onChange={(e) => setText(e.target.value)} onBlur={save} className="summary-regenerate-input" />
      {text.trim() === saved.trim() && saved.trim() !== '' && <span className="text-[13px]">{w.saved}</span>}
      {tpl !== undefined && <>
        <p className="mt-2 font-medium text-ink">{w.tplTitle}</p>
        <p className="text-[13px]">{w.tplHint}</p>
        <textarea data-testid="summary-template-input" rows={12} maxLength={6000} value={tpl} onChange={(e) => setTpl(e.target.value)}
          onBlur={() => { void window.yogurt.instructions.setTemplate(tpl) }} className="summary-regenerate-input font-mono text-[12.5px]" />
        {tpl.trim() !== tplDefault.trim() && <button type="button" data-testid="summary-template-reset" className="workspace-button self-start"
          onClick={() => { setTpl(tplDefault); void window.yogurt.instructions.setTemplate('') }}>{w.tplReset}</button>}
      </>}
    </div>
  )
}
