import { Check } from 'lucide-react'
import { L } from '../../lib/i18n'

// A single embossed clock badge: brass-gold ring with clock hands. State colours its face:
// done = mint + check, current = gold, upcoming = neutral cream (no red/lock pressure).
export function MinuteBadge({ state, size = 44 }: { state: 'done' | 'current' | 'upcoming'; size?: number }) {
  const face = state === 'done' ? '#32b49a' : state === 'current' ? '#ffd23f' : '#fbf4e4'
  const faceTop = state === 'done' ? '#5fd3bf' : state === 'current' ? '#ffe27a' : '#fffaf0'
  const rim = state === 'done' ? '#1c8e78' : state === 'current' ? '#e0a000' : '#d8c39a'
  const ink = state === 'upcoming' ? '#b49a6a' : state === 'done' ? '#0b4a54' : '#5a3d00'
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <ellipse cx="24" cy="43" rx="15" ry="3.5" fill="#0b4a54" opacity="0.15" />
      <circle cx="24" cy="23" r="19" fill={rim} />
      <circle cx="24" cy="22" r="16.5" fill={face} />
      <path d="M11 15a16.5 16.5 0 0 1 26 0Z" fill={faceTop} opacity="0.65" />
      {state === 'done' ? (
        <g stroke="#ffffff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M17 23l5 5 9-10" />
        </g>
      ) : (
        <g stroke={ink} strokeWidth="2.6" strokeLinecap="round" fill="none">
          <path d="M24 22V13M24 22l6 4" />
          <circle cx="24" cy="22" r="1.6" fill={ink} stroke="none" />
        </g>
      )}
    </svg>
  )
}

// The day's three fixed minute milestones (spec A). `done` = minutes recorded so far.
export function MinuteMilestones({ done, className }: { done: number; className?: string }) {
  return (
    <div className={`flex items-center ${className ?? ''}`} role="img" aria-label={L(`Minute ${Math.min(done, 3)} von 3`, `Phút ${Math.min(done, 3)}/3`)}>
      {[1, 2, 3].map(slot => (
        <span key={slot} className="inline-flex items-center">
          {slot > 1 && <span aria-hidden className={`-mx-0.5 h-1 w-4 ${done >= slot ? 'bg-[#299f89]' : 'bg-[#d9cdaa]'}`} />}
          <MinuteBadge state={slot <= done ? 'done' : slot === done + 1 ? 'current' : 'upcoming'} />
        </span>
      ))}
    </div>
  )
}

// Small brass corner clock for the practice screen: a sweeping ring over a 60s session.
// `progress` is 0..1; `label` is the dynamic, localizable seconds text (never baked in).
export function PracticeClock({ progress, label, size = 64 }: { progress: number; label: string; size?: number }) {
  const r = 26
  const c = 2 * Math.PI * r
  const clamped = Math.max(0, Math.min(1, progress))
  return (
    <div className="relative inline-flex items-center justify-center" aria-label={label} role="timer">
      <svg width={size} height={size} viewBox="0 0 64 64">
        <ellipse cx="32" cy="60" rx="20" ry="4" fill="#0b4a54" opacity="0.15" />
        <circle cx="32" cy="30" r="30" fill="var(--ui-edge)" />
        <circle cx="32" cy="29" r="27" fill="var(--ui-card)" />
        <path d="M9 18a27 27 0 0 1 46 0Z" fill="var(--ui-soft)" opacity="0.6" />
        <circle cx="32" cy="29" r={r} fill="none" stroke="var(--ui-line)" strokeWidth="5" opacity="0.6" />
        <circle
          cx="32" cy="29" r={r} fill="none" stroke="var(--ui-action)" strokeWidth="5" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - clamped)} transform="rotate(-90 32 29)"
          className="g-clock-ring"
        />
      </svg>
      <span className="absolute text-[15px] font-black text-[var(--ui-ink)] tabular-nums">{label}</span>
    </div>
  )
}
