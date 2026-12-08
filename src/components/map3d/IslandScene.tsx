import { useEffect, useRef } from 'react'
import { buildWorld } from './SoftClayEngine/world/WorldBuilder'
import type { Stop } from './SoftClayEngine/world/WorldConfig'

export type { Stop }

type Props = {
  stops: Stop[]
  trail: [number, number][]
  current: number
  vestibuUrl: string
  reducedMotion: boolean
  onPick: (day: number) => void
  onProject: (screen: { x: number; y: number; scale: number; visible: boolean }[]) => void
}

// Thin React wrapper around the SoftClayEngine: it mounts a canvas host and hands the build options
// to the engine's WorldBuilder, which owns all Three.js setup, composition and the render loop.
export default function IslandScene({ stops, vestibuUrl, reducedMotion, onProject }: Props) {
  const mountRef = useRef<HTMLDivElement>(null)
  const projRef = useRef(onProject); projRef.current = onProject

  useEffect(() => {
    const dispose = buildWorld(mountRef.current!, {
      stops, vestibuUrl, reducedMotion,
      onProject: screen => projRef.current(screen),
    })
    return dispose
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return <div ref={mountRef} className="absolute inset-0 touch-none" />
}
