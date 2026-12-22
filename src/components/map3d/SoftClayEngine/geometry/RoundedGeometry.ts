import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

// Softly rounded box — the building block for cottage walls, doors, windows and chimneys so every
// corner reads as moulded clay rather than a hard primitive.
export const roundedBox = (w: number, h: number, d: number, radius = 0.16, segments = 4) =>
  new RoundedBoxGeometry(w, h, d, segments, radius)

const known = new Map<string, RoundedBoxGeometry>()
/** The same box as last time when the size repeats. Only for meshes that leave the shape as it is. */
export const sameRoundedBox = (w: number, h: number, d: number, radius = 0.16, segments = 4) => {
  const key = [w, h, d, radius, segments].join()
  if (!known.has(key)) known.set(key, roundedBox(w, h, d, radius, segments))
  return known.get(key)!
}
