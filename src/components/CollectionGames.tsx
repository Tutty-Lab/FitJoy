import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight, Eye, Lightbulb, RotateCcw, X } from 'lucide-react'
import { L } from '../lib/i18n'
import { shuffle, type Puzzle } from '../lib/puzzle'
import { playGameSound } from '../lib/gameAudio'
import PuzzleBoard, { Piece, PIECES_PER_PHASE } from './PuzzleBoard'

export function GameDialog({title,close,children}:{title:string;close:()=>void;children:ReactNode}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    dialog.showModal()
    return () => { dialog.close(); document.body.style.overflow = overflow }
  },[])
  return <dialog className="game-dialog" ref={ref} aria-label={title} onCancel={close}>
    <header><h2>{title}</h2><button aria-label={L('Schließen','Đóng','Close')} onClick={close}><X /></button></header>
    {children}
  </dialog>
}

type Props = { phase:number; unlocked:number; puzzle:Puzzle; save:(next:Puzzle)=>void }
export function Jigsaw({phase,unlocked,puzzle,save}:Props) {
  // A replay is a fresh round. Keep the completed picture in the collection.
  const [replay,setReplay] = useState<Puzzle>()
  const {order,placed} = replay ?? puzzle
  const remaining = order.slice(0,unlocked).filter(i => !placed.includes(i))
  const [selected,select] = useState<number>()
  const [page,turn] = useState(0)
  const [hint,setHint] = useState(false)
  const [preview,show] = useState(false)
  const [wrong,setWrong] = useState(false)
  const drag = useRef<{x:number;y:number;piece:number}|undefined>(undefined)
  const ghost = useRef<HTMLDivElement>(null)
  const pages = Math.ceil(remaining.length/4)
  const current = Math.max(0,Math.min(pages-1,page))
  const finished = placed.length === PIECES_PER_PHASE
  function choose(piece:number) {
    select(piece); setHint(false); setWrong(false); show(false)
  }
  function place(slot:number,piece=selected) {
    if (piece === undefined) return
    if (piece !== slot) { setWrong(true); return }
    const next = {order,placed:[...placed,piece]}
    if (replay) setReplay(next)
    else save(next)
    select(undefined); setWrong(false); setHint(false)
    turn(Math.max(0,Math.min(current,Math.ceil((remaining.length-1)/4)-1)))
    playGameSound(placed.length === PIECES_PER_PHASE-1 ? 'sparkle' : 'success')
  }
  function move(e:PointerEvent) {
    const start = drag.current
    if (!start || !ghost.current || Math.hypot(e.clientX-start.x,e.clientY-start.y)<6) return
    ghost.current.style.display='block'
    ghost.current.style.transform=`translate3d(${e.clientX-42}px,${e.clientY-42}px,0)`
  }
  function drop(e:PointerEvent) {
    const start = drag.current
    drag.current=undefined
    if (ghost.current) ghost.current.style.display='none'
    if (!start || e.type==='pointercancel') return
    const target = document.elementFromPoint(e.clientX,e.clientY)?.closest<HTMLElement>('[data-slot]')
    if (target) place(Number(target.dataset.slot),start.piece)
  }
  return <>
    <div className="game-stats"><b>{L('Gelegt','Đã ghép','Placed')} {placed.length}/30</b>
      {!finished && <button aria-pressed={preview} onClick={()=>show(!preview)}><Eye size={18}/>{preview ? L('Zurück','Quay lại','Back') : L('Vorlage','Tranh mẫu','Preview')}</button>}
    </div>
    <PuzzleBoard phase={phase} placed={placed} preview={preview} hint={hint ? selected : undefined} onPlace={i=>place(i)} />
    <p className="game-guide" role="status">{finished ? L('Bild geschafft!','Bạn đã ghép xong bức tranh!','Picture complete!') :
      preview ? L('Präge dir das Bild ein.','Ghi nhớ vị trí các chi tiết nhé.','Look closely at the picture.') :
      !remaining.length ? L('Übe weiter für neue Teile.','Tập thêm để mở mảnh tiếp theo nhé.','Practice again to earn more pieces.') :
      wrong ? L('Das passt noch nicht. Versuch es noch einmal.','Chưa khớp. Thử ô khác nhé.','Not a fit. Try another spot.') :
      selected !== undefined ? L('Tippe auf die passende Stelle.','Chạm vào ô tương ứng trên tranh.','Tap its spot in the picture.') :
      L('Ziehe ein Teil oder tippe es an.','Kéo mảnh vào tranh hoặc chạm để chọn.','Drag a piece or tap to select it.')}</p>
    {finished && <button className="coll2-btn" onClick={()=>setReplay({order:shuffle(order),placed:[]})}><RotateCcw size={18}/>{L('Nochmal','Chơi lại','Play again')}</button>}
    {!preview && remaining.length>0 && <>
      <div className="jig-tray">{remaining.slice(current*4,current*4+4).map((i,n)=>
        <button key={i} aria-pressed={selected===i} aria-label={L('Teil','Mảnh','Piece')+' '+(current*4+n+1)}
          onClick={e=>{if(e.detail===0)choose(i)}}
          onPointerDown={e=>{if (!e.isPrimary) return; choose(i); drag.current={x:e.clientX,y:e.clientY,piece:i}; e.currentTarget.setPointerCapture(e.pointerId)}}
          onPointerMove={move} onPointerUp={drop} onPointerCancel={drop}>
          <Piece phase={phase} index={i}/>
        </button>)}</div>
      <div className="game-stats">
        <button disabled={selected===undefined} onClick={()=>setHint(!hint)} aria-pressed={hint}><Lightbulb size={18}/>{L('Tipp','Gợi ý','Hint')}</button>
        {pages>1 && <div className="jig-pages">
          <button aria-label={L('Zurück','Trước','Previous')} disabled={!current} onClick={()=>{turn(current-1);select(undefined)}}><ChevronLeft/></button>
          {current+1}/{pages}
          <button aria-label={L('Weiter','Sau','Next')} disabled={current>=pages-1} onClick={()=>{turn(current+1);select(undefined)}}><ChevronRight/></button>
        </div>}
      </div>
    </>}
    <div ref={ghost} className="jig-ghost">{selected!==undefined && <Piece phase={phase} index={selected}/>}</div>
  </>
}
