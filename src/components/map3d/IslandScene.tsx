import { useEffect, useRef } from 'react'
import { buildWorld } from './SoftClayEngine/world/WorldBuilder'
import type { BuildOpts } from './SoftClayEngine/world/WorldBuilder'

export default function IslandScene({ current, vestibuUrl, reducedMotion }: BuildOpts) {
  const mountRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const host = mountRef.current!
    let dispose: (() => void) | undefined
    const frame = requestAnimationFrame(() => {
      dispose = buildWorld(host, { current, vestibuUrl, reducedMotion })
    })
    return () => {
      cancelAnimationFrame(frame)
      dispose?.()
    }
  }, [current, vestibuUrl, reducedMotion])
  return <div ref={mountRef} className="absolute inset-0 touch-none" />
}
