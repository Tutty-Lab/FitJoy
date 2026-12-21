import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { GoldButton, pose } from './Adventure'
import { InkMap, InkStar } from './inkIcons'
import { picture, puzzleTitle } from './PuzzleBoard'
import { pictureMapDay } from '../data/mapPlaces'
import { playGameSound } from '../lib/gameAudio'
import { loadProfile } from '../lib/profile'
import { L } from '../lib/i18n'
import '../pages/settings.css'
import './chapter-postcard.css'

// Which places of the map light up with each picture (see pictureStops in data/mapPlaces).
const lights = () => [
  L('Auf der Karte leuchten jetzt Vestibus Haus und der Hafen.', 'Trên bản đồ, nhà Vestibu và bến cảng giờ đã sáng lên.', 'On the map, Vestibu’s house and the harbour now glow.'),
  L('Auf der Karte leuchtet jetzt der Wald.', 'Trên bản đồ, khu rừng giờ đã sáng lên.', 'On the map, the forest now glows.'),
  L('Auf der Karte leuchten jetzt die Küste und der Leuchtturm.', 'Trên bản đồ, bờ biển và hải đăng giờ đã sáng lên.', 'On the map, the coast and the lighthouse now glow.'),
]

/** A finished puzzle is a postcard from Vestibu: the whole picture, a star stamp, his few words and his signature.
    The gold button flies to the place on the map that now glows. Same paper card as the chapter postcard. */
export default function PicturePostcard({ phase, onClose }: { phase: number; onClose: () => void }) {
  const navigate = useNavigate()
  const [closing, setClosing] = useState(false)
  const close = () => { setClosing(true); setTimeout(onClose, 260) }
  useEffect(() => {
    if (loadProfile()?.chime ?? true) playGameSound('success')
    const els = [document.documentElement, document.body], o = els.map(e => e.style.overflow)
    els.forEach(e => { e.style.overflow = 'hidden' })
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    window.addEventListener('keydown', key)
    return () => { els.forEach((e, i) => { e.style.overflow = o[i] }); window.removeEventListener('keydown', key) }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const toMap = () => { setClosing(true); setTimeout(() => navigate(`/map?day=${pictureMapDay[phase]}`), 240) }

  return createPortal(<div className={`adv-page is-flow is-ink ct pc ${closing ? 'is-closing' : ''}`} role="dialog" aria-modal="true" aria-label={L('Postkarte', 'Thiệp', 'Postcard')}>
    <div className="adv-col">
      <header className="ct-top">
        <button type="button" className="adv-sq ct-x" aria-label={L('Schließen', 'Đóng', 'Close')} onClick={close}><X size={24} strokeWidth={3} /></button>
        <p className="ct-tag">{L('Bild geschafft!', 'Ghép xong tranh!', 'Picture complete!')}</p>
        <i className="ct-gap" />
      </header>
      <h1>{puzzleTitle(phase)}</h1>
      <article className="ct-card is-new">
        <figure><img src={picture(phase)} alt="" /></figure>
        <span className="ct-stamp" aria-hidden="true"><InkStar /></span>
        <p className="ct-note">{L('Dreißig Tage, dreißig Teile – dein Bild ist ganz!', '30 ngày, 30 mảnh – bức tranh đã trọn vẹn!', 'Thirty days, thirty pieces – your picture is whole!')} {lights()[phase]}</p>
        <p className="pc-sign"><img src={pose('face')} alt="" />Vestibu</p>
      </article>
      <footer className="ct-foot">
        <GoldButton art={<InkMap />} onClick={toMap}>{L('Auf der Karte ansehen', 'Xem trên bản đồ', 'See it on the map')}</GoldButton>
        <button type="button" className="pc-later" onClick={close}>{L('Später', 'Để sau', 'Later')}</button>
      </footer>
    </div>
  </div>, document.body)
}
