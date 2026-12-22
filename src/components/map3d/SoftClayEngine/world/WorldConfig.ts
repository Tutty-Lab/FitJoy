import { stops, dayPoints, ROOM, type Point } from '../../../../data/mapPlaces'
// WorldConfig — all the tunable data for the Soft Clay island in one place: palette, camera fit,
// and the deliberate placement of every building, grove, bush, rock and path. Generators and the
// WorldBuilder read from here so the composition can be adjusted without touching engine code.


// World size (the island square in world units) and the percent→world mapping origin.
export const FOREST_EXTENSION = 6 * ROOM
export const LAND_WIDTH_SCALE = 1.75 * ROOM
export const LAND_LENGTH_SCALE = 2.2 * ROOM
export const S = 24

// Controlled, harmonious pastel palette.
export const PAL = {
  grass: 0xf7d77c, grove: 0xc99d5d, wheat: 0xe3b456, sand: 0xffebbf,
  foliageDark: 0xa76535, foliageLight: 0xffc73d, trail: 0xfff3d7, lane: 0xe7c798,
  wall: 0xf4e9d8, roof: 0x9c5330, door: 0x84482c, ocean: 0x90b5b1, trunk: 0x804624,
  white: 0xf6efe0, lamp: 0xffe6a0,
}

// Orthographic framing.
export const FIT = 8.3
export const CAMERA_POS: [number, number, number] = [4, 20, 25]
export const CAMERA_TARGET: [number, number, number] = [0, 0, 0]

export type CottageDef = { wall: number; roof: number; w: number; h: number; d: number; px: number; py: number; rot: number }
export const COTTAGES: CottageDef[] = [
  {wall:0xffead1,roof:0xf39b52,w:1.8,h:1.4,d:1.6,px:18,py:18,rot:0},
  {wall:0xf3dbc1,roof:0x945038,w:1.9,h:1.7,d:1.7,px:32,py:12,rot:0},
  {wall:0xf8e6cf,roof:0xd58a36,w:1.8,h:1.35,d:1.6,px:47,py:12,rot:0},
  {wall:0xf5e4c9,roof:0xb77436,w:2.2,h:1.65,d:1.7,px:64,py:14,rot:0},
  {wall:0xffefd7,roof:0xf4ab61,w:2.1,h:1.6,d:1.9,px:84,py:27,rot:-Math.PI/2},
  {wall:0xecd8c0,roof:0xe88d5a,w:1.8,h:1.35,d:1.6,px:89,py:44,rot:-Math.PI/2},
  {wall:0xffecd2,roof:0x915332,w:2.2,h:1.65,d:1.65,px:30,py:32,rot:0},
  {wall:0xf7e9d3,roof:0x8d4b2c,w:1.65,h:1.4,d:1.6,px:43,py:30,rot:0},
  {wall:0xf0cda6,roof:0xc77334,w:1.8,h:1.8,d:1.7,px:57,py:30,rot:0},
  {wall:0xfff0d4,roof:0xb36736,w:1.8,h:1.35,d:1.6,px:70,py:34,rot:0},
  {wall:0xeacdb4,roof:0xfa9d57,w:1.8,h:1.5,d:1.6,px:28,py:54,rot:Math.PI},
  {wall:0xf9e9cc,roof:0x9e5739,w:1.8,h:1.35,d:1.6,px:43,py:54,rot:Math.PI},
  {wall:0xffefd4,roof:0x965630,w:2.2,h:1.6,d:1.7,px:65,py:55,rot:Math.PI},
]

// Seeded bearings and reaches form unequal coves and headlands around the inhabited core.
function shoreline(seed: number) {
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const count = 19
  const points = Array.from({ length: count }, (_, i) => ({
    angle: (i + 0.6 * random()) * 2 * Math.PI / count,
    reach: 0.95 + random() * 0.48,
  }))
  return [...points, { ...points[0], angle: points[0].angle + 2 * Math.PI }]
}
const shore = shoreline(90125)

export function coastAt(theta: number) {
  const x = Math.cos(theta) / (6.7 * LAND_WIDTH_SCALE + FOREST_EXTENSION * 0.4)
  const z = Math.sin(theta) / (15 * LAND_LENGTH_SCALE)
  let angle = Math.atan2(z, x)
  if (angle < shore[0].angle) angle += 2 * Math.PI
  const next = shore.findIndex(p => p.angle > angle)
  if (next < 1) return shore[0].reach / Math.hypot(x, z)
  const start = shore[next - 1], end = shore[next]
  const t = (angle - start.angle) / (end.angle - start.angle)
  const reach = start.reach + (end.reach - start.reach) * t * t * (3 - 2 * t)
  return reach / Math.hypot(x, z)
}
// The first leg shares the promenade, then turns inland through town and forest.
export const promenade: [number,number][] = Array.from({length:33}, (_, i) => {
  const angle = Math.PI/2 + (.22 - Math.PI/2) * i/32
  const r = coastAt(angle) - 1.65
  return [50 + 100*r*Math.cos(angle)/(S*LAND_WIDTH_SCALE), 50 + 100*r*Math.sin(angle)/(S*LAND_LENGTH_SCALE)]
})
// Convert story paths to the percent grid used by the road and parcel generators.
export const percent = ([x,z]: Point): Point => [50 + 100*x/(S*LAND_WIDTH_SCALE), 50 + 100*z/(S*LAND_LENGTH_SCALE)]
const road = (...points: Point[]) => points.map(percent)
const at = (x: number, z: number): Point => [x * ROOM, z * ROOM]
export const PATHS: Point[][] = [
  dayPoints.map(percent),
  promenade,
  road(stops.home, at(3,19), at(4,13), stops.street),
  road(at(4,13), at(-1,10), at(-6,10), dayPoints[6]),
  road(at(-6,10), at(-6,4), dayPoints[39]),
  road(dayPoints[37], at(5,-8), dayPoints[55]),
  road(dayPoints[55], at(5,-16), dayPoints[75]),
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
