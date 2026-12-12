import { useEffect, useRef } from 'react'
import { buildWorld } from './SoftClayEngine/world/WorldBuilder'
import type { BuildOpts } from './SoftClayEngine/world/WorldBuilder'

export default function IslandScene({ current, vestibuUrl, reducedMotion, onReady, completed, onPick, places }: BuildOpts) {
  const readyRef = useRef(onReady); readyRef.current = onReady
  const pickRef = useRef(onPick); pickRef.current = onPick
  const mountRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const host = mountRef.current!
    let dispose: (() => void) | undefined
    const frame = requestAnimationFrame(() => {
      dispose = buildWorld(host, { current, vestibuUrl, reducedMotion, onReady: () => readyRef.current?.(), completed, onPick: d => pickRef.current?.(d), places })
    })
    return () => {
      cancelAnimationFrame(frame)
      dispose?.()
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, vestibuUrl, reducedMotion, completed?.join(), places])
  return <div ref={mountRef} className="absolute inset-0 touch-none" />
}
