import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight, Eye, Lightbulb, RotateCcw, X } from 'lucide-react'
import { L } from '../lib/i18n'
import { gameKey, shuffle, type Puzzle } from '../lib/puzzle'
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

const goal = 5
const tolerance = 13 // percentage of the pond width on each side of the target

export function Lotus() {
  const [hits,setHits] = useState(0)
  const [attempts,setAttempts] = useState(0)
  const [message,notify] = useState('')
  const [best,setBest] = useState(()=>{try{return Number(localStorage.getItem(gameKey('lotus')))||0}catch{return 0}})
  const fly = useRef<HTMLSpanElement>(null)
  const offset = useRef(40)
  const won = hits === goal

  useEffect(()=>{
    if(won)return
    const slow = window.matchMedia('(prefers-reduced-motion:reduce)').matches
    const start = performance.now()
    let frame:number
    function tick(now:number) {
      offset.current = 40*Math.cos((now-start)/(slow ? 1000 : 730-hits*65))*(hits%2 ? -1 : 1)
      if(fly.current)fly.current.style.left = (50+offset.current)+'%'
      frame=requestAnimationFrame(tick)
    }
    tick(start)
    return ()=>cancelAnimationFrame(frame)
  },[hits,won])

  function tap() {
    if(won) return
    const count=attempts+1
    setAttempts(count)
    if(Math.abs(offset.current)>tolerance){
      notify(L('Knapp daneben. Versuch es weiter!','Chưa trúng tâm. Thử lại nhé!','Just outside. Try again!'))
      return
    }
    const next=hits+1
    offset.current=40
    setHits(next)
    notify(L('Eine Blüte öffnet sich!','Một đóa sen vừa nở!','A lotus bloomed!'))
    playGameSound(next===goal?'sparkle':'success')
    if(next===goal && (!best || count<best)){
      setBest(count)
      try{localStorage.setItem(gameKey('lotus'),String(count))}catch{ /* Session only. */ }
    }
  }
  const instruction=L('Tippe, wenn das Glühwürmchen im Kreis ist.','Chạm khi đom đóm vào vòng sáng.','Tap when the firefly enters the ring.')
  return <>
    <div className="game-stats"><b>{L('Blüten','Sen nở','Blooms')} {hits}/{goal}</b><span>{L('Versuche','Lượt','Taps')} {attempts}</span></div>
    <button className="pond" aria-label={instruction} disabled={won} onClick={tap}>
      <svg viewBox="0 0 340 280" aria-hidden>
        <defs>
          <linearGradient id="dusk" x2="0" y2="1"><stop stopColor="#30559a"/><stop offset="1" stopColor="#ffd6ac"/></linearGradient>
          <linearGradient id="lake" x2="0" y2="1"><stop stopColor="#4f9b9e"/><stop offset="1" stopColor="#103e55"/></linearGradient>
        </defs>
        <path fill="url(#dusk)" d="M0 0H340V122H0Z"/>
        <circle cx="235" cy="59" r="29" fill="#ffecbf"/>
        <path fill="#506690" d="M0 47Q75 22 147 85T340 44V125H0Z"/>
        <path fill="#1b5361" d="M0 64Q44 65 92 97T207 97Q296 60 340 76V120H0Z"/>
        <path fill="url(#lake)" d="M0 112H340V280H0Z"/>
        <path stroke="#ffefc9" strokeWidth="3" opacity=".45" strokeLinecap="round" d="M203 120h57m-45 6h30m-25 7h37M30 135h36m-13 7h23m208 64h35M28 204h31"/>
        {Array.from({length:goal},(_,i)=><g key={i} transform={`translate(${42+i*64} ${245-i%2*17})`}>
          <ellipse rx="29" ry="8" fill="#80dfb7" opacity=".18"/>
          <ellipse cy="-4" rx="24" ry="8" fill="#389776" stroke="#7bd69b" strokeWidth="2"/>
          {hits>i ? <g className="bloom">
            {[-65,65,-34,34,0].map(angle=><path key={angle} transform={`rotate(${angle} 0 -6)`} d="M0 -6Q-14 -16 0 -33Q14 -16 0 -6" fill={angle===0?'#fff0ec':'#ff91ad'} stroke="#ffd7dd"/>)}
            <ellipse cy="-9" rx="7" ry="4" fill="#ffd05e"/>
          </g> : <path d="M0 -5Q-10 -10 0 -21Q10 -10 0 -5" fill="#bbd5ba"/>}
        </g>)}
      </svg>
      {!won && <><span className="pond-ring" style={{width:2*tolerance+'%'}}/><span className="firefly" ref={fly}/></>}
    </button>
    <p className="game-guide" role="status">{won ? L('Alle fünf Blüten sind offen!', 'Cả 5 đóa sen đã nở!', 'All five lotuses bloomed!') : message || instruction}</p>
    {won ? <button className="coll2-btn" onClick={()=>{setHits(0);setAttempts(0);notify('')}}><RotateCcw size={18}/>{L('Nochmal','Chơi lại','Play again')}</button>
      : <button className="coll2-btn" onClick={tap}>{L('Tippen','Chạm','Tap')}</button>}
    {best>0 && <p className="game-guide">{L('Rekord','Kỷ lục','Best')} · {best} {L('Versuche','lượt','taps')}</p>}
  </>
}
