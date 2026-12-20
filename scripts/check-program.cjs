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
  // Customer plan: 66 exercise days without repeats, favourite days 7…84, game days 11…88.
  const picks = []
  for (let d = 1; d <= 90; d++) {
    const kind = p.bonusKind(d)
    if (d % 7 === 0) assert.equal(kind, 'lieblings', `day ${d}`)
    else if (d >= 11 && (d - 11) % 7 === 0) assert.equal(kind, 'spiel', `day ${d}`)
    else { assert.equal(kind, 'uebung', `day ${d}`); picks.push(p.bonusFor(d).id) }
  }
  assert.equal(picks.length, 66)
  assert.equal(new Set(picks).size, 66)
  assert.equal(p.bonusFor(7), undefined)
  assert.equal(p.bonusPoolFor(7).length, 6)
  assert.ok(p.bonusPoolFor(11).length >= 7)

  const [a] = p.bonusExercises
  setOverrides({ 2: { bonusUebung: a.id } })
  assert.equal(p.bonusFor(2).id, a.id, 'Admin pick wins')
  setOverrides({ 2: { bonusUebung: 'removed-exercise' } })
  assert.equal(p.bonusFor(2).id, p.bonusPlanExercise(2).id, 'Invalid IDs fall back to the plan')
  setOverrides({ 7: { bonusUebung: a.id } })
  assert.equal(p.bonusKind(7), 'uebung', 'Admin can put an exercise on a favourite day')

  setOverrides({ 1: { begruessung: 'Custom greeting', bonusImpuls: 'Custom bonus prompt', affirmation: 'Custom affirmation' } })
  assert.equal(p.localDay(1).begruessung, 'Custom greeting')
  assert.equal(p.localDay(1).bonusImpuls, 'Custom bonus prompt')
  assert.equal(p.affirmationFor(1), 'Custom affirmation')
  setOverrides({})
  assert.ok(p.localDay(1).begruessung)
  assert.ok(p.affirmationFor(1))
  assert.equal(p.baseVideo(), p.baseExercise.video)
  console.log(`PASS ${language}: 90-day bonus plan (66 exercises, favourite and game days), admin picks, admin overrides, content fallback`)
}
