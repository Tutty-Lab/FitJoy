import { useEffect, useRef } from 'react'
import { buildWorld } from './SoftClayEngine/world/WorldBuilder'
import type { BuildOpts } from './SoftClayEngine/world/WorldBuilder'

export default function IslandScene({ current, vestibuUrl, reducedMotion, onReady, milestones, pins }: BuildOpts) {
  const readyRef = useRef(onReady); readyRef.current = onReady
  const pinsRef = useRef(pins); pinsRef.current = pins
  const mountRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const host = mountRef.current!
    let dispose: (() => void) | undefined
    const frame = requestAnimationFrame(() => {
      dispose = buildWorld(host, { current, vestibuUrl, reducedMotion, onReady: () => readyRef.current?.(), milestones, pins: () => pinsRef.current?.() ?? [] })
    })
    return () => {
      cancelAnimationFrame(frame)
      dispose?.()
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, vestibuUrl, reducedMotion, milestones?.join()])
  return <div ref={mountRef} className="absolute inset-0 touch-none" />
}
