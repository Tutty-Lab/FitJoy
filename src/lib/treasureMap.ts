import { loadProfile, saveProfile } from './profile'

/** The treasure map's pieces: every completed program day brings one, it waits until it is put on the map. */
export const mapPlaced = (): number[] => (loadProfile()?.mapPieces ?? []).filter(d => d >= 1 && d <= 90)
export const mapWaiting = (completed: number[], placed = mapPlaced()): number[] =>
  [...new Set(completed)].filter(d => d >= 1 && d <= 90 && !placed.includes(d)).sort((a, b) => a - b)
export function placeOnMap(day: number): number[] {
  const next = [...new Set([...mapPlaced(), day])].sort((a, b) => a - b)
  saveProfile({ mapPieces: next })
  return next
}
