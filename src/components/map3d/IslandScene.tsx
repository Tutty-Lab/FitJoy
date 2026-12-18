import { useEffect, useRef } from 'react'
import { buildWorld } from './SoftClayEngine/world/WorldBuilder'
import type { BuildOpts } from './SoftClayEngine/world/WorldBuilder'

export default function IslandScene({ current, vestibuUrl, reducedMotion, onReady, completed, onPick, places, onPlace, focusDay, dayWord, fromJournal }: BuildOpts & { fromJournal?: boolean }) {
  const readyRef = useRef(onReady); readyRef.current = onReady
  const pickRef = useRef(onPick); pickRef.current = onPick
  const placeRef = useRef(onPlace); placeRef.current = onPlace
  const focusRef = useRef(focusDay); focusRef.current = focusDay
  const mountRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const host = mountRef.current!
    let dispose: (() => void) | undefined
    let arrival: Animation | undefined
    const finishArrival = () => arrival?.cancel()
    // Build after the loading screen has been painted, so tapping the map shows the loader at once instead of freezing.
    let timer = 0
    const frame = requestAnimationFrame(() => { timer = window.setTimeout(build, 30) })
    function build() {
      dispose = buildWorld(host, { current, vestibuUrl, reducedMotion, onReady: () => readyRef.current?.(), completed, onPick: d => pickRef.current?.(d), places, onPlace: i => placeRef.current?.(i), focusDay: focusRef.current, dayWord })
      // Composite the first rendered pose and its labels together. Asset decoding
      // can stall WebGL frames, but the browser can still ease out to native scale.
      if (fromJournal && focusRef.current && !reducedMotion && host.animate) {
        arrival = host.animate([
          { transform: 'translateY(2.5%) scale(1.16)' },
          { transform: 'translateY(0) scale(1)' },
        ], { duration: 440, easing: 'cubic-bezier(.2,.68,.25,1)' })
        host.addEventListener('pointerdown', finishArrival, { capture: true, once: true })
        host.addEventListener('wheel', finishArrival, { capture: true, once: true, passive: true })
        window.addEventListener('fitjoy:map-camera', finishArrival, { once: true })
      }
    }
    return () => {
      finishArrival()
      host.removeEventListener('pointerdown', finishArrival, true)
      host.removeEventListener('wheel', finishArrival, true)
      window.removeEventListener('fitjoy:map-camera', finishArrival)
      cancelAnimationFrame(frame)
      clearTimeout(timer)
      dispose?.()
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, vestibuUrl, reducedMotion, completed?.join(), places, dayWord, fromJournal])
  return <div ref={mountRef} className="absolute inset-0 touch-none" />
}
