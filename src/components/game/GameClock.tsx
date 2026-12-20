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
// Countdown on the exercise video: white disc, gold ring that fills, big seconds and a small unit.
// The last five seconds turn coral and pulse gently (no pulse with reduced motion).
export function PracticeClock({ progress, label, size = 76 }: { progress: number; label: string; size?: number }) {
  const secs = parseInt(label, 10)
  const r = 31, c = 2 * Math.PI * r
  const clamped = Math.max(0, Math.min(1, progress))
  const ending = Number.isFinite(secs) && secs > 0 && secs <= 5
  const ring = ending ? '#ff5a5f' : '#ffc800'
  return (
    <div className={`practice-clock${ending ? ' is-ending' : ''}`} style={{ width: size, height: size }} role="timer" aria-label={label}>
      <svg width={size} height={size} viewBox="0 0 76 76" aria-hidden="true">
        <circle cx="38" cy="38" r="36" fill="#fff" />
        <circle cx="38" cy="38" r={r} fill="none" stroke="#f1ece0" strokeWidth="7" />
        <circle cx="38" cy="38" r={r} fill="none" stroke={ring} strokeWidth="7" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - clamped)} transform="rotate(-90 38 38)" className="g-clock-ring" />
      </svg>
      <span className="practice-clock-text" style={{ color: ending ? '#ff5a5f' : '#3c3c3c' }}>
        <b>{Number.isFinite(secs) ? secs : label}</b>
        <small>{label.replace(/^\d+\s*/, '') || 's'}</small>
      </span>
    </div>
  )
}
