import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { GoldButton, pose } from './Adventure'
import { InkChest, InkStar } from './inkIcons'
import { MAP_PIECES, TreasureCrop } from './TreasureMap'
import MapPuzzle from './MapPuzzle'
import { playGameSound } from '../lib/gameAudio'
import { loadProfile } from '../lib/profile'
import { mapPlaced, placeOnMap } from '../lib/treasureMap'
import { L } from '../lib/i18n'
import '../pages/settings.css'
import './chapter-postcard.css'

const chime = (sound: 'success') => { if (loadProfile()?.chime ?? true) playGameSound(sound) }

function useSheet(onClose: () => void) {
  const [closing, setClosing] = useState(false)
  const close = () => { setClosing(true); setTimeout(onClose, 260) }
  useEffect(() => {
    const els = [document.documentElement, document.body], o = els.map(e => e.style.overflow)
    els.forEach(e => { e.style.overflow = 'hidden' })
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    window.addEventListener('keydown', key)
    return () => { els.forEach((e, i) => { e.style.overflow = o[i] }); window.removeEventListener('keydown', key) }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return { closing, close }
}

/** Right after the day's first minute: the treasure map opens with the day's piece below it, to put in by hand.
    "Later" leaves it waiting on the Games page. */
export default function TreasureSheet({ day, onClose }: { day: number; onClose: () => void }) {
  const [placed, setPlaced] = useState(mapPlaced)
  const [card, setCard] = useState(false)
  const { closing, close } = useSheet(onClose)
  const place = (d: number) => {
    const next = placeOnMap(d)
    setPlaced(next)
    if (next.length === MAP_PIECES) setTimeout(() => setCard(true), 1300)
  }
  const waiting = placed.includes(day) ? [] : [day]

  return createPortal(<div className={`adv-page is-flow is-ink ct tms ${closing ? 'is-closing' : ''}`} role="dialog" aria-modal="true" aria-label={L('Schatzkarte', 'Bản đồ kho báu', 'Treasure map')}>
    <div className="adv-col">
      <header className="ct-top">
        <button type="button" className="adv-sq ct-x" aria-label={L('Schließen', 'Đóng', 'Close')} onClick={close}><X size={24} strokeWidth={3} /></button>
        <p className="ct-tag">{L(`Tag ${day} · neues Kartenteil`, `Ngày ${day} · mảnh bản đồ mới`, `Day ${day} · new map piece`)}</p>
        <i className="ct-gap" />
      </header>
      <h1>{L('Deine Schatzkarte', 'Bản đồ kho báu của bạn', 'Your treasure map')}</h1>
      <MapPuzzle placed={placed} waiting={waiting} onPlaced={place} frame="tms-board" />
      <footer className="ct-foot">{waiting.length ? <button type="button" className="pc-later" onClick={close}>{L('Später', 'Để sau', 'Later')}</button>
        : <GoldButton next onClick={close}>{L('Weiter', 'Tiếp tục', 'Continue')}</GoldButton>}</footer>
    </div>
    {card && <TreasurePostcard onClose={() => setCard(false)} />}
  </div>, document.body)
}

/** Day 90, the last piece: the X by the lighthouse shows where the chest is. It opens after the second self-test (pages/Treasure.tsx).
    `go`: the way there, when it is open already; without it the day simply goes on. */
export function TreasurePostcard({ onClose, go }: { onClose: () => void; go?: { label: string; run: () => void } }) {
  const { closing, close } = useSheet(onClose)
  useEffect(() => chime('success'), [])
  return createPortal(<div className={`adv-page is-flow is-ink ct pc ${closing ? 'is-closing' : ''}`} role="dialog" aria-modal="true" aria-label={L('Postkarte', 'Thiệp', 'Postcard')}>
    <div className="adv-col">
      <header className="ct-top">
        <button type="button" className="adv-sq ct-x" aria-label={L('Schließen', 'Đóng', 'Close')} onClick={close}><X size={24} strokeWidth={3} /></button>
        <p className="ct-tag">{L('90 Tage · 90 Teile', '90 ngày · 90 mảnh', '90 days · 90 pieces')}</p>
        <i className="ct-gap" />
      </header>
      <h1>{L('Hier liegt der Schatz!', 'Kho báu ở đây!', 'Here is the treasure!')}</h1>
      <article className="ct-card is-new">
        <figure className="pc-map"><TreasureCrop /><InkChest /></figure>
        <span className="ct-stamp" aria-hidden="true"><InkStar /></span>
        <p className="ct-note">{L('Deine Karte ist ganz! Beim Leuchtturm steht eine Truhe. Darin liegt dein Gleichgewichts-Code. Nach deinem zweiten Selbsttest geht sie auf.',
          'Bản đồ đã trọn vẹn! Cạnh hải đăng có một chiếc rương, trong đó là mật mã cân bằng của bạn. Làm xong bài tự kiểm tra lần hai, rương sẽ mở.',
          'Your map is whole! By the lighthouse stands a chest, and inside lies your balance code. It opens after your second self-test.')}</p>
        <p className="pc-sign"><img src={pose('face')} alt="" />Vestibu</p>
      </article>
      <footer className="ct-foot">{go ? <><GoldButton next onClick={go.run}>{go.label}</GoldButton><button type="button" className="pc-later" onClick={close}>{L('Später', 'Để sau', 'Later')}</button></>
        : <GoldButton next onClick={close}>{L('Weiter', 'Tiếp tục', 'Continue')}</GoldButton>}</footer>
    </div>
  </div>, document.body)
}
