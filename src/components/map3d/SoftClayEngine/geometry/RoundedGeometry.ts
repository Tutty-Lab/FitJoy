import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

// Softly rounded box — the building block for cottage walls, doors, windows and chimneys so every
// corner reads as moulded clay rather than a hard primitive.
export const roundedBox = (w: number, h: number, d: number, radius = 0.16, segments = 4) =>
  new RoundedBoxGeometry(w, h, d, segments, radius)
