import { useEffect, useRef } from 'react'
import { buildWorld } from './SoftClayEngine/world/WorldBuilder'
import type { BuildOpts } from './SoftClayEngine/world/WorldBuilder'

// The built island stays in memory after leaving the map, so coming back is instant.
// It is rebuilt only when what it shows changes (days done, today, language, motion setting).
type Kept = { key: string; host: HTMLDivElement; world: ReturnType<typeof buildWorld>; ready: boolean
  on: { ready?: () => void; pick?: (d: number) => void; place?: (i: number) => void } }
let kept: Kept | null = null

export default function IslandScene({ current, vestibuUrl, reducedMotion, onReady, completed, onPick, places, onPlace, focusDay, dayWord, fromJournal }: BuildOpts & { fromJournal?: boolean }) {
  const focusRef = useRef(focusDay); focusRef.current = focusDay
  const mountRef = useRef<HTMLDivElement>(null)
  if (kept) kept.on = { ready: onReady, pick: onPick, place: onPlace }
  useEffect(() => {
    const mount = mountRef.current!
    const key = JSON.stringify([current, vestibuUrl, reducedMotion, completed, places?.map(p => p.lit ? 1 : 0).join(''), dayWord])
    let arrival: Animation | undefined
    const finishArrival = () => arrival?.cancel()
    let timer = 0, frame = 0
    if (kept && kept.key === key) {
      // Same island: put it back and carry on.
      mount.appendChild(kept.host)
      kept.on = { ready: onReady, pick: onPick, place: onPlace }
      kept.world.resume()
      if (focusRef.current) window.dispatchEvent(new CustomEvent('fitjoy:map-camera', { detail: 'day:' + focusRef.current }))
      if (kept.ready) frame = requestAnimationFrame(() => kept?.on.ready?.())
    } else {
      kept?.world(); kept = null
      const host = document.createElement('div')
      host.className = 'absolute inset-0 touch-none'
      mount.appendChild(host)
      const entry: Kept = { key, host, world: null!, ready: false, on: { ready: onReady, pick: onPick, place: onPlace } }
      kept = entry
      // Build after the loading screen has been painted, so tapping the map shows the loader at once instead of freezing.
      frame = requestAnimationFrame(() => { timer = window.setTimeout(() => {
        entry.world = buildWorld(host, { current, vestibuUrl, reducedMotion, onReady: () => { entry.ready = true; entry.on.ready?.() }, completed,
          onPick: d => entry.on.pick?.(d), places, onPlace: i => entry.on.place?.(i), focusDay: focusRef.current, dayWord })
        // Ease in from the journal picture to the island.
        if (fromJournal && focusRef.current && !reducedMotion && host.animate) {
          arrival = host.animate([
            { transform: 'translateY(2.5%) scale(1.16)' },
            { transform: 'translateY(0) scale(1)' },
          ], { duration: 440, easing: 'cubic-bezier(.2,.68,.25,1)' })
          host.addEventListener('pointerdown', finishArrival, { capture: true, once: true })
          host.addEventListener('wheel', finishArrival, { capture: true, once: true, passive: true })
          window.addEventListener('fitjoy:map-camera', finishArrival, { once: true })
        }
      }, 30) })
    }
    return () => {
      finishArrival()
      window.removeEventListener('fitjoy:map-camera', finishArrival)
      cancelAnimationFrame(frame)
      clearTimeout(timer)
      if (kept && !kept.world) { kept = null; return } // left before it was built
      kept?.world.pause()
      kept?.host.remove()
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, vestibuUrl, reducedMotion, completed?.join(), places, dayWord, fromJournal])
  return <div ref={mountRef} className="absolute inset-0 touch-none" />
}
