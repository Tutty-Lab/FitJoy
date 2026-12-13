import type { Copy } from './story'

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
type Spot = keyof typeof SPOTS
const DAY_SPOTS =
  'KTKLTHFHKT' + 'DWHRKLTGKK' + 'WWLTPKKTKH' + // 1–30
  'HLVUBAVHOL' + 'TRTHORHORH' + 'KKRVTRTWLC' + // 31–60
  'TLCSDDSLKC' + 'SDDSSWTTHO' + 'LLKTKLHXTK'   // 61–90
const spotKey = (day: number) => DAY_SPOTS[day - 1] as Spot
export const daySpot = (day: number): Copy => SPOTS[spotKey(day)]
const daysAt = (keys: string) => Array.from({ length: 90 }, (_, i) => i + 1).filter(d => keys.includes(spotKey(d)))

// Story places on the 3D map. `at` is a map position in percent; otherwise the sign stands at the day's dot.
// `days` are the story days that happen there. Main places are always visible, the others appear when zoomed in.
export type MapPlace = { day?: number; at?: [number, number]; main?: boolean; name: Copy; days: number[] }
export const mapPlaces: MapPlace[] = [
  { day: 1, main: true, name: { de: 'Vestibus Haus', vi: 'Nhà Vestibu' }, days: daysAt('KTLHDFWOSBG') },
  { at: [42, 121], main: true, name: { de: 'Hafen', vi: 'Bến cảng' }, days: daysAt('P') },
  { at: [29, 47], main: true, name: { de: 'Wald', vi: 'Khu rừng' }, days: daysAt('R') },
  { day: 70, main: true, name: { de: 'Küste', vi: 'Bờ biển' }, days: daysAt('C') },
  { day: 90, main: true, name: { de: 'Leuchtturm', vi: 'Hải đăng' }, days: daysAt('X') },
  { day: 14, name: { de: 'Holzbrücke', vi: 'Cầu gỗ' }, days: [14] },
  { day: 18, name: { de: 'Wegweiser', vi: 'Biển chỉ đường' }, days: [18] },
  { day: 33, name: { de: 'Gehweg', vi: 'Vỉa hè' }, days: daysAt('V') },
  { day: 34, name: { de: 'Haltestelle', vi: 'Trạm xe buýt' }, days: [34] },
  { day: 36, name: { de: 'Park', vi: 'Công viên' }, days: [36] },
  { day: 42, name: { de: 'Trittsteine', vi: 'Đá kê bước' }, days: [42] },
  { day: 46, name: { de: 'Bach', vi: 'Con suối' }, days: [46] },
  { day: 60, name: { de: 'Aussicht', vi: 'Điểm ngắm hải đăng' }, days: [60] },
]
