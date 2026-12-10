// WorldConfig — all the tunable data for the Soft Clay island in one place: palette, camera fit,
// and the deliberate placement of every building, grove, bush, rock and path. Generators and the
// WorldBuilder read from here so the composition can be adjusted without touching engine code.


// World size (the island square in world units) and the percent→world mapping origin.
export const FOREST_EXTENSION = 6
export const LAND_WIDTH_SCALE = 1.75
export const LAND_LENGTH_SCALE = 2.2
export const S = 24

// Controlled, harmonious pastel palette.
export const PAL = {
  grass: 0xadcf68, foliageDark: 0x527d64, foliageLight: 0x8fb58b, sand: 0xe8d8b8,
  wall: 0xf4e9d8, roof: 0xc97960, door: 0x6b9c9a, ocean: 0x78b8b9, trunk: 0x9c7a55,
  white: 0xf6efe0, lamp: 0xffe6a0,
}

// Orthographic framing.
export const FIT = 8.3
export const CAMERA_POS: [number, number, number] = [4, 20, 25]
export const CAMERA_TARGET: [number, number, number] = [0, 0, 0]

export type CottageDef = { wall: number; roof: number; w: number; h: number; d: number; px: number; py: number; rot: number }
export const COTTAGES: CottageDef[] = [
  {wall:0xffead1,roof:0xf39b52,w:1.8,h:1.4,d:1.6,px:18,py:18,rot:0},
  {wall:0xf3dbc1,roof:0x5ebabb,w:1.9,h:1.7,d:1.7,px:32,py:12,rot:0},
  {wall:0xf8e6cf,roof:0xf08e61,w:1.8,h:1.35,d:1.6,px:47,py:12,rot:0},
  {wall:0xf5e4c9,roof:0x87bc74,w:2.2,h:1.65,d:1.7,px:64,py:14,rot:0},
  {wall:0xffefd7,roof:0xf4ab61,w:2.1,h:1.6,d:1.9,px:84,py:27,rot:-Math.PI/2},
  {wall:0xecd8c0,roof:0xe88d5a,w:1.8,h:1.35,d:1.6,px:89,py:44,rot:-Math.PI/2},
  {wall:0xffecd2,roof:0xf58a4b,w:2.2,h:1.65,d:1.65,px:30,py:32,rot:0},
  {wall:0xf7e9d3,roof:0x65bcd5,w:1.65,h:1.4,d:1.6,px:43,py:30,rot:0},
  {wall:0xf0cda6,roof:0xf47d4f,w:1.8,h:1.8,d:1.7,px:57,py:30,rot:0},
  {wall:0xfff0d4,roof:0x60baa6,w:1.8,h:1.35,d:1.6,px:70,py:34,rot:0},
  {wall:0xeacdb4,roof:0xfa9d57,w:1.8,h:1.5,d:1.6,px:28,py:54,rot:Math.PI},
  {wall:0xf9e9cc,roof:0xf0875b,w:1.8,h:1.35,d:1.6,px:43,py:54,rot:Math.PI},
  {wall:0xffefd4,roof:0x62bdb0,w:2.2,h:1.6,d:1.7,px:65,py:55,rot:Math.PI},
]
export const LIGHTHOUSE = { px: 57, py: 2, rot: -.1 }
export const STORY_TRAIL: [number, number][] = [
  [50, 99], [43, 88], [55, 78], [60, 68], [49, 56],
  [39, 48], [43, 39], [57, 29], [59, 19], [51, 10], [57, 2],
]
export const PATHS: [number, number][][] = [
  STORY_TRAIL,
  [[39,48],[29,49],[19,47],[15,40],[21,35],[32,36],[43,39]],
  [[43,39],[54,40],[65,41],[77,43],[84,39],[80,32],[70,29],[57,29]],
  [[34, 89], [37, 81], [40, 76], [49, 75], [58, 76], [69, 74]],
  [[32, 68], [39, 67], [48, 65], [55, 65], [60, 68]],
  [[40, 76], [40, 71], [39, 67]],
]
export const GROVES: [number, number, number][] = [
  [12,44,1.05],[18,51,.95],[23,42,1.2],[17,33,.9],[27,31,1.1],
  [75,48,1.05],[87,44,.85],[75,37,1.1],[86,34,1.05],[77,27,.9],
  [32,65,.95],[31,56,1.15],[35,40,1.1],[41,31,.95],[30,47,1.2],
  [66,53,1.3],[69,44,1.05],[61,37,1.1],[69,32,.85],
  [37,23,1.05],[43,16,.9],[65,14,.9],[38,75,.8],[65,79,.85],
]
export const BUSHES: [number,number,number][] = [[33,51,.7],[61,42,.8],[43,18,.75],[62,76,.65]]
export const ROCKS: [number,number,number][] = [[40,10,.8],[60,7,.7],[67,38,.55],[33,62,.65]]

// Day dots ride on the sand roads (same curves as PATHS), in story order: harbour town at the
// bottom, the forest loops in the middle, then the coast up to the lighthouse. The 90 days are
// spaced evenly along the whole route so nothing piles up in one corner.
export const DAY_ROUTE: [number, number][][] = [
  [[50,99],[43,88],[55,78],[60,68],[49,56]],
  [[34,89],[37,81],[40,76],[49,75],[58,76],[69,74]],
  [[32,68],[39,67],[48,65],[55,65],[60,68]],
  [[49,56],[39,48]],
  [[39,48],[29,49],[19,47],[15,40],[21,35],[32,36],[43,39]],
  [[43,39],[54,40],[65,41],[77,43],[84,39],[80,32],[70,29],[57,29]],
  [[57,29],[59,19],[51,10],[54,6]],
]
