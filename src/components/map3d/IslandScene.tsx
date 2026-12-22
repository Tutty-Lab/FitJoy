import { useLayoutEffect, useRef } from 'react'
import { inSteps } from './SoftClayEngine/core/Steps'
import { buildWorld, type BuildOpts, type World } from './SoftClayEngine/world/WorldBuilder'

// The island is built ahead, a few milliseconds at a time, while the person is on Home. After that it stays in memory:
// opening the map only shows it. It is rebuilt when what it shows changes (days done, today, language, motion setting).
type Taps = { onReady?: () => void; onPick?: (d: number) => void; onPlace?: (i: number) => void }
export type Island = Omit<BuildOpts, 'onPick' | 'onPlace'>
type Kept = { key: string; host: HTMLDivElement; world?: World; open: boolean; gone: boolean; on: Taps }
let kept: Kept | null = null

const keyOf = ({ current, completed, vestibuUrl, reducedMotion, places, dayWord }: Island) => JSON.stringify([current, vestibuUrl, reducedMotion, completed, places?.length, dayWord])
export const islandReady = (island: Island) => kept?.key === keyOf(island) && !!kept.world

/** A place outside the screen, as large as the screen, where the island waits. */
let waiting: HTMLDivElement | undefined
function waitingRoom() {
  if (!waiting) {
    waiting = document.createElement('div')
    waiting.className = 'island-map is-ink'
    waiting.setAttribute('aria-hidden', 'true')
    waiting.style.cssText = 'position:fixed;top:0;left:-200vw;width:100vw;height:100dvh;overflow:hidden;visibility:hidden;pointer-events:none'
    document.body.append(waiting)
  }
  return waiting
}

export function prepareIsland(island: Island): Kept {
  const key = keyOf(island)
  if (kept?.key === key) return kept
  if (kept) { kept.gone = true; kept.world?.dispose(); kept.host.remove() }
  const host = document.createElement('div')
  host.className = 'absolute inset-0 touch-none'
  waitingRoom().append(host)
  const entry: Kept = kept = { key, host, open: false, gone: false, on: {} }
  const steps = buildWorld(host, { ...island, onPick: d => entry.on.onPick?.(d), onPlace: i => entry.on.onPlace?.(i) })
  // Short steps in the background, longer ones when the person is waiting for the map.
  void inSteps(steps, () => entry.open ? 60 : 8, () => entry.gone).then(world => {
    if (!world) return
    if (entry.gone) { world.dispose(); return }
    entry.world = world
    entry.on.onReady?.()
  }).catch(error => { console.error(error); if (kept === entry) kept = null })
  return entry
}

export default function IslandScene({ island, focusDay, fromJournal, onReady, onPick, onPlace }: Taps & { island: Island; focusDay: number; fromJournal?: boolean }) {
  const mountRef = useRef<HTMLDivElement>(null)
  const latest = useRef({ focusDay, fromJournal, onReady, onPick, onPlace }); latest.current = { focusDay, fromJournal, onReady, onPick, onPlace }
  const key = keyOf(island)
  useLayoutEffect(() => {
    const entry = prepareIsland(island)
    let arrival: Animation | undefined
    const finishArrival = () => arrival?.cancel()
    const show = () => {
      mountRef.current!.append(entry.host)
      entry.world!.show(latest.current.focusDay) // always opens close to the day, never far above the island
      entry.world!.resume()
      latest.current.onReady?.()
      // Ease in from the journal picture to the island.
      if (latest.current.fromJournal && !island.reducedMotion && entry.host.animate) {
        arrival = entry.host.animate([
          { transform: 'translateY(2.5%) scale(1.16)' },
          { transform: 'translateY(0) scale(1)' },
        ], { duration: 440, easing: 'cubic-bezier(.2,.68,.25,1)' })
        entry.host.addEventListener('pointerdown', finishArrival, { capture: true, once: true })
        entry.host.addEventListener('wheel', finishArrival, { capture: true, once: true, passive: true })
        window.addEventListener('fitjoy:map-camera', finishArrival, { once: true })
      }
    }
    entry.open = true
    entry.on = { onReady: show, onPick: d => latest.current.onPick?.(d), onPlace: i => latest.current.onPlace?.(i) }
    if (entry.world) show()
    return () => {
      finishArrival()
      window.removeEventListener('fitjoy:map-camera', finishArrival)
      entry.open = false
      entry.on = {}
      if (entry.gone) return
      entry.world?.pause()
      waitingRoom().append(entry.host)
    }
  }, [key]) // eslint-disable-line react-hooks/exhaustive-deps
  return <div ref={mountRef} className="absolute inset-0 touch-none" />
}
