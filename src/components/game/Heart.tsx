import { useHearts } from '../../lib/progress'
import { L } from '../../lib/i18n'

// The one FitJoy reward: a resolve heart (tim quyết tâm). Warm coral with a gold rim and a
// gloss highlight — a cartoon game object, not the lucide line heart.
export function Heart({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className={className} aria-hidden="true">
      <path
        d="M20 35C8 27 4 20 4 14 4 8.5 8 5 12.5 5 16 5 18.6 7 20 9.4 21.4 7 24 5 27.5 5 32 5 36 8.5 36 14c0 6-4 13-16 21Z"
        fill="#ff5a5f" stroke="#e0a000" strokeWidth="2.5" strokeLinejoin="round"
      />
      <path d="M12 11c-2 1.4-3 3.4-2.6 6" fill="none" stroke="#ffd6d8" strokeWidth="3" strokeLinecap="round" opacity="0.85" />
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
