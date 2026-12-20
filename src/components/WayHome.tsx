import { useState } from 'react'
import { Lightbulb, Shuffle } from 'lucide-react'
import { L } from '../lib/i18n'
import { pose } from './Adventure'
import { shuffle } from '../lib/puzzle'
import { playGameSound } from '../lib/gameAudio'

const size = 5
const end = size * size - 1
const steps = [-size, 1, size, -1]
const direction = (from:number, to:number) => steps.indexOf(to - from)
const opposite = (d:number) => (d + 2) % 4
const names = [L('Nord','Bắc','North'), L('Ost','Đông','East'), L('Süd','Nam','South'), L('West','Tây','West')]

function neighbor(i:number, d:number) {
  if ((d === 1 && i % size === size-1) || (d === 3 && i % size === 0)) return -1
  const next = i + steps[d]
  return next >= 0 && next <= end ? next : -1
}

// Build a simple path before scrambling. The two end tiles stay fixed.
function makePath(path:number[]):number[] | undefined {
  const i = path[path.length-1]
  if (i === end) return path.length >= 11 ? path : undefined
  if (path.length >= 17) return
  for (const d of shuffle([0,1,2,3])) {
    const next = neighbor(i,d)
    if (next < 0 || path.includes(next)) continue
    const result = makePath([...path,next])
    if (result) return result
  }
}

type Tile = {turn:number; span:number}
function exits({turn,span}:Tile) {
  return [turn % 4, (turn + span) % 4]
}

function connected(tiles:Tile[]) {
  const route = [0]
  let d = tiles[0].turn
  while (route[route.length-1] !== end) {
    const next = neighbor(route[route.length-1],d)
    if (next < 0 || route.includes(next)) break
    const tile = tiles[next]
    const [a,b] = exits(tile)
    const entry = opposite(d)
    if (tile.span < 0 || (a !== entry && b !== entry)) break
    route.push(next)
    d = a === entry ? b : a
  }
  return route
}

function newRound() {
  const path = makePath([0])!
  const tiles = Array.from({length:end+1},(_,i):Tile => {
    const pos = path.indexOf(i)
    if (pos === -1) return {turn:Math.floor(Math.random()*4), span:Math.random()<.6 ? -1 : 1}
    const a = direction(i,path[pos-1])
    const b = direction(i,path[pos+1])
    if (i === 0 || i === end) return {turn:i===0 ? b : a, span:0}
    return {turn:Math.floor(Math.random()*4), span:opposite(a)===b ? 2 : 1}
  })
  // Leave a gap at the first junction even if the shuffle happened to solve it.
  const first = tiles[path[1]]
  while (exits(first).includes(opposite(tiles[0].turn))) first.turn++
  return {tiles,path,moves:0}
}

function Grove({variant}:{variant:number}) {
  return <svg viewBox="0 0 80 80" aria-hidden>
    <ellipse cx="41" cy="64" rx="27" ry="7" fill="#274b2d33"/>
    <path d="M38 48h7v16h-7z" fill="#895437"/>
    {variant%2 ? <>
      <path d="M41 7 17 43h8l-10 14q26 10 52 0L57 43h8Z" fill="#217456"/>
      <path d="M41 7 17 43l24 5Z" fill="#50ac65"/>
      <path d="M41 7 26 28q15 5 30 0Z" fill="#84ca5a"/>
    </> : <>
      <circle cx="41" cy="35" r="25" fill="#31814d"/>
      <circle cx="38" cy="30" r="22" fill="#60b449"/>
      <path d="M24 29Q27 17 40 16" fill="none" stroke="#a9df67" strokeWidth="6" strokeLinecap="round"/>
    </>}
    <circle fill="#fff8e2" cx="14" cy="61" r="3"/><circle fill="#ffe285" cx="19" cy="67" r="2"/>
  </svg>
}

function Cottage() {
  return <svg className="cottage" viewBox="0 0 80 80" aria-hidden>
    <ellipse cx="40" cy="65" rx="33" ry="7" fill="#22492b44"/>
    <path d="M52 13h9v23h-9Z" fill="#995132"/>
    <path d="M14 34 40 14 66 34V65H14Z" fill="#ffe8af" stroke="#9e592e" strokeWidth="3"/>
    <path d="M8 36 40 8 72 36" stroke="#a74327" strokeWidth="10" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M8 33 40 6 72 33" stroke="#ff8148" strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M32 65V49a8 8 0 0 1 16 0v16" fill="#88502e"/>
    <path d="M19 41h9v12h-9zm33 0h9v12h-9z" fill="#73ccdc" stroke="#965532" strokeWidth="2"/>
    <circle cx="40" cy="29" r="5" fill="#ffca43" stroke="#965532" strokeWidth="2"/>
  </svg>
}

export default function WayHome() {
  const [round,setRound] = useState(newRound)
  const [hint,setHint] = useState<number>()
  const {tiles,path,moves} = round
  const route = connected(tiles)
  const won = route.includes(end)
  const gap = path.slice(1,-1).find((i,n) => {
    const edges = exits(tiles[i])
    return !edges.includes(direction(i,path[n])) || !edges.includes(direction(i,path[n+2]))
  })
  function rotate(i:number) {
    if (won) return
    const next = tiles.map((tile,k)=> k===i ? {...tile,turn:tile.turn+1} : tile)
    setRound({...round,tiles:next,moves:moves+1})
    setHint(undefined)
    if (connected(next).includes(end)) playGameSound('sparkle')
  }
  return <>
    <div className="game-stats">
      <b>{L('Drehungen','Lượt xoay','Turns')} · {moves}</b>
      {!won && <button onClick={()=>setHint(gap)}><Lightbulb size={18}/>{L('Tipp','Gợi ý','Hint')}</button>}
    </div>
    <div className="trail-board" style={{gridTemplateColumns:`repeat(${size},1fr)`}}>
      {tiles.map((tile,i)=>{
        if(tile.span<0) return <div key={i} className="trail-cell"><Grove variant={tile.turn}/></div>
        const fixed = tile.span===0
        const label = fixed ? (i===0 ? 'Vestibu' : L('Haus','Nhà','Home')) :
          L(`Reihe ${1+Math.floor(i/size)}, Spalte ${1+i%size}`,`Hàng ${1+Math.floor(i/size)}, cột ${1+i%size}`,`Row ${1+Math.floor(i/size)}, column ${1+i%size}`)
        const line = tile.span===2 ? 'M40 0V80' : tile.span===1 ? 'M40 0Q40 40 80 40' : 'M40 0V40'
        return <button key={i} className="trail-cell" data-lit={route.includes(i)} data-hint={hint===i}
          aria-label={label+' · '+[...new Set(exits(tile))].map(d=>names[d]).join(' – ')}
          disabled={fixed || won} onClick={()=>rotate(i)}>
          <svg className="trail-road" viewBox="0 0 80 80" aria-hidden style={{transform:`rotate(${tile.turn*90}deg)`}}>
            <path d={line} stroke="#526f3680" strokeWidth="32"/>
            <path d={line} stroke="var(--road)" strokeWidth="26"/>
            <path d={line} stroke="var(--stripe)" strokeWidth="3" strokeDasharray="6 6"/>
          </svg>
          {i===0 && <img src={pose('face')} alt=""/>}
          {i===end && <Cottage/>}
        </button>
      })}
    </div>
    <p className="game-guide" role="status">{won ? L('Vestibu ist zu Hause!', 'Vestibu đã về đến nhà!', 'Vestibu made it home!') :
      hint!==undefined ? L('Drehe das markierte Feld.', 'Xoay ô có viền vàng nhé.', 'Turn the highlighted tile.') :
      L('Tippe auf die Wege, um Vestibu nach Hause zu führen.', 'Chạm để xoay từng ô, nối đường từ Vestibu đến ngôi nhà.', 'Tap to turn the tiles and connect Vestibu to the house.')}</p>
    <button className={won?'coll2-btn':'trail-reset'} onClick={()=>{setRound(newRound());setHint(undefined)}}>
      <Shuffle size={18}/>{L('Neue Karte','Bản đồ mới','New map')}
    </button>
  </>
}
