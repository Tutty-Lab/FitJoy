import { useEffect, useRef } from 'react'
import { buildWorld } from './SoftClayEngine/world/WorldBuilder'
import type { BuildOpts } from './SoftClayEngine/world/WorldBuilder'

export default function IslandScene({ current, vestibuUrl, reducedMotion, onReady }: BuildOpts) {
  const readyRef = useRef(onReady); readyRef.current = onReady
  const mountRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const host = mountRef.current!
    let dispose: (() => void) | undefined
    const frame = requestAnimationFrame(() => {
      dispose = buildWorld(host, { current, vestibuUrl, reducedMotion, onReady: () => readyRef.current?.() })
    })
    return () => {
      cancelAnimationFrame(frame)
      dispose?.()
    }
  }, [current, vestibuUrl, reducedMotion])
  return <div ref={mountRef} className="absolute inset-0 touch-none" />
}
