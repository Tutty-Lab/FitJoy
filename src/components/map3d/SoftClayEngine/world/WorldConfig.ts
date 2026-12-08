// WorldConfig — all the tunable data for the Soft Clay island in one place: palette, camera fit,
// and the deliberate placement of every building, grove, bush, rock and path. Generators and the
// WorldBuilder read from here so the composition can be adjusted without touching engine code.

export type Stop = { day: number; status: 'completed' | 'current' | 'locked' }

// World size (the island square in world units) and the percent→world mapping origin.
export const S = 24

// Controlled, harmonious pastel palette.
export const PAL = {
  grass: 0xa9c58a, foliageDark: 0x527d64, foliageLight: 0x8fb58b, sand: 0xe8d8b8,
  wall: 0xf4e9d8, roof: 0xc97960, door: 0x6b9c9a, ocean: 0x78b8b9, trunk: 0x9c7a55,
  white: 0xf6efe0, lamp: 0xffe6a0,
}

// Orthographic framing.
export const FIT = 10.8
export const CAMERA_POS: [number, number, number] = [17, 18, 17]
export const CAMERA_TARGET: [number, number, number] = [0, -0.3, 0]

export type CottageDef = { wall: number; roof: number; w: number; h: number; d: number; px: number; py: number; rot: number }
export const COTTAGES: CottageDef[] = [
  { wall: PAL.wall, roof: 0xb65c4a, w: 2.0, h: 1.5, d: 1.8, px: 62, py: 22, rot: -0.4 }, // the manor
  { wall: 0xf0e3d0, roof: PAL.roof, w: 1.7, h: 1.25, d: 1.5, px: 18, py: 52, rot: 0.5 },
  { wall: 0xefe7d6, roof: 0xc9755f, w: 1.6, h: 1.2, d: 1.45, px: 47, py: 62, rot: -0.25 },
  { wall: 0xf4ead6, roof: 0xcf6a5f, w: 1.7, h: 1.25, d: 1.55, px: 63, py: 54, rot: 0.25 },
  { wall: 0xece0c8, roof: 0x7f9a6a, w: 1.4, h: 1.05, d: 1.3, px: 38, py: 40, rot: 0.1 },
]

export const LIGHTHOUSE = { px: 26, py: 24, rot: 0.35 }

// [px, py, scale]
export const BUSHES: [number, number, number][] = [
  [55, 58, 1.1], [24, 58, 1.0], [43, 70, 0.9], [60, 46, 1.0], [30, 46, 0.9], [70, 48, 1.0], [50, 30, 0.8],
]
export const GROVES: [number, number, number][] = [
  [10, 40, 1.1], [13, 34, 0.9], [8, 48, 1.0], [15, 60, 0.85], [7, 54, 0.9],
  [88, 36, 1.1], [90, 46, 0.9], [84, 30, 0.85], [86, 54, 1.0], [92, 42, 0.8],
  [34, 15, 0.9], [44, 13, 0.8], [54, 16, 0.8], [68, 28, 0.85], [28, 20, 0.8],
  [26, 72, 0.85], [66, 72, 0.9], [74, 66, 0.85], [40, 78, 0.8], [58, 74, 0.85],
]
export const ROCKS: [number, number, number][] = [
  [80, 62, 1.2], [16, 66, 1.0], [52, 82, 0.9], [34, 78, 0.8], [74, 34, 1.0],
]
export const PATHS: [number, number][][] = [
  [[38, 40], [47, 50], [47, 62]],
  [[47, 50], [62, 30], [62, 22]],
  [[47, 50], [26, 50], [26, 26]],
]
export const VESTIBU = { px: 47, py: 50 }
