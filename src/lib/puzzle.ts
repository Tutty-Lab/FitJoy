import { loadProfile, saveProfile } from './profile'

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
    // The server copy (inside the synced profile) wins; the old device-only copy is the fallback.
    const data = (loadProfile()?.puzzles?.[phase] as Puzzle | undefined) ?? JSON.parse(localStorage.getItem(gameKey('puzzle'+phase)) || 'null')
    if (Array.isArray(data?.order) && data.order.length === 30 && new Set(data.order).size === 30 &&
        data.order.every((n:number)=>Number.isInteger(n) && n>=0 && n<30) && Array.isArray(data.placed) &&
        new Set(data.placed).size === data.placed.length && data.placed.every((n:number)=>data.order.includes(n))) return data
  } catch { /* No stored puzzle. */ }
  return newPuzzle()
}

// Saved in the profile, which is mirrored to the server, so progress follows the account to any device.
export function savePuzzle(phase:number, puzzle:Puzzle) {
  saveProfile({ puzzles: { ...(loadProfile()?.puzzles ?? {}), [phase]: puzzle } })
  try { localStorage.setItem(gameKey('puzzle'+phase), JSON.stringify(puzzle)) } catch { /* profile copy is enough */ }
}
