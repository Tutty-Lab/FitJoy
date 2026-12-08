import { useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Heart, HeartWallet, MinuteBadge } from '../components/game'
import BackArrow from '../components/BackArrow'
import { dayTitle } from '../data/story'
import { regionFor } from '../data/story'
import { affirmationFor } from '../data/program'
import { heartsOnDay, reflectionOf, sessionsDone, setComparison, setMood, useCompleted } from '../lib/progress'
import type { Comparison, Mood } from '../lib/profile'
import { L } from '../lib/i18n'

// Five Vestibu expressions for the mood question. Placeholder poses reuse existing clip
// posters; the dedicated five-expression mascot set should be generated (see asset manifest).
const MOODS: { key: Mood; img: string; de: string; vi: string }[] = [
  { key: 'uncomfortable', img: 'sad', de: 'Unwohl', vi: 'Khó chịu' },
  { key: 'tired', img: 'stretch', de: 'Etwas müde', vi: 'Hơi mệt' },
  { key: 'neutral', img: 'wave', de: 'Normal', vi: 'Bình thường' },
  { key: 'okay', img: 'thumbs', de: 'Ganz gut', vi: 'Khá ổn' },
  { key: 'great', img: 'clap', de: 'Sehr gut', vi: 'Rất tốt' },
]
const COMPARE: { key: Comparison; de: string; vi: string }[] = [
  { key: 'harder', de: 'Schwerer', vi: 'Khó hơn' },
  { key: 'same', de: 'Wie zuvor', vi: 'Như lần trước' },
  { key: 'easier', de: 'Leichter', vi: 'Dễ hơn' },
]

export default function Journal() {
  const { day: dayParam } = useParams()
  const { completed } = useCompleted()
  const navigate = useNavigate()
  // Only experienced days get a page — never empty pages for days not yet practised (spec G).
  const pages = useMemo(() => [...new Set(completed)].filter(d => d >= 1 && d <= 90).sort((a, b) => a - b), [completed])

  const wanted = Number(dayParam)
  const initial = Number.isInteger(wanted) && pages.includes(wanted) ? wanted : pages[pages.length - 1]
  const [day, setDay] = useState<number | undefined>(initial)
  const [dir, setDir] = useState<'next' | 'prev'>('next')
  const touch = useRef<{ x: number; y: number } | null>(null)

  if (!pages.length || day === undefined) {
    return (
      <div className="mx-auto flex min-h-dvh max-w-[440px] flex-col items-center justify-center gap-4 px-6 text-center">
        <img src={`${import.meta.env.BASE_URL}vestibu/sticker-guide.webp`} alt="" className="w-28" draggable={false} />
        <p className="text-lg font-bold text-[#4a3718]">{L('Dein Tagebuch füllt sich mit jeder Minute, die du übst.', 'Nhật ký sẽ dày lên theo mỗi phút bạn luyện tập.')}</p>
        <Link to="/" className="g-btn g-btn--gold">{L('Zur Startseite', 'Về màn chính')}</Link>
      </div>
    )
  }

  const idx = pages.indexOf(day)
  const go = (to: number) => { if (to < 0 || to >= pages.length) return; setDir(to > idx ? 'next' : 'prev'); setDay(pages[to]) }
  const hasPrevDay = idx > 0 // a comparison only makes sense once an earlier day exists

  const refl = reflectionOf(day)
  const region = regionFor(day)
  const title = dayTitle(day)
  const done = sessionsDone(day)

  const onDown = (e: React.PointerEvent) => { touch.current = { x: e.clientX, y: e.clientY } }
  const onUp = (e: React.PointerEvent) => {
    if (!touch.current) return
    const dx = e.clientX - touch.current.x, dy = e.clientY - touch.current.y
    touch.current = null
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? idx + 1 : idx - 1)
  }

  return (
    <div className="mx-auto min-h-dvh max-w-[440px] px-3 pt-[calc(env(safe-area-inset-top)+8px)] pb-6" style={{ background: 'linear-gradient(#f3ece0,#e7dcc8)' }}>
      {/* Floating chrome */}
      <div className="mb-3 flex items-center justify-between">
        <button type="button" onClick={() => navigate('/')} aria-label={L('Zurück', 'Quay lại')} className="grid size-11 place-items-center rounded-full bg-white/90 shadow-[0_3px_8px_rgba(90,70,40,0.2)]"><BackArrow /></button>
        <HeartWallet />
      </div>

      {/* Leather book */}
      <div className="relative rounded-[22px] p-3 shadow-[0_8px_20px_rgba(74,55,24,0.3)]" style={{ background: 'linear-gradient(145deg,#8a5a34,#5f3c22)' }}>
        <span className="absolute -top-1 right-7 h-10 w-6 rounded-b-md bg-[#cc5e61] shadow-[0_2px_4px_rgba(0,0,0,0.25)]" aria-hidden />
        <div
          key={day}
          className={dir === 'next' ? 'g-page-next' : 'g-page-prev'}
          onPointerDown={onDown}
          onPointerUp={onUp}
          style={{ transformOrigin: 'left center' }}
        >
          <div className="flex flex-col gap-3 rounded-[16px] bg-[#fffaf0] p-4 shadow-[inset_0_0_0_1px_#eaddc2]">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-[#13707e] px-3 py-1 text-sm font-black text-white">{L('Tag', 'Ngày')} {day}</span>
              <span className="text-sm font-bold text-[#8a6a3a]">{L(region.name.de, region.name.vi)}</span>
            </div>

            <h1 className="text-center text-xl leading-7 font-black text-[#4a3718]">{L(title.de, title.vi)}</h1>
            <img src={`${import.meta.env.BASE_URL}story/day${day}.webp`} alt="" draggable={false} className="mx-auto w-full max-w-[300px] rounded-[18px]" onError={e => { e.currentTarget.style.display = 'none' }} />

            <blockquote className="rounded-[16px] bg-[#e2f6f1] px-4 py-3 text-center text-[15px] font-bold text-[#0b4a54]">„{affirmationFor(day)}“</blockquote>

            {/* Minute trail (embossed clock badges) + hearts earned */}
            <div className="flex items-center justify-center gap-3">
              <div className="flex items-center gap-1">
                {[1, 2, 3].map(slot => (
                  <span key={slot} className="flex items-center">
                    {slot > 1 && <span className="mx-0.5 h-1 w-5 rounded-full border-b-2 border-dotted border-[#d8c39a]" aria-hidden />}
                    <MinuteBadge state={slot <= done ? 'done' : 'upcoming'} size={40} />
                  </span>
                ))}
              </div>
              <span className="inline-flex items-center gap-1 text-base font-black text-[#c0393d]"><Heart size={20} /> {heartsOnDay(day)}</span>
            </div>

            {/* Question 1 — mood */}
            <div className="mt-1">
              <p className="mb-2 text-center text-[15px] font-bold text-[#4a3718]">{L('Wie fühlst du dich heute?', 'Hôm nay bạn cảm thấy thế nào?')}</p>
              <div className="grid grid-cols-5 gap-1.5">
                {MOODS.map(m => (
                  <button key={m.key} type="button" aria-pressed={refl.mood === m.key} onClick={() => setMood(day, m.key)} className="g-chip flex flex-col items-center gap-1">
                    <img src={`${import.meta.env.BASE_URL}vestibu/${m.img}.jpg`} alt="" draggable={false} className="size-10 rounded-full object-cover" />
                    <span className="text-[11px] leading-tight font-bold text-[#6b4f2a]">{L(m.de, m.vi)}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Question 2 — comparison (never on the first experienced day) */}
            {hasPrevDay && (
              <div className="mt-1">
                <p className="mb-2 text-center text-[15px] font-bold text-[#4a3718]">{L('Wie war die Übung im Vergleich?', 'So với lần trước, bài tập hôm nay thế nào?')}</p>
                <div className="grid grid-cols-3 gap-2">
                  {COMPARE.map(c => (
                    <button key={c.key} type="button" aria-pressed={refl.comparison === c.key} onClick={() => setComparison(day, c.key)} className="g-chip py-2 text-sm font-bold text-[#6b4f2a]">
                      {L(c.de, c.vi)}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Page navigation */}
      <div className="mt-4 flex items-center justify-center gap-4">
        <button type="button" disabled={idx <= 0} onClick={() => go(idx - 1)} aria-label={L('Vorherige Seite', 'Trang trước')} className="grid size-12 place-items-center rounded-full bg-white/90 text-[#8a5a34] shadow-[0_3px_8px_rgba(90,70,40,0.2)] disabled:opacity-40"><ChevronLeft /></button>
        <span className="text-sm font-bold text-[#6b4f2a]">{idx + 1} / {pages.length}</span>
        <button type="button" disabled={idx >= pages.length - 1} onClick={() => go(idx + 1)} aria-label={L('Nächste Seite', 'Trang sau')} className="grid size-12 place-items-center rounded-full bg-white/90 text-[#8a5a34] shadow-[0_3px_8px_rgba(90,70,40,0.2)] disabled:opacity-40"><ChevronRight /></button>
      </div>
    </div>
  )
}
