import { useHearts } from '../../lib/progress'
import { L } from '../../lib/i18n'

// The one FitJoy reward: a resolve heart (tim quyết tâm), drawn as in the client's mockup.
export function Heart({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path d="M16 28C12 24 2 17 2 9A7 7 0 0 1 16 7 7 7 0 0 1 30 9c0 8-10 15-14 19Z" fill="#df6857" stroke="#8c3d32" strokeWidth="1.5" />
      <path d="M6 9c0-3 3-4 5-2" stroke="#ffddc6" strokeWidth="2.5" strokeLinecap="round" fill="none" />
    </svg>
  )
}

// HUD wallet: heart + live total. Give it id="heart-wallet" so the fly-in can target it.
export function HeartWallet({ className }: { className?: string }) {
  const total = useHearts()
  return (
    <span
      id="heart-wallet"
      className={`inline-flex items-center gap-1 ${className ?? ''}`}
      aria-label={L(`${total} Mut-Herzen`, `${total} tim quyết tâm`, `${total} courage hearts`)}
    >
      <Heart size={26} />
      <span className="text-xl font-black text-[#c0393d] tabular-nums">{total}</span>
    </span>
  )
}
