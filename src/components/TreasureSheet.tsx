import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { GoldButton, pose } from './Adventure'
import { InkStar } from './inkIcons'
import { MAP_PIECES, TreasureCrop, TreasureMap } from './TreasureMap'
import { playGameSound } from '../lib/gameAudio'
import { loadProfile } from '../lib/profile'
import { mapPlaced, placeOnMap } from '../lib/treasureMap'
import { L } from '../lib/i18n'
import '../pages/settings.css'
import './chapter-postcard.css'

const chime = (sound: 'success' | 'sparkle') => { if (loadProfile()?.chime ?? true) playGameSound(sound) }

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

/** Right after the day's first minute: the treasure map opens and the day's piece flies into its place. */
export default function TreasureSheet({ day, onClose }: { day: number; onClose: () => void }) {
  const [placed, setPlaced] = useState(mapPlaced)
  const [coming, setComing] = useState<number | undefined>(() => placed.includes(day) ? undefined : day)
  const [landed, setLanded] = useState<number>()
  const [card, setCard] = useState(false)
  const { closing, close } = useSheet(() => { if (coming) placeOnMap(coming); onClose() })
  const land = (d: number) => {
    const next = placeOnMap(d)
    setPlaced(next); setComing(undefined); setLanded(d); chime('sparkle')
    if (next.length === MAP_PIECES) setTimeout(() => setCard(true), 1300)
  }
  const left = MAP_PIECES - placed.length

  return createPortal(<div className={`adv-page is-flow is-ink ct tms ${closing ? 'is-closing' : ''}`} role="dialog" aria-modal="true" aria-label={L('Schatzkarte', 'Bản đồ kho báu', 'Treasure map')}>
    <div className="adv-col">
      <header className="ct-top">
        <button type="button" className="adv-sq ct-x" aria-label={L('Schließen', 'Đóng', 'Close')} onClick={close}><X size={24} strokeWidth={3} /></button>
        <p className="ct-tag">{L(`Tag ${day} · neues Kartenteil`, `Ngày ${day} · mảnh bản đồ mới`, `Day ${day} · new map piece`)}</p>
        <i className="ct-gap" />
      </header>
      <h1>{L('Deine Schatzkarte', 'Bản đồ kho báu của bạn', 'Your treasure map')}</h1>
      <div className="tms-board"><TreasureMap days={placed} coming={coming} onLanded={land} landed={landed} here={day < MAP_PIECES ? day : undefined} /></div>
      <p className="tms-say" role="status">{coming ? L('Dein Kartenteil fliegt an seinen Platz …', 'Mảnh bản đồ đang bay về đúng chỗ …', 'Your piece is flying to its place …')
        : left ? <>{L('Geschafft! ', 'Xong! ', 'Done! ')}<mark>{L(`Noch ${left} Teile`, `Còn ${left} mảnh`, `${left} pieces more`)}</mark>{L(' bis zum Schatz.', ' nữa là tới kho báu.', ' to the treasure.')}</>
        : L('Die Karte ist ganz – der Schatz ist gefunden!', 'Bản đồ đã trọn vẹn – kho báu đã tìm thấy!', 'The map is whole – the treasure is found!')}</p>
      <footer className="ct-foot"><GoldButton next onClick={close}>{L('Weiter', 'Tiếp tục', 'Continue')}</GoldButton></footer>
    </div>
    {card && <TreasurePostcard onClose={() => setCard(false)} />}
  </div>, document.body)
}

/** Day 90, the last piece: a postcard from Vestibu with the X by the lighthouse. */
export function TreasurePostcard({ onClose }: { onClose: () => void }) {
  const { closing, close } = useSheet(onClose)
  useEffect(() => chime('success'), [])
  return createPortal(<div className={`adv-page is-flow is-ink ct pc ${closing ? 'is-closing' : ''}`} role="dialog" aria-modal="true" aria-label={L('Postkarte', 'Thiệp', 'Postcard')}>
    <div className="adv-col">
      <header className="ct-top">
        <button type="button" className="adv-sq ct-x" aria-label={L('Schließen', 'Đóng', 'Close')} onClick={close}><X size={24} strokeWidth={3} /></button>
        <p className="ct-tag">{L('90 Tage · 90 Teile', '90 ngày · 90 mảnh', '90 days · 90 pieces')}</p>
        <i className="ct-gap" />
      </header>
      <h1>{L('Du hast den Schatz gefunden!', 'Bạn đã tìm ra kho báu!', 'You found the treasure!')}</h1>
      <article className="ct-card is-new">
        <figure><TreasureCrop /></figure>
        <span className="ct-stamp" aria-hidden="true"><InkStar /></span>
        <p className="ct-note">{L('Die Karte ist ganz, und das X liegt beim Leuchtturm. Der Schatz ist dein Gleichgewichts-Code – Tag für Tag hast du ihn gefunden.',
          'Bản đồ đã trọn vẹn, dấu X nằm cạnh ngọn hải đăng. Kho báu chính là mật mã cân bằng – bạn đã tìm ra nó, từng ngày một.',
          'The map is whole, and the X lies by the lighthouse. The treasure is your balance code – you found it, day by day.')}</p>
        <p className="pc-sign"><img src={pose('face')} alt="" />Vestibu</p>
      </article>
      <footer className="ct-foot"><GoldButton next onClick={close}>{L('Weiter', 'Tiếp tục', 'Continue')}</GoldButton></footer>
    </div>
  </div>, document.body)
}
