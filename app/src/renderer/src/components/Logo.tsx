import tile from '../../../../build/icons/128x128.png'
import mascot from '../assets/brand/mascot.png'

/** The Bé Mõ mascot. className is kept for callers that tint a mark; the mascot has its own colours. */
export function Logo({ size = 28, className = '' }: { size?: number; className?: string }) {
  return <img data-testid="logo" src={mascot} alt="Bé Mõ" width={size} height={size} draggable={false} className={`shrink-0 object-contain ${className.replace(/\btext-\S+/g, '')}`} />
}

/** The mascot with the name next to it. Sized by its height. */
export function Wordmark({ height = 32 }: { height?: number }) {
  return (
    <span data-testid="wordmark" role="img" aria-label="Bé Mõ" className="inline-flex shrink-0 items-center gap-2" style={{ height }}>
      <img src={mascot} alt="" height={height} width={height} draggable={false} className="object-contain" />
      <span className="font-extrabold leading-none tracking-tight text-[#1C1C1E] dark:text-[#F2F2F3]" style={{ fontSize: height * 0.82 }}>Bé Mõ</span>
    </span>
  )
}

/** The app tile used by the call prompt and its onboarding illustration. */
export function AppIcon({ className }: { className: string }) {
  return <picture className={className}>
    <source media="(prefers-color-scheme: dark)" srcSet="./prompt-icon-dark.png" />
    <img src={tile} alt="" className="size-full" />
  </picture>
}
