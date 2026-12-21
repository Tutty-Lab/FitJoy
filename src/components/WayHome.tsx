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

// Trees and the house drawn like Vestibu: brown ink line, flat soft colours.
function Grove({variant}:{variant:number}) {
  const ink = { stroke:'#50200a', strokeWidth:3, strokeLinejoin:'round', strokeLinecap:'round' } as const
  return <svg viewBox="0 0 80 80" aria-hidden>
    <ellipse cx="40" cy="66" rx="22" ry="5" fill="#50200a1f"/>
    <path d="M37 50h7v15h-7z" fill="#b5713f" {...ink}/>
    {variant%2
      ? <path d="M40 9Q42 9 43 11L58 34Q59 36 56.500 36H52L62 49Q63.500 51.500 60.500 51.500H19.500Q16.500 51.500 18 49L28 36H23.500Q21 36 22 34L37 11Q38 9 40 9Z" fill="#a9bf7e" {...ink}/>
      : <path d="M40 12C52 12 60 20 60 31C64 35 63 46 55 49C49 54 31 54 25 49C17 46 16 35 20 31C20 20 28 12 40 12Z" fill="#a9bf7e" {...ink}/>}
    <path d="M30 26Q33 20 39 19" fill="none" stroke="#fffaf0" strokeWidth="3.500" strokeLinecap="round"/>
  </svg>
}

function Cottage() {
  const ink = { stroke:'#50200a', strokeWidth:3, strokeLinejoin:'round', strokeLinecap:'round' } as const
  return <svg className="cottage" viewBox="0 0 80 80" aria-hidden>
    <ellipse cx="40" cy="67" rx="28" ry="5" fill="#50200a1f"/>
    <path d="M16 36H64V64Q64 66 62 66H18Q16 66 16 64Z" fill="#fffaf0" {...ink}/>
    <path d="M9 38Q7 38 8.500 36L38 11Q40 9.500 42 11L71.500 36Q73 38 71 38Z" fill="#f29c22" {...ink}/>
    <path d="M33 66V52Q33 47 40 47Q47 47 47 52V66" fill="#2c5470" {...ink}/>
    <path d="M21 44H29V52H21ZM51 44H59V52H51Z" fill="#ffc53d" {...ink}/>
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
