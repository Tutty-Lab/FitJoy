// Run with Node 22.13+: node --experimental-strip-types scripts/check-map-places.mjs
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dayPoints, daySpot, mapPlaces, stops, stopForDay } from '../src/data/mapPlaces.ts'

const plan = readFileSync(new URL('../docs/KE-HOACH-HOME-90-NGAY.md', import.meta.url), 'utf8')
const rows = plan.split('## 7.').at(-1).split('\n').filter(line => /^\| \d+ \|/.test(line))
const aliases = { 'suối, rừng': 'suối trong rừng', 'cửa sổ': 'bên cửa sổ' }
assert.equal(rows.length, 90)
rows.forEach((line, i) => {
  const [, number, , location] = line.split('|').map(cell => cell.trim())
  const day = i + 1
  assert.equal(Number(number), day)
  assert.equal(daySpot(day).vi.toLowerCase(), aliases[location] ?? location, 'Day ' + day)
  const stop = stopForDay(day)
  assert.ok(stops[stop] && mapPlaces.some(p => p.stop === stop && p.days.includes(day)), 'No marker for day ' + day)
})
for (const [day, expected] of Object.entries({
  14: 'bridge', 18: 'garden', 25: 'harbor', 34: 'bus', 36: 'park', 37: 'street',
  42: 'stones', 53: 'brook', 60: 'lookout', 63: 'coast', 70: 'coast', 88: 'tower', 90: 'home',
})) assert.equal(stopForDay(Number(day)), expected, 'Day ' + day)
assert.equal(dayPoints.length, 90)
dayPoints.forEach(([x,z], i) => {
  for (let j=0; j<i; j++) {
    const [a,b] = dayPoints[j]
    const distance = Math.hypot(x-a,z-b)
    assert.ok(distance > 1.4, 'Overlapping days ' + (j+1) + ' and ' + (i+1))
    if (j === i-1) assert.ok(distance < 6, 'Gap before day ' + (i+1))
  }
})
for (const day of [1,14,18,25,33,34,36,42,53,60,70,88]) {
  assert.deepEqual(dayPoints[day-1], stops[stopForDay(day)], 'Landmark ' + day)
}
console.log('90 distinct day markers, 12 landmarks, journal locations verified.')
