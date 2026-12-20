import { useEffect, useRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { Play, type LucideIcon } from 'lucide-react'
import { APP_NAME, L, uiLang, type Lang } from '../lib/i18n'
import { HeartWallet } from './game'
import '../adventure-ui.css'
import '../adventure-flow.css'
import '../ink.css'

// Building blocks of the Adventure mockups (Onboarding V8, Prototype V3.1, Selbsttest V5), shared by all screens.

/** The app's name in the language of the app (or `lang`, while it is being chosen). `small` keeps it on one line. */
export function Brand({ small, corner, lang = uiLang }: { small?: boolean; corner?: boolean; lang?: Lang }) {
  const [first, main, end] = APP_NAME[lang]
  return <p lang={lang} translate="no" className={`adv-brand ${small ? 'is-line' : ''} ${corner ? 'is-corner' : ''}`}>{small ? first : first && <small>{first}</small>}{main}<span>{end}</span></p>
}

/** Full-screen island with a centred column. `onBack` adds a back key. `compact` leaves more room for longer forms, `vivid` shows the island in full colour. */
export function IslandScene({ compact, vivid, ink, lang, onBack, children }: { compact?: boolean; vivid?: boolean; ink?: boolean; lang?: string; onBack?: () => void; children: ReactNode }) {
  return (
    <main className={`adv-island ${compact ? 'is-compact' : ''} ${vivid ? 'is-vivid' : ''} ${ink ? 'is-ink' : ''}`} lang={lang}>
      <img src="/map/island-warm.webp" alt="" className="adv-bg" />
      {onBack && <div className="adv-back"><BackKey onClick={onBack} /></div>}
      {children}
    </main>
  )
}

export function Field({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <div className="adv-field">
      <span className="adv-seal" aria-hidden="true"><Icon size={20} strokeWidth={2.8} /></span>
      {children}
    </div>
  )
}

/** Gold main button. Default: medal and double arrow; `art`: icon next to a centred label; `next`: plain label with an arrow. */
export function GoldButton({ busy, disabled, icon, art, next, className = '', children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { busy?: boolean; icon?: ReactNode; art?: ReactNode; next?: boolean }) {
  const spin = <span className="size-4 animate-spin rounded-full border-[3px] border-current border-t-transparent" />
  if (art || next) return <button type="button" {...rest} disabled={disabled || busy} className={`adv-gold is-mid ${className}`}>{busy ? spin : art}<span>{children}</span>{next && <i aria-hidden="true">›</i>}</button>
  return (
    <button type="button" {...rest} disabled={disabled || busy} className={`adv-gold ${className}`}>
      <span className="adv-medal" aria-hidden="true">{busy ? spin : icon ?? <Play size={16} fill="currentColor" />}</span>
      <span>{children}</span>
      <i aria-hidden="true">»</i>
    </button>
  )
}

// Props drawn for the mockup.
export const Compass = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 160 160" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="adv-brass" x2="0" y2="1"><stop stopColor="#ffebac" /><stop offset="1" stopColor="#b87930" /></linearGradient>
      <radialGradient id="adv-dial"><stop stopColor="#fff5da" /><stop offset="1" stopColor="#e4c78c" /></radialGradient>
    </defs>
    <rect x="67" y="4" width="26" height="25" rx="8" fill="url(#adv-brass)" stroke="#84501e" strokeWidth="3" />
    <circle cx="80" cy="85" r="68" fill="#855425" />
    <circle cx="80" cy="79" r="65" fill="url(#adv-brass)" stroke="#fff0bb" strokeWidth="2" />
    <circle cx="80" cy="79" r="54" fill="url(#adv-dial)" stroke="#936229" strokeWidth="3" />
    <path d="M80 34V45M80 113V124M35 79H46M114 79H125" stroke="#a6783d" strokeWidth="3" strokeLinecap="round" />
    <path d="M95 41L91 89 65 117 69 69Z" fill="#3b7774" stroke="#315c56" strokeWidth="2" />
    <path d="M95 41L91 89 69 69Z" fill="#c87748" />
    <circle cx="80" cy="79" r="6" fill="#f2cb75" stroke="#99672a" strokeWidth="2" />
  </svg>
)
export const Stopwatch = () => (
  <svg viewBox="0 0 64 64" aria-hidden="true">
    <rect x="24" y="1" width="16" height="8" rx="3" fill="#b48340" />
    <circle cx="32" cy="36" r="27" fill="#a96b2e" />
    <circle cx="32" cy="32" r="27" fill="#f5cb70" stroke="#ffe8a7" strokeWidth="2" />
    <circle cx="32" cy="32" r="20" fill="#fff1cd" stroke="#d0a45f" strokeWidth="2" />
    <path d="M32 17V32L42 38" fill="none" stroke="#805329" strokeWidth="4" strokeLinecap="round" />
  </svg>
)
export const Chest = () => (
  <svg viewBox="0 0 64 64" aria-hidden="true">
    <path d="M7 27Q7 7 28 7H37Q57 7 57 27V51Q57 57 51 57H13Q7 57 7 51Z" fill="#9a5c2a" stroke="#623b20" strokeWidth="3" />
    <path d="M8 28H56V48H8Z" fill="#b77936" />
    <path d="M17 9V56M46 9V56M8 29H56" stroke="#efbd5d" strokeWidth="7" />
    <rect x="26" y="24" width="13" height="14" rx="3" fill="#ffda74" stroke="#8e5c25" strokeWidth="2" />
    <circle cx="32.5" cy="30" r="2" fill="#8e5c25" />
  </svg>
)
export const Quote = () => (
  <svg viewBox="0 0 64 64" aria-hidden="true">
    <path d="M8 7H56V47H32L20 58V47H8Z" fill="#fff2cd" stroke="#b7863e" strokeWidth="3" strokeLinejoin="round" />
    <path d="M19 18H29V29H24L19 37V18ZM35 18H45V29H40L35 37V18Z" fill="#b98943" />
  </svg>
)
export const RulerProp = () => (
  <svg viewBox="0 0 64 64" aria-hidden="true">
    <path d="M8 25L50 8 57 23 15 40Z" fill="#edc47b" stroke="#936229" strokeWidth="3" />
    <path d="M17 25L21 33M27 21L31 29M37 17L41 25M47 13L51 21" stroke="#936229" strokeWidth="3" />
  </svg>
)
export const ChairProp = () => (
  <svg viewBox="0 0 64 64" aria-hidden="true">
    <path d="M19 5H43V29H19ZM12 31H51V39H12ZM17 39V58M45 39V58" fill="#d5a26c" stroke="#86522e" strokeWidth="5" strokeLinejoin="round" />
  </svg>
)

// ---- Vestibu, drawn like the client's picture (public/vestibu/line, made by scripts/vestibu-line-art.mjs) ----
export type Pose = 'lean' | 'cheer-half' | 'arms' | 'wave' | 'chair' | 'cheer' | 'point' | 'face' | 'easier' | 'same' | 'harder'
export const pose = (name: Pose) => `${import.meta.env.BASE_URL}vestibu/line/${name}.webp`

const MOUTHS = {
  uncomfortable: 'M120 246Q140 230 160 240', tired: 'M122 242Q141 235 160 237', neutral: 'M122 240L160 236',
  okay: 'M118 235Q142 255 163 229', great: 'M116 232Q143 238 166 227Q163 256 143 256Q122 256 116 232Z',
}
export type FaceMood = keyof typeof MOUTHS
/** Vestibu's head with one of five moods: four open loops and one spiral, as in the client's drawing. */
export function MoodFace({ mood }: { mood: FaceMood }) {
  const loops = <><ellipse cx="62" cy="146" rx="42" ry="44" /><ellipse cx="122" cy="80" rx="53" ry="66" /><ellipse cx="226" cy="120" rx="47" ry="36" transform="rotate(-32 226 120)" /></>
  return <svg viewBox="0 0 290 290" aria-hidden="true" strokeLinecap="round" strokeLinejoin="round" fill="none">
    <g stroke="#62301a" strokeWidth="34">{loops}</g>
    <path d="M50 176C70 150 110 150 140 152 180 140 230 122 262 152 296 186 284 240 232 250 206 254 190 272 150 273 96 275 48 236 50 176Z" fill="#fdbe8d" stroke="#62301a" strokeWidth="7" />
    <g stroke="#fdbe8d" strokeWidth="21">{loops}</g>
    <ellipse cx="126" cy="116" rx="19" ry="42" stroke="#62301a" strokeWidth="31" /><ellipse cx="126" cy="116" rx="19" ry="42" stroke="#fdbe8d" strokeWidth="18" />
    <path d="M60 178C84 158 118 162 142 160 176 152 214 140 240 152" stroke="#fdbe8d" strokeWidth="15" />
    <path d="M196 176Q222 144 256 166 282 194 258 226 232 246 212 226 198 204 216 190 236 180 244 196 244 210 230 208" stroke="#62301a" strokeWidth="6.5" />
    <ellipse cx="88" cy="238" rx="13" ry="9" fill="#f99a7c" opacity=".75" /><ellipse cx="184" cy="222" rx="11" ry="8" fill="#f99a7c" opacity=".75" />
    {mood === 'tired'
      ? <path d="M92 210Q102 218 112 209M144 200Q154 208 164 198" stroke="#4d2413" strokeWidth="6" />
      : <><ellipse cx="102" cy="208" rx="7.5" ry="11" fill="#4d2413" /><ellipse cx="154" cy="199" rx="7.5" ry="11" fill="#4d2413" /><circle cx="104.5" cy="204" r="2.6" fill="#fff" /><circle cx="156.5" cy="195" r="2.6" fill="#fff" /></>}
    <path d={mood === 'uncomfortable' ? 'M86 186L108 190M142 184L162 174' : 'M86 190Q96 180 107 184M142 177Q152 170 163 175'} stroke="#62301a" strokeWidth="5" />
    <path d={MOUTHS[mood]} stroke="#62301a" strokeWidth="6" fill={mood === 'great' ? '#b64a34' : 'none'} />
  </svg>
}

// ---- Page frame ----
/** Teal page with a centred phone-wide column, used by every screen after sign-in. */
export function Page({ className = '', children }: { className?: string; children: ReactNode }) {
  return <main className={`adv-page is-flow ${className}`}><div className="adv-col">{children}</div></main>
}
export const Chevron = ({ flip }: { flip?: boolean }) => <svg viewBox="0 0 24 24" width="22" aria-hidden="true" style={flip ? { transform: 'scaleX(-1)' } : undefined}><path d="M15 4.5 7.5 12 15 19.5" fill="none" stroke="currentColor" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
export const BackKey = ({ onClick }: { onClick: () => void }) => <button type="button" className="adv-sq" aria-label={L('Zurück', 'Quay lại')} onClick={onClick}><Chevron /></button>
/** Back key, a gold sign or the minute nodes, and the hearts. */
export function TopBar({ onBack, title, icon, children, right }: { onBack?: () => void; title?: ReactNode; icon?: ReactNode; children?: ReactNode; right?: ReactNode }) {
  return <header className="adv-top">
    {onBack ? <BackKey onClick={onBack} /> : <span className="adv-side" />}
    {title ? <h1 className="adv-title">{icon}{title}</h1> : children}
    {right ?? <span className="adv-side" />}
  </header>
}
/** Progress as one bar in `count` parts; `at` is the current one (1-based), `part` is how much of the current part is done (0–1). */
export function Trail({ count, at, done = at - 1, part = 0.5, label }: { count: number; at: number; done?: number; part?: number; label: string }) {
  const filled = (n: number) => n <= done ? 1 : n === at ? part : 0
  return <div className="adv-trail" role="img" aria-label={label}>
    {Array.from({ length: count }, (_, i) => <span key={i}><i style={{ width: `${filled(i + 1) * 100}%` }} /></span>)}
  </div>
}
export function Hearts() {
  return <span className="adv-hearts"><HeartWallet /></span>
}
/** Vestibu leaning in from the left with a speech bubble. */
export function Says({ as = 'wave', kicker = 'Vestibu', className = '', children }: { as?: Pose; kicker?: ReactNode; className?: string; children: ReactNode }) {
  return <div className={`adv-says ${className}`}>
    <img src={pose(as)} alt="" draggable={false} />
    <div className="adv-word" aria-live="polite"><small>{kicker}</small>{children}</div>
  </div>
}
export function Plain({ className = '', ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" {...rest} className={`adv-plain ${className}`} />
}
/** Quiet button for "not today" and "later". */
export function Skip(props: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" {...props} className="adv-skip" />
}
/** Round tile key of the practice screen: icon tile with its name below. */
export function Key({ art, tone = '', className = '', children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { art: ReactNode; tone?: 'is-main' | 'is-green' | '' }) {
  return <button type="button" {...rest} className={`adv-key ${tone} ${className}`}><span>{art}</span>{children}</button>
}
/** Gold play disc used on videos and buttons. */
export const PlayDisc = () => <i className="adv-disc" aria-hidden="true">▶</i>
/** Cream sheet over the page. Closes with Escape, the cross or a tap outside. */
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { const dialog = ref.current!; dialog.showModal(); return () => dialog.close() }, [])
  return <dialog ref={ref} className="adv-sheet-box" aria-label={title} onCancel={e => { e.preventDefault(); onClose() }} onClick={e => { if (e.target === e.currentTarget) onClose() }}>
    <div>
      <header><h2>{title}</h2><button type="button" aria-label={L('Schließen', 'Đóng')} onClick={onClose}>×</button></header>
      {children}
    </div>
  </dialog>
}
/** Numbered strip like the guide sheet of the mockup. */
export function Steps({ items }: { items: string[] }) {
  return <ol className="adv-steps">{items.map((step, i) => <li key={i}><b>{i + 1}</b><span>{step}</span></li>)}</ol>
}
