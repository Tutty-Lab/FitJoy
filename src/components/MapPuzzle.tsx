import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { createPortal } from 'react-dom'
import { MAP_CELL, MAP_PIECES, MAP_W, MapPiece, slotOf, TreasureMap } from './TreasureMap'
import { playGameSound } from '../lib/gameAudio'
import { loadProfile } from '../lib/profile'
import { L } from '../lib/i18n'
import './treasure-map.css'

const MISSES_BEFORE_HELP = 3

/** The treasure map as a jigsaw put together by hand: the next waiting piece lies below the board; tap its place
    on the board, or drag it there. Nothing of the map shows where no piece is yet, so the clue is the pieces
    already in (each day's piece carries on the road). The very first piece, and any piece after three misses,
    gets its place glowing. */
export default function MapPuzzle({ placed, waiting, onPlaced, frame }: { placed: number[]; waiting: number[]; onPlaced: (day: number) => void; frame: string }) {
  const board = useRef<HTMLDivElement>(null)
  const press = useRef<{ x: number; y: number; lift: number } | null>(null)
  const [drag, setDrag] = useState<{ x: number; y: number; size: number } | null>(null)
  const [misses, setMisses] = useState(0)
  const [shake, setShake] = useState(0)
  const [landed, setLanded] = useState<number>()
  const day = waiting[0]
  const hint = day && (placed.length === 0 || misses >= MISSES_BEFORE_HELP) ? day : undefined
  const left = MAP_PIECES - placed.length

  /** Try the piece with its middle at this point of the screen; outside the board it just goes back. */
  function tryAt(x: number, y: number) {
    const r = board.current?.getBoundingClientRect()
    if (!r || !day || x < r.left || x > r.right || y < r.top || y > r.bottom) return
    const k = r.width / MAP_W, [sx, sy] = slotOf(day)
    if (Math.hypot((x - r.left) / k - sx, (y - r.top) / k - sy) < MAP_CELL * .75) {
      onPlaced(day); setLanded(day); setMisses(0); setShake(0)
      if (loadProfile()?.chime ?? true) playGameSound('sparkle')
    } else { setMisses(m => m + 1); setShake(s => s + 1) }
  }
  const down = (e: ReactPointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    press.current = { x: e.clientX, y: e.clientY, lift: e.pointerType === 'mouse' ? 0 : 40 } // a finger would hide the piece
  }
  const move = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const p = press.current, r = board.current?.getBoundingClientRect()
    if (!p || !r || (!drag && Math.hypot(e.clientX - p.x, e.clientY - p.y) < 8)) return
    setDrag({ x: e.clientX, y: e.clientY - p.lift, size: 164 * r.width / MAP_W })
  }
  const up = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const p = press.current
    press.current = null
    if (drag && p) { setDrag(null); tryAt(e.clientX, e.clientY - p.lift) }
  }

  return <>
    <div className={frame}>
      <div ref={board} className="mp-board" onClick={e => tryAt(e.clientX, e.clientY)}>
        <TreasureMap days={placed} landed={landed} hint={hint} />
      </div>
    </div>
    {day ? <div className="mp-tray">
      <button type="button" className={`mp-piece ${drag ? 'is-lifted' : ''}`} onPointerDown={down} onPointerMove={move} onPointerUp={up}
        onPointerCancel={() => { press.current = null; setDrag(null) }} aria-label={L(`Teil von Tag ${day}`, `Mảnh ngày ${day}`, `Day ${day} piece`)}>
        <span key={shake} className={shake ? 'is-miss' : undefined}><MapPiece day={day} /></span>
      </button>
      <p className="mp-text" role="status"><b>{L(`Teil von Tag ${day}`, `Mảnh ngày ${day}`, `Day ${day} piece`)}{waiting.length > 1 && L(` · noch ${waiting.length - 1}`, ` · còn ${waiting.length - 1} mảnh chờ`, ` · ${waiting.length - 1} more`)}</b>
        {placed.length === 0 ? L('Das erste Teil gehört an die leuchtende Stelle. Tippe dort hin.', 'Mảnh đầu tiên nằm ở chỗ đang sáng. Chạm vào đó nhé.', 'The first piece belongs where it glows. Tap there.')
          : shake && hint ? <span className="is-miss">{L('Passt noch nicht – an der leuchtenden Stelle sitzt es.', 'Chưa khớp – chỗ đang sáng là của nó.', 'Not yet – it belongs where it glows.')}</span>
          : shake ? <span className="is-miss">{L('Passt nicht – versuch eine andere Stelle.', 'Chưa khớp – thử chỗ khác nhé.', 'Doesn’t fit – try another spot.')}</span>
          : L('Wo geht der Weg weiter? Tippe auf seinen Platz oder zieh es hin.', 'Con đường đi tiếp ở đâu? Chạm vào chỗ của nó, hoặc kéo mảnh vào.', 'Where does the road go on? Tap its place or drag it there.')}
      </p>
    </div>
      : landed ? <p className="mp-say" role="status">{left ? <>{L('Passt! ', 'Khớp rồi! ', 'It fits! ')}<mark>{L(`Noch ${left} Teile`, `Còn ${left} mảnh`, `${left} pieces more`)}</mark>{L(' bis zum Schatz.', ' nữa là tới kho báu.', ' to the treasure.')}</>
        : L('Die Karte ist ganz – das X zeigt dir den Schatz!', 'Bản đồ đã trọn vẹn – dấu X chỉ chỗ kho báu!', 'The map is whole – the X shows you the treasure!')}</p>
      : null}
    {drag && day && createPortal(<div className="mp-ghost" style={{ left: drag.x - drag.size / 2, top: drag.y - drag.size / 2, width: drag.size, height: drag.size }}><MapPiece day={day} /></div>, document.body)}
  </>
}
