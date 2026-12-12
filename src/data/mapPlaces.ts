import type { Copy } from './story'

// Story places on the 3D map. `at` is a map position in percent; otherwise the label sits at the day's dot.
// Main places are always visible, the others appear when zoomed in.
export type MapPlace = { day?: number; at?: [number, number]; main?: boolean; name: Copy }
export const mapPlaces: MapPlace[] = [
  { day: 1, main: true, name: { de: 'Vestibus Haus', vi: 'Nhà Vestibu' } },
  { at: [42, 121], main: true, name: { de: 'Hafen', vi: 'Bến cảng' } },
  { at: [29, 47], main: true, name: { de: 'Wald', vi: 'Khu rừng' } },
  { day: 73, main: true, name: { de: 'Küstenweg', vi: 'Đường ven biển' } },
  { day: 90, main: true, name: { de: 'Leuchtturm', vi: 'Hải đăng' } },
  { day: 14, name: { de: 'Holzbrücke', vi: 'Cầu gỗ' } },
  { day: 18, name: { de: 'Wegweiser', vi: 'Biển chỉ đường' } },
  { day: 34, name: { de: 'Haltestelle', vi: 'Trạm xe buýt' } },
  { day: 42, name: { de: 'Trittsteine', vi: 'Đá kê bước' } },
  { day: 46, name: { de: 'Bach', vi: 'Con suối' } },
  { day: 60, name: { de: 'Aussicht', vi: 'Điểm ngắm hải đăng' } },
]
