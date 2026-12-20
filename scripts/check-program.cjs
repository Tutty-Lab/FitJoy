// Regression checks for program selection/localization; no browser or server writes.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const ts = require('typescript')

function sandbox(lang) {
  let overrides = {}
  const file = path.resolve(__dirname, '../src/data/program.ts')
  const cache = new Map()
  function load(file) {
    if (cache.has(file)) return cache.get(file).exports
    const module = { exports: {} }
    cache.set(file, module)
    const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
    }).outputText.replace(/\bimport\.meta\.env\.DEV\b/g, 'false')
    vm.runInNewContext(code, {
      module, exports: module.exports,
      localStorage: { getItem: () => JSON.stringify(overrides) },
      require(name) {
        if (name === '../lib/i18n') return { lang, L: (de, vi) => lang === 'vi' ? vi : de }
        if (!name.startsWith('./')) throw new Error(`Unexpected dependency: ${name}`)
        const resolved = path.resolve(path.dirname(file), name)
        if (name.endsWith('.json')) return JSON.parse(fs.readFileSync(resolved, 'utf8'))
        return load(resolved + '.ts')
      },
    }, { filename: file })
    return module.exports
  }
  return { program: load(file), setOverrides: value => { overrides = value } }
}

for (const language of ['de', 'vi']) {
  const { program: p, setOverrides } = sandbox(language)
  assert.equal(p.programDays.length, 90)
  assert.equal(new Set(p.programDays.map(d => d.tag)).size, 90)
  assert.equal(p.SESSIONS_PER_DAY, 3)
  assert.equal(p.PRACTICE_SECONDS, 60)
  assert.equal(p.TEST_UNLOCK_ALL, false)
  const days = Array.from({ length: 90 }, (_, i) => i + 1)
  const special = days.filter(day => !p.bonusFor(day))
  assert.deepEqual([...special], days.filter(day => day >= 7 && day <= 88 && (day % 7 === 0 || (day >= 11 && day % 7 === 4))), 'Favourite and game days have no own exercise')
  const own = days.filter(day => p.bonusFor(day)).map(day => p.bonusFor(day).id)
  assert.equal(own.length, 66)
  assert.equal(new Set(own).size, 66, 'A bonus exercise must not repeat')
  assert.ok(p.dailyExercises.every(b => { const t = p.localExercise(b); return t.titel && t.anleitung && (language === 'de') === (t.anleitung === b.anleitung) }), 'Every exercise needs its own text in each language')
  assert.equal(p.weekExercises(7).length, 6)
  for (const day of [21, 56, 84]) assert.equal(p.weekExercises(day).length, 5, 'One day of the week before was a game day')
  const ex = n => p.dailyExercises[n - 1].id
  assert.deepEqual([...p.gamePool(11, [ex(1)])].map(b => b.id), [ex(1), ex(7), ex(11), p.bonusFor(10).id, p.bonusFor(9).id, p.bonusFor(8).id])
  assert.ok(p.bonusExercises.some(b => b.id === p.bonusFor(1).id), 'Library ids where the title matches')
  assert.equal(p.gamePool(88, []).length, 24)

  const b = p.bonusExercises[1]
  setOverrides({ 1: { bonusUebung: b.id }, 2: { bonusUebung: 'removed-exercise' }, 7: { bonusUebung: b.id } })
  assert.equal(p.bonusFor(1).id, b.id)
  assert.equal(p.bonusFor(7).id, b.id)
  assert.equal(p.bonusFor(2).id, ex(2), 'An unknown id falls back to the plan')

  setOverrides({ 1: { begruessung: 'Custom greeting', bonusImpuls: 'Custom bonus prompt', affirmation: 'Custom affirmation' } })
  assert.equal(p.localDay(1).begruessung, 'Custom greeting')
  assert.equal(p.localDay(1).bonusImpuls, 'Custom bonus prompt')
  assert.equal(p.affirmationFor(1), 'Custom affirmation')
  setOverrides({})
  assert.ok(p.localDay(1).begruessung)
  assert.ok(p.affirmationFor(1))
  assert.equal(p.baseVideo(), p.baseExercise.video)
  console.log(`PASS ${language}: 66 daily exercises, 12 favourite and 12 game days, translations, admin overrides, content fallback`)
}
