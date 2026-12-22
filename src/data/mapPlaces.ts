import type { Copy } from './story'
import { dayTexts } from './dayTexts'

// Where each day's scene happens (see docs/KE-HOACH-HOME-90-NGAY.md, chapter 7).
const SPOTS = {
  K: { de: 'Küche', vi: 'Bếp' },
  T: { de: 'Küchentisch', vi: 'Bàn bếp' },
  L: { de: 'Wohnzimmer', vi: 'Phòng khách' },
  H: { de: 'Flur', vi: 'Hành lang' },
  D: { de: 'Haustür', vi: 'Cửa nhà' },
  F: { de: 'Vor dem Haus', vi: 'Trước nhà' },
  W: { de: 'Am Fenster', vi: 'Bên cửa sổ' },
  O: { de: 'Schreibtisch', vi: 'Bàn làm việc' },
  S: { de: 'Treppe', vi: 'Cầu thang' },
  B: { de: 'Balkon', vi: 'Ban công' },
  G: { de: 'Garten', vi: 'Vườn' },
  R: { de: 'Bach im Wald', vi: 'Suối trong rừng' },
  P: { de: 'Hafen', vi: 'Bến cảng' },
  V: { de: 'Gehweg', vi: 'Vỉa hè' },
  U: { de: 'Haltestelle', vi: 'Trạm xe buýt' },
  A: { de: 'Park', vi: 'Công viên' },
  C: { de: 'Küste', vi: 'Bờ biển' },
  X: { de: 'Leuchtturm', vi: 'Hải đăng' },
} satisfies Record<string, Copy>
export type Spot = keyof typeof SPOTS
const DAY_SPOTS =
  'KTKLTHFHKT' + 'DWHRKLTGKK' + 'WWLTPKKTKH' + // 1–30
  'HLVUBAVHOL' + 'TRTHORHORH' + 'KKRVTRTWLC' + // 31–60
  'TLCSDDSLKC' + 'SDDSSWTTHO' + 'LLKTKLHXTK'   // 61–90
const spotKey = (day: number) => DAY_SPOTS[day - 1] as Spot
// For Home: the place of a day.
export const placeOfDay = (day: number): Spot => spotKey(day) ?? 'O'
export const baseDaySpot = (day: number): Copy => SPOTS[spotKey(day)]
// Place name of the day; the admin can rename it per language (Program → day → Map).
export const daySpot = (day: number): Copy => { const b = baseDaySpot(day), o = dayTexts(day).spot; return { de: o?.de || b.de, vi: o?.vi || b.vi, en: o?.en } }
const daysAt = (keys: string) => Array.from({ length: 90 }, (_, i) => i + 1).filter(d => keys.includes(spotKey(d)))

// World-space stops. Signs stay at the landmark, independent of the individual day markers.
export type Point = [number, number]
/** How roomy the island is (1: the first, tight one). Places and ways move apart; houses, trees and Vestibu keep their size. */
export const ROOM = 1.8
/** The places as first measured; the puzzle picture is drawn from these. */
export const near = {
  home: [0, 23], garden: [-5, 26], harbor: [0, 33.4],
  street: [10, 10], bus: [11, 7], park: [11, 0],
  bridge: [-8, 20], stones: [-8, -9], brook: [-5, -13],
  lookout: [-10, -19], coast: [-9, -28], tower: [2, -31],
} satisfies Record<string, Point>
export type Stop = keyof typeof near
export const stops = Object.fromEntries(Object.entries(near).map(([name, [x, z]]) => [name, [x * ROOM, z * ROOM]])) as Record<Stop, Point>
export function stopForDay(day: number): Stop {
  switch (spotKey(day)) {
    case 'G': return 'garden'
    case 'P': return 'harbor'
    case 'V': return 'street'
    case 'U': return 'bus'
    case 'A': return 'park'
    case 'R': return day === 14 ? 'bridge' : day === 42 ? 'stones' : 'brook'
    case 'C': return day === 60 ? 'lookout' : 'coast'
    case 'X': return 'tower'
    default: return 'home'
  }
}

export type MapPlace = { stop: Stop; main?: boolean; name: Copy; days: number[] }
export const mapPlaces: MapPlace[] = [
  { stop: 'home', main: true, name: { de: 'Vestibus Haus', vi: 'Nhà Vestibu' }, days: daysAt('KTLHDFWOSB') },
  { stop: 'harbor', main: true, name: SPOTS.P, days: daysAt('P') },
  { stop: 'brook', main: true, name: { de: 'Wald', vi: 'Khu rừng' }, days: daysAt('R') },
  { stop: 'coast', main: true, name: SPOTS.C, days: daysAt('C') },
  { stop: 'tower', main: true, name: SPOTS.X, days: daysAt('X') },
  { stop: 'bridge', name: { de: 'Holzbrücke', vi: 'Cầu gỗ' }, days: [14] },
  { stop: 'garden', name: { de: 'Wegweiser', vi: 'Biển chỉ đường' }, days: daysAt('G') },
  { stop: 'street', name: SPOTS.V, days: daysAt('V') },
  { stop: 'bus', name: SPOTS.U, days: daysAt('U') },
  { stop: 'park', name: SPOTS.A, days: daysAt('A') },
  { stop: 'stones', name: { de: 'Trittsteine', vi: 'Đá kê bước' }, days: [42] },
  { stop: 'brook', name: { de: 'Bach', vi: 'Con suối' }, days: daysAt('R').filter(d => stopForDay(d) === 'brook') },
  { stop: 'lookout', name: { de: 'Aussicht', vi: 'Điểm ngắm hải đăng' }, days: [60] },
]

// The journey follows the island, even when a chapter returns to an indoor scene.
// Fix landmark days first, then space the intervening days by distance along each leg.
const itinerary: [number, Point, ...Point[]][] = [
  [1, near.home],
  [14, [-2.9,23], [-3,15], [-8,12], [-12,15], [-11,20], near.bridge],
  [18, [-6,20], [-5.8,22], near.garden],
  [25, [-8,26], [-9,29], [-6,32], near.harbor],
  [33, [3,30.5], [7,27], [7.6,23], [12,16], near.street],
  [34, near.bus],
  [36, [6.5,5], [7,2], near.park],
  [42, [5,-2], [-3,-6], [-5,-9], near.stones],
  [46, [-11,-9], [-12,-6], [-12,-2.6]],
  [49, [-15.4,-4], [-14,-11], [-11,-14]],
  [53, [-8,-17], [-3,-17], [0,-12], near.brook],
  [56, [-3,-9], [2,-9], [3,-14]],
  [60, [1,-18], [-4,-20], near.lookout],
  [63, [-10,-21], [-9,-24]],
  [70, [-6,-23], [-3,-25], [-4,-28], near.coast],
  [76, [-9,-31], [-5,-32], [0,-28], [2,-23], [6,-20]],
  [82, [9,-15], [12,-17], [11,-24]],
  [88, [9,-28], [6,-31], near.tower],
  [90, [-1,-32], [-2,-34]],
]
const walk = (legs: typeof itinerary): Point[] => {
  const spots: Point[] = [legs[0][1]]
  for (const [end, ...waypoints] of legs.slice(1)) {
    const points = [spots[spots.length-1], ...waypoints]
    const lengths = [0]
    for (let i = 1; i < points.length; i++) {
      const [x,z] = points[i], [a,b] = points[i-1]
      lengths.push(lengths[i-1] + Math.hypot(x-a,z-b))
    }
    const count = end-spots.length
    for (let step=1; step<count; step++) {
      const distance = lengths[lengths.length-1] * step/count
      const i = lengths.findIndex(n => n >= distance)
      const t = (distance-lengths[i-1]) / (lengths[i]-lengths[i-1])
      const [x,z] = points[i-1], [a,b] = points[i]
      spots.push([x+(a-x)*t, z+(b-z)*t])
    }
    spots.push(points[points.length-1])
  }
  return spots
}
/** The way as first measured, for the puzzle picture. */
export const steps = walk(itinerary)
// On the island some legs take a shorter way: there the days stood much further apart than elsewhere.
const direct: Record<number, Point[]> = {
  36: [[9,3.6], near.park],
  53: [[-8,-16.6], [-3.6,-16.6], near.brook],
  56: [[-1.6,-10.8], [3,-14]],
  60: [[0,-17.6], [-5,-19.6], near.lookout],
}
export const dayPoints: Point[] = walk(itinerary.map(([end, ...way]) => [end, ...(direct[end] ?? way)] as [number, Point, ...Point[]])).map(([x, z]) => [x * ROOM, z * ROOM])
