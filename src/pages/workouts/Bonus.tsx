import { useLayoutEffect, useRef } from 'react'
import { Bits, ink, Place, starPath } from '../../components/storyProps'
import { VestibuMotion } from '../../components/VestibuMotion'
import { categoryLabel, type BonusExercise } from '../../data/program'
import { L } from '../../lib/i18n'

// Day 7, 14, 21 … 84: keep one exercise of the week as a favourite. Vestibu stands at a wall with an empty picture frame;
// what you touch appears in it, a star seals it. Look and timing are in favorite.css.
/** `opening`: 0 choosing, 1 the star is on its way, 2 sealed. */
export function FavoriteWall({ chosen, hit, opening }: { chosen: BonusExercise | null; hit: number | null; opening: 0 | 1 | 2 }) {
  const title = chosen?.titel ?? '', text = useRef<HTMLParagraphElement>(null)
  useLayoutEffect(() => { // as large as the frame allows, in three lines at most
    const p = text.current, b = p?.querySelector('b'), room = (p?.parentElement?.clientHeight ?? 0) - 30
    if (p && b) for (let size = 25; size >= 12; size--) { b.style.fontSize = `${size}px`; if (p.offsetHeight <= room && b.scrollWidth <= b.clientWidth && (size < 16 || b.offsetHeight < size * 1.08 * 3.5)) break }
  }, [title])
  return <>
    <div className="fv-room"><Place name="gallery" /></div>
    <div className={`fv-frame${opening ? ' is-kept' : ''}`} aria-hidden="true">
      <div className="fv-swing" key={hit ?? 'none'}>
        <svg className="fv-nail" viewBox="0 0 100 40"><path d="M12 40L50 8L88 40" fill="none" {...ink} strokeWidth={2.600} /><circle cx="50" cy="8" r="5.500" fill="#ffc53d" {...ink} strokeWidth={2.600} /></svg>
        <div className="fv-paper">{chosen
          ? <p ref={text}><b>{title}</b>{chosen.kategorie && <small>{categoryLabel(chosen.kategorie)}</small>}</p>
          : <svg viewBox="-32 -32 64 64"><path d={starPath(27)} fill="none" stroke="#c9a873" strokeWidth="3.400" strokeDasharray="5.500 6" strokeLinecap="round" strokeLinejoin="round" /></svg>}</div>
        {!!opening && <svg className="fv-star" viewBox="-32 -32 64 64"><path d={starPath(27)} fill="#ffc53d" {...ink} /><path d="M-9 -6Q-7 -12 -3 -15" fill="none" stroke="#fff3c4" strokeWidth="4" strokeLinecap="round" /></svg>}
      </div>
      {opening === 2 && <svg className="fv-bits" viewBox="-310 -310 620 620"><Bits x={-40} y={60} from={0} /></svg>}
    </div>
    <div className="fv-him"><VestibuMotion key={hit ?? 'none'} act="choose" className={opening ? 'is-go' : chosen ? 'is-shown' : ''} /></div>
  </>
}

export function FavoriteList({ choices, hit, onPick }: { choices: BonusExercise[]; hit: number | null; onPick: (i: number) => void }) {
  return <div className="fv-list" role="radiogroup" aria-label={L('Lieblingsübung', 'Bài yêu thích', 'Favourite')}>
    {choices.map((c, i) => <button type="button" role="radio" aria-checked={i === hit} key={c.id} onClick={() => onPick(i)}>{c.titel}
      {i === hit && <svg viewBox="-32 -32 64 64" aria-hidden="true"><path d={starPath(27)} fill="#e4613f" {...ink} strokeWidth={5} /></svg>}</button>)}
  </div>
}
