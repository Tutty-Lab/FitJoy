import { loadProfile } from './profile'

export function shuffle<T>(items:T[]) {
  const copy = [...items]
  for (let i=copy.length-1; i>0; i--) {
    const j = Math.floor(Math.random()*(i+1))
    ;[copy[i],copy[j]] = [copy[j],copy[i]]
  }
  return copy
}

export type Puzzle = { order:number[]; placed:number[] }
export function gameKey(name:string) {
  const p = loadProfile()
  return `fitjoy.games.${p?.email || p?.username || 'guest'}.${name}`
}
export function newPuzzle():Puzzle {
  return { order:shuffle(Array.from({length:30},(_,i)=>i)), placed:[] }
}
export function readPuzzle(phase:number):Puzzle {
  try {
    const data = JSON.parse(localStorage.getItem(gameKey('puzzle'+phase)) || 'null')
    if (Array.isArray(data?.order) && data.order.length === 30 && new Set(data.order).size === 30 &&
        data.order.every((n:number)=>Number.isInteger(n) && n>=0 && n<30) && Array.isArray(data.placed) &&
        new Set(data.placed).size === data.placed.length && data.placed.every((n:number)=>data.order.includes(n))) return data
  } catch { /* No stored puzzle. */ }
  return newPuzzle()
}
