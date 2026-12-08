import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Vestibu from '../components/Vestibu'
import { GameButton, Heart, MinuteMilestones, SpeechBubble } from '../components/game'
import { dayTitle, storyBeat } from '../data/story'
import { SESSIONS_PER_DAY } from '../data/program'
import { addHeart, hasHeart, sessionsDone, useCompleted } from '../lib/progress'
import { L } from '../lib/i18n'

// V3 Home / Daily Story — the first in-app screen (spec §5-A). Shows today's story, the day
// and minute objects, Vestibu, a voluntary resolve-heart button and the "Continue" action.
// NOTE: the dedicated 9-frame chin-rest Vestibu sprite is still to be generated; we use the
// existing "think" clip (hand to chin) as the closest approved asset until then.
export default function DailyStory() {
  const { current } = useCompleted()
  const navigate = useNavigate()
  const day = current
  const done = sessionsDone(day)
  const slot = Math.min(SESSIONS_PER_DAY, done + 1) as 1 | 2 | 3
  const next = Math.min(SESSIONS_PER_DAY, done + 1)
  const title = dayTitle(day)
  const beat = storyBeat(day, 1)

  const [claimed, setClaimed] = useState(hasHeart(day, slot, 'resolve'))
  const [fly, setFly] = useState<{ x: number; y: number; dx: number; dy: number } | null>(null)
  const resolveBtn = useRef<HTMLButtonElement>(null)
  const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

  const [imgOk, setImgOk] = useState(true)

  // Voluntary "I did it!" — one resolve heart per eligible minute, idempotent. Never required.
  function resolve() {
    const added = addHeart(day, slot, 'resolve')
    setClaimed(true)
    if (!added || reduced) return
    const b = resolveBtn.current?.getBoundingClientRect()
    const wallet = document.getElementById('heart-wallet')?.getBoundingClientRect()
    if (!b || !wallet) return
    const x = b.left + b.width / 2, y = b.top + b.height / 2
    setFly({ x, y, dx: wallet.left + wallet.width / 2 - x, dy: wallet.top + wallet.height / 2 - y })
    document.getElementById('heart-wallet')?.classList.add('g-wallet-bump')
    setTimeout(() => {
      setFly(null)
      document.getElementById('heart-wallet')?.classList.remove('g-wallet-bump')
    }, 720)
  }

  return (
    <div className="mx-auto flex max-w-[440px] flex-col gap-4 px-4 pt-2 pb-8">
      {/* Day badge (calendar card) + the minute milestone clocks */}
      <div className="flex items-center justify-between gap-3">
        <span className="inline-flex flex-col items-center overflow-hidden rounded-2xl bg-white leading-none shadow-[0_4px_0_#dde8e8]">
          <span className="w-full bg-[#13707e] px-4 py-1 text-center text-[11px] font-black uppercase tracking-[0.12em] text-white">{L('Tag', 'Ngày')}</span>
          <span className="px-5 py-1.5 text-2xl font-black text-[#13707e] tabular-nums">{String(day).padStart(2, '0')}</span>
        </span>
        <MinuteMilestones done={done} />
      </div>

      {/* Headline + story art */}
      <h1 className="text-center text-2xl leading-8 font-black text-[#111c2d]">{L(title.de, title.vi)}</h1>
      {imgOk && (
        <img
          src={`${import.meta.env.BASE_URL}story/day${day}.webp`}
          alt=""
          draggable={false}
          onError={() => setImgOk(false)}
          className="mx-auto w-full max-w-[340px] rounded-[26px] object-cover shadow-[0_6px_18px_rgba(11,74,84,0.16)]"
        />
      )}

      {/* Vestibu + the day's line */}
      <div className="flex items-end gap-2">
        <Vestibu mood="think" className="w-24 shrink-0" />
        <SpeechBubble tail="left" className="mb-3 flex-1">
          <p className="font-bold" role="status">{L(beat.de, beat.vi)}</p>
        </SpeechBubble>
      </div>

      {/* Actions */}
      <div className="mt-1 flex flex-col gap-3">
        <button
          ref={resolveBtn}
          type="button"
          onClick={resolve}
          aria-label={L('Ich schaffe das!', 'Mình làm được!')}
          className={`g-btn g-btn--cream g-btn--block ${claimed ? 'opacity-70' : ''}`}
        >
          <Heart size={24} />
          {claimed ? L('Geschafft!', 'Đã ghi nhận!') : L('Ich schaffe das!', 'Mình làm được!')}
        </button>
        <GameButton
          variant="gold"
          block
          onClick={() => navigate(`/workouts/${day}?session=${next}`)}
          aria-label={L('Weiter', 'Tiếp tục')}
        >
          {done >= SESSIONS_PER_DAY ? L('Nochmal üben', 'Tập lại') : L('Weiter', 'Tiếp tục')}
        </GameButton>
      </div>

      {fly && (
        <span
          className="g-heart-fly pointer-events-none fixed z-50"
          style={{ left: fly.x, top: fly.y, ['--g-fx' as string]: `${fly.dx}px`, ['--g-fy' as string]: `${fly.dy}px` }}
        >
          <Heart size={30} />
        </span>
      )}
    </div>
  )
}
