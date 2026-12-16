import { useState } from 'react'
import { Check, Lock, ChevronRight, Play } from 'lucide-react'
import { picture, filledForPhase, PIECES_PER_PHASE, PHASE_DAY } from '../components/PuzzleBoard'
import WayHome from '../components/WayHome'
import { GameDialog, Jigsaw } from '../components/CollectionGames'
import { gameKey, newPuzzle, readPuzzle, type Puzzle } from '../lib/puzzle'
import { useCompleted } from '../lib/progress'
import { L } from '../lib/i18n'
import './collection.css'

const titles = [L('Zuhause & Hafen','Nhà và bến cảng','Home and harbor'),L('Wald & Entdeckung','Khám phá khu rừng','Forest discoveries'),L('Küste & Leuchtturm','Bờ biển và hải đăng','Coast and lighthouse')]
const trailTitle = L('Der Heimweg','Đường về nhà','The way home')
const practice = L('Probespiel','Ghép thử','Practice')

export default function Collection() {
  const { completed } = useCompleted()
  const [view,open] = useState<number|'trail'|null>(null)
  const [games,setGames] = useState(()=>PHASE_DAY.map((_,i)=>readPuzzle(i)))
  const [trial,setTrial] = useState(newPuzzle)
  const [saveError,setError] = useState(false)
  const earned = PHASE_DAY.map((_,i)=>filledForPhase(i,completed))
  function save(i:number,next:Puzzle){
    setGames(games.map((game,index)=>index===i ? next : game))
    try {
      localStorage.setItem(gameKey('puzzle'+i),JSON.stringify(next))
      setError(false)
    } catch {setError(true)}
  }
  const close=()=>open(null)
  return <div className="coll2 games">
    <button className="trail-banner" onClick={()=>open('trail')}>
      <img src={import.meta.env.BASE_URL+'vestibu/sticker-ready.webp'} alt=""/>
      <span><strong>{trailTitle}</strong><small>{L('Drehe die Wege für Vestibu','Xoay đường dẫn Vestibu về nhà','Turn the tiles to guide Vestibu home')}</small></span>
      <Play size={20} fill="currentColor"/>
    </button>
    <div className="games-heading"><h2>{L('Puzzle','Ghép tranh','Puzzles')}</h2>
      <button onClick={()=>open(-1)}>{practice}</button>
    </div>
    <p className="games-note">{L('Ein Teil pro Übungstag','Mỗi ngày tập mở một mảnh ghép','One piece per practice day')}</p>
    {games.map(({placed},i)=>{
      const done=placed.length===PIECES_PER_PHASE, available=earned[i]-placed.length
      return <button className="picture-row" key={i} disabled={!earned[i]} onClick={()=>open(i)}>
        <img src={picture(i)} alt=""/>
        <span><strong>{titles[i]}</strong><small>
          {!earned[i] ? L(`Ab Tag ${i*30+1}`,`Mở từ ngày ${i*30+1}`,`Unlock on day ${i*30+1}`) :
            <>{placed.length}/30{available>0 && L(` · ${available} bereit`,` · Ghép ${available} mảnh`,` · ${available} ready`)}</>}
        </small></span>
        {!earned[i] ? <Lock size={17}/> : done ? <Check/> : <ChevronRight/>}
      </button>
    })}
    {view!==null && <GameDialog title={view==='trail'?trailTitle:view<0?practice:titles[view]} close={close}>
      {view==='trail' ? <WayHome/> : view<0 ?
        <Jigsaw phase={0} unlocked={30} puzzle={trial} save={setTrial}/> :
        <Jigsaw phase={view} unlocked={earned[view]} puzzle={games[view]} save={next=>save(view,next)}/>}
      {saveError && <p role="alert">{L('Speichern fehlgeschlagen','Không thể lưu trên thiết bị này','Could not save on this device')}</p>}
    </GameDialog>}
  </div>
}
