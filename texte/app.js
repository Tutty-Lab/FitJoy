// The page where the client changes the texts of the app and leaves notes. Every change goes to the database (api/texte.ts)
// and is kept on the device as well, so nothing is lost without a network. The code in the link (#code/…) opens it.
const app = document.getElementById('app'), $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)]
const data = await (await fetch('/texte/data.json')).json()
const stored = k => { try { return JSON.parse(localStorage.getItem(k)) } catch { return null } }, keep = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true } catch { return false } }
const code = /^#([a-z0-9]{12,})(?=\/|$)/.exec(location.hash)?.[1] ?? stored('texte.code') ?? '', KEY = `texte.${code.slice(0, 6)}`
const empty = () => ({ text: {}, note: {}, pins: {}, ok: {}, brand: {} })
const me = { ...empty(), ...stored(KEY)?.me } // what stands on this device
let known = stored(KEY)?.known ?? {}, since = stored(KEY)?.since ?? 0 // what the database has, as far as this device has heard

const BRAND = [['name', 'Name der App', 'Der Gleichgewichts-Code'], ['short', 'Kurzer Name unter dem App-Symbol', 'Gleichgewicht'], ['claim', 'Untertitel', 'Dein 90-Tage-Programm für mehr Gleichgewicht'], ['figure', 'Name der Figur', 'Vestibu'], ['brand', 'Deine neue Marke', ''], ['words', 'Wording: Wörter, die du magst oder nicht magst', ''], ['look', 'Logo, Farben, Schrift', ''], ['more', 'Was mir sonst noch wichtig ist', '']]
const DAY = [['titel', 'Titel des Tages'], ['frage', 'Frage auf der Startseite'], ['gruss', 'Begrüßung vor der Übung'], ['story', 'Geschichte nach der Übung'], ['gedanke', 'Gedanke des Tages'], ['bonusfrage', 'Einladung zur Bonus-Minute'], ['bname', 'Bonusübung: Name'], ['btext', 'Bonusübung: Anleitung'], ['ort', 'Ort']]
const items = [...data.screens.map(s => ({ ...s, kind: 'bildschirme', fields: s.texts.map(t => ({ t: t.t, label: t.k })) })),
  ...data.days.map(d => ({ id: 'd' + d.n, kind: 'tage', title: `Tag ${d.n}: ${d.f.titel}`, img: `d/${d.n}.webp`, n: d.n, fields: DAY.filter(([k]) => d.f[k]).map(([k, label]) => ({ t: d.f[k], label })) })),
  ...data.vestibu.map(v => ({ ...v, kind: 'vestibu', fields: [] }))]
const byId = new Map(items.map(i => [i.id, i])), kinds = k => items.filter(i => i.kind === k)
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

const often = new Map(); items.forEach(i => new Set(i.fields.map(f => f.t)).forEach(t => often.set(t, (often.get(t) ?? 0) + 1)))
const edited = t => me.text[t] !== undefined && me.text[t] !== t
const noted = id => Boolean(me.note[id]?.trim() || me.pins[id]?.length)
const changed = i => i.fields.some(f => edited(f.t)) || noted(i.id), seen = i => Boolean(me.ok[i.id]) || changed(i)
const allTexts = [...new Set([...items.flatMap(i => i.fields.map(f => f.t)), ...Object.values(data.more).flat()])]
const total = () => allTexts.filter(edited).length + items.filter(i => noted(i.id)).length + BRAND.filter(([k, , was]) => me.brand[k]?.trim() && me.brand[k] !== was).length

const flat = () => Object.fromEntries(Object.entries(me).flatMap(([kind, all]) => Object.entries(all).map(([k, v]) => [`${kind}|${k}`, JSON.stringify(v)])))
/** Changes the database does not have yet; null takes an entry back. */
const open = () => { const now = flat(); return [...new Set([...Object.keys(now), ...Object.keys(known)])].filter(k => (now[k] ?? null) !== (known[k] ?? null)).map(k => [k, now[k] ?? null]) }
const status = (t, how = '') => { const s = $('#saved'); s.textContent = t; s.className = how }
let timer, busy = false, again = false, fails = 0
const local = () => keep(KEY, { me, known, since })
function save() { local(); status('Speichert…'); count(); clearTimeout(timer); timer = setTimeout(sync, 700) }
/** Sends what is new here, takes over what is new there. What was changed here and not yet sent always wins. */
async function sync() {
  clearTimeout(timer); if (busy) { again = true; return } busy = true
  try {
    for (;;) {
      const set = open().slice(0, 100), res = await fetch('/api/texte', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code, set, since: Math.max(0, since - 10000) }), signal: AbortSignal.timeout(15000) })
      if (res.status === 403) return closed()
      if (!res.ok) throw new Error(String(res.status))
      const got = await res.json(); for (const [k, v] of set) { if (v === null) delete known[k]; else known[k] = v }
      const waiting = new Set(open().map(([k]) => k)); let fresh = false
      for (const [k, v] of got.rows) { if ((known[k] ?? null) === v) continue
        if (v === null) delete known[k]; else known[k] = v
        if (waiting.has(k)) continue
        const cut = k.indexOf('|'), kind = k.slice(0, cut), name = k.slice(cut + 1); if (!me[kind]) continue
        if (v === null) delete me[kind][name]; else me[kind][name] = JSON.parse(v); fresh = true }
      since = got.now; local(); count()
      if (fresh && !/TEXTAREA|INPUT/.test(document.activeElement?.tagName ?? '')) { const y = scrollY; route(); scrollTo(0, y) }
      if (!open().length) break
    }
    fails = 0; status('Gespeichert')
  } catch { fails++; status(local() ? 'Offline (auf diesem Gerät gespeichert)' : 'Nicht gespeichert. Bitte nicht im privaten Modus öffnen.', 'bad'); timer = setTimeout(sync, Math.min(30000, 3000 * fails)) } finally { busy = false }
  if (again) { again = false; sync() }
}
function closed() { stop = true; clearTimeout(timer); status(''); $('.tabs').hidden = true; app.innerHTML = '<h1>Link ungültig</h1><p>Bitte öffne die Seite mit dem Link, den Tung dir geschickt hat.</p>' }
let stop = false
function count() { const n = total(); $('#count').textContent = n ? `(${n})` : '' }

const grow = el => { if (CSS.supports('field-sizing', 'content')) return; el.style.height = 'auto'; el.style.height = el.scrollHeight + 4 + 'px' }
let uid = 0
const field = (t, label) => { const id = 'f' + ++uid; return `<div class="field ${edited(t) ? 'edited' : ''}" data-t="${esc(t)}"><label for="${id}">${esc(label)}${often.get(t) > 1 ? ` (an ${often.get(t)} Stellen verwendet)` : ''}</label><textarea id="${id}" rows="1">${esc(me.text[t] ?? t)}</textarea><p class="old" ${edited(t) ? '' : 'hidden'}>Bisher: ${esc(t)} <button type="button" class="text" data-reset>Zurücksetzen</button></p></div>` }
function wire(root) {
  $$('.field[data-t]', root).forEach(box => { const t = box.dataset.t, area = $('textarea', box), show = () => { box.classList.toggle('edited', edited(t)); $('.old', box).hidden = !edited(t); grow(area) }
    area.addEventListener('input', () => { if (area.value === t) delete me.text[t]; else me.text[t] = area.value; show(); save() })
    $('[data-reset]', box).onclick = () => { delete me.text[t]; area.value = t; show(); save(); area.focus() } })
  $$('textarea', root).forEach(grow)
}

const pic = i => `/texte/img/${i.img}`
const state = i => changed(i) ? '<span class="state new">geändert</span>' : me.ok[i.id] ? '<span class="state">in Ordnung</span>' : '<span></span>'
const row = i => `<li><a href="#/${i.kind}/${i.id}"><img src="${pic(i)}" alt="" width="48" height="72" loading="lazy" decoding="async" /><span>${esc(i.title)}</span>${state(i)}</a></li>`
const figure = i => `<a href="#/${i.kind}/${i.id}"><img src="${pic(i)}" alt="" loading="lazy" decoding="async" />${esc(i.title)}${changed(i) ? ' <span class="state new">geändert</span>' : ''}</a>`
const words = i => [i.title, ...i.fields.flatMap(f => [f.t, me.text[f.t] ?? ''])].join(' ').toLowerCase()

function brand() {
  app.innerHTML = `<h1>Name & Marke</h1><p class="muted">Was noch offen ist, einfach leer lassen.</p>${BRAND.map(([k, label, was]) => `<div class="field"><label for="b-${k}">${label}</label><textarea id="b-${k}" rows="1" data-b="${k}">${esc(me.brand[k] ?? was)}</textarea>${was ? `<p class="old">Bisher: ${was}</p>` : ''}</div>`).join('')}`
  $$('[data-b]').forEach(a => { grow(a); a.oninput = () => { me.brand[a.dataset.b] = a.value; grow(a); save() } })
}
function list(kind) {
  const all = kinds(kind), [title, sub] = { bildschirme: ['Bildschirme', 'Bildschirm öffnen und Texte direkt ändern. Ein Klick ins Bild setzt eine Notiz an diese Stelle. Alles wird automatisch gespeichert.'], tage: ['90 Tage', 'Titel, Geschichte, Gedanke und Bonusübung für jeden Tag.'], vestibu: ['Vestibu', 'Bild öffnen, um eine Notiz zu schreiben.'] }[kind]
  const more = g => data.more[g] ? `<details><summary>Weitere Texte in diesem Bereich (${data.more[g].length})</summary><div>${data.more[g].map(t => field(t, 'Text')).join('')}</div></details>` : ''
  const body = q => { const hit = q ? all.filter(i => words(i).includes(q)) : all, rows = (t, l, extra = '') => l.length ? `<h2>${t}</h2><ul class="rows">${l.map(row).join('')}</ul>${extra}` : ''
    if (!hit.length) return '<p>Nichts gefunden.</p>'
    if (kind === 'bildschirme') return data.groups.map(([g, t]) => rows(t, hit.filter(i => i.g === g), q ? '' : more(g))).join('')
    if (kind === 'tage') return [0, 1, 2].map(p => rows(`Tag ${p * 30 + 1} bis ${p * 30 + 30}`, hit.filter(i => Math.ceil(i.n / 30) === p + 1))).join('')
    return `<h2>Figuren</h2><div class="pics">${hit.filter(i => !i.two).map(figure).join('')}</div><h2>Bewegungen auf der Startseite</h2><div class="pics">${hit.filter(i => i.two).map(figure).join('')}</div>` }
  app.innerHTML = `<h1>${title}</h1><p>${sub}</p><p class="muted">${all.filter(seen).length} von ${all.length} bearbeitet</p>${kind === 'vestibu' ? '' : '<input type="search" placeholder="Suchen" aria-label="Suchen" />'}<div id="list">${body('')}</div>`
  wire(app)
  const find = $('input[type=search]'); if (find) find.oninput = () => { $('#list').innerHTML = body(find.value.trim().toLowerCase()); wire($('#list')) }
  $$('details').forEach(d => { d.ontoggle = () => $$('textarea', d).forEach(grow) })
}
function detail(i) {
  const l = kinds(i.kind), at = l.indexOf(i), go = (x, t, cls = '') => x ? `<a class="btn ${cls}" href="#/${i.kind}/${x.id}">${t}</a>` : ''
  app.innerHTML = `<p><a href="#/${i.kind}">Zur Übersicht</a></p><h1>${esc(i.title)}</h1><p class="muted">${at + 1} von ${l.length}</p>
    <div class="work ${i.two ? 'is-wide' : ''}"><div><div class="pic ${i.two ? 'wide' : ''}"><img src="${pic(i)}" alt="${esc(i.title)}" /></div>${i.n ? `<h2>Bild zur Geschichte</h2><img class="story" src="/days/day${i.n}.webp" alt="Bild zu Tag ${i.n}" loading="lazy" width="320" style="max-width:100%;height:auto" />` : ''}</div>
    <div>${i.fields.map(f => field(f.t, f.label)).join('')}
      ${i.day ? `<p class="muted">Titel, Geschichte und Gedanke stehen bei <a href="#/tage/d${i.day}">Tag ${i.day}</a>.</p>` : ''}
      <div id="pins"></div><div class="field"><label for="note">Notiz zum Aussehen (oder ins Bild klicken)</label><textarea id="note" rows="2">${esc(me.note[i.id] ?? '')}</textarea></div>
      <label class="check"><input type="checkbox" id="ok" ${me.ok[i.id] ? 'checked' : ''} /> In Ordnung</label>
      <div class="steps">${go(l[at - 1], 'Zurück')}${go(l[at + 1], 'Weiter', 'main')}</div></div></div>`
  const box = $('.pic')
  const pins = () => { const p = me.pins[i.id] ?? []; $$('.pin', box).forEach(x => x.remove())
    p.forEach((x, n) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'pin'; b.textContent = n + 1; b.style.left = x.x + '%'; b.style.top = x.y + '%'; b.setAttribute('aria-label', `Notiz ${n + 1}`); b.onclick = e => { e.stopPropagation(); $(`[data-pin="${n}"]`).focus() }; box.append(b) })
    $('#pins').innerHTML = p.map((x, n) => `<div class="pinrow"><span class="pin" aria-hidden="true">${n + 1}</span><textarea rows="1" data-pin="${n}" aria-label="Notiz ${n + 1}" placeholder="Notiz">${esc(x.t)}</textarea><button type="button" class="text" data-del="${n}">Löschen</button></div>`).join('')
    $$('[data-pin]').forEach(a => { grow(a); a.oninput = () => { me.pins[i.id][a.dataset.pin].t = a.value; grow(a); save() } })
    $$('[data-del]').forEach(b => { b.onclick = () => { me.pins[i.id].splice(b.dataset.del, 1); if (!me.pins[i.id].length) delete me.pins[i.id]; save(); pins() } }) }
  box.onclick = e => { const r = box.getBoundingClientRect(); (me.pins[i.id] ??= []).push({ x: Math.round((e.clientX - r.left) / r.width * 1000) / 10, y: Math.round((e.clientY - r.top) / r.height * 1000) / 10, t: '' }); save(); pins(); $(`[data-pin="${me.pins[i.id].length - 1}"]`).focus() }
  $('#note').oninput = e => { if (e.target.value.trim()) me.note[i.id] = e.target.value; else delete me.note[i.id]; grow(e.target); save() }
  $('#ok').onchange = e => { if (e.target.checked) me.ok[i.id] = 1; else delete me.ok[i.id]; save() }
  wire(app); pins()
}

const area = i => i.kind === 'bildschirme' ? `Bildschirm ${items.indexOf(i) + 1} „${i.title}“` : i.kind === 'tage' ? i.title : `Vestibu „${i.title}“`
/** Everything that was changed, in the order of the app; a text that stands on several screens comes once. */
function changes() {
  const out = [], done = new Set()
  for (const [k, label, was] of BRAND) if (me.brand[k]?.trim() && me.brand[k] !== was) out.push({ where: 'Name & Marke', label, was, now: me.brand[k], href: '#/marke' })
  const text = (t, where, href) => { if (edited(t) && !done.has(t)) { done.add(t); out.push({ where, label: 'Text', was: t, now: me.text[t], href }) } }
  for (const i of items) { const href = `#/${i.kind}/${i.id}`; i.fields.forEach(f => text(f.t, area(i), href)); (me.pins[i.id] ?? []).forEach((p, n) => out.push({ where: area(i), label: `Notiz ${n + 1} im Bild`, at: ` (${Math.round(p.x)} % von links, ${Math.round(p.y)} % von oben)`, now: p.t || '(ohne Notiz)', href })); if (me.note[i.id]?.trim()) out.push({ where: area(i), label: 'Notiz zum Aussehen', now: me.note[i.id], href }) }
  for (const [g, l] of Object.entries(data.more)) l.forEach(t => text(t, `Weitere Texte, ${data.groups.find(x => x[0] === g)[1]}`, '#/bildschirme'))
  return out
}
const LINE = '=== Daten für Tung, bitte so lassen ==='
function file() {
  const day = new Date().toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' }), l = changes(), body = l.map(c => `${c.where}\n${c.label}${c.at ?? ''}${c.was ? `\n  vorher: ${c.was}` : ''}\n  ${c.was ? 'neu: ' : ''}${c.now === '' ? '(leer)' : c.now}`).join('\n\n')
  return new File([`Der Gleichgewichts-Code: Texte und Notizen\nStand: ${day} · ${l.length} ${l.length === 1 ? 'Änderung' : 'Änderungen'} · ${items.filter(i => me.ok[i.id] && !changed(i)).length} Seiten in Ordnung\n\n${body}\n\n${LINE}\n${JSON.stringify(me)}\n`], `Gleichgewichts-Code Texte ${new Date().toLocaleDateString('en-CA')}.txt`, { type: 'text/plain' })
}
function send() {
  const l = changes(), can = (() => { try { return navigator.canShare?.({ files: [file()] }) } catch { return false } })()
  app.innerHTML = `<h1>Änderungen</h1><p>${l.length ? `${l.length} ${l.length === 1 ? 'Änderung' : 'Änderungen'}. Tung sieht sie ebenfalls.` : 'Noch keine Änderungen.'}</p>
    ${l.map(c => `<div class="diff"><a href="${c.href}">${esc(c.where)}</a>${c.label === 'Text' ? '' : ` <span class="muted">${esc(c.label)}</span>`}${c.was ? `<del>${esc(c.was)}</del>` : ''}<ins>${esc(c.now === '' ? '(leer)' : c.now)}</ins></div>`).join('')}
    <details><summary>Als Datei sichern oder öffnen</summary><div class="steps">${can ? '<button type="button" class="btn" id="share">Datei schicken</button>' : ''}<button type="button" class="btn" id="down">Datei sichern</button><button type="button" class="btn" id="open">Datei öffnen</button><input type="file" id="pick" accept=".txt,text/plain" hidden /></div><p id="msg" role="status"></p></details>`
  const say = t => { $('#msg').textContent = t }
  $('#share')?.addEventListener('click', async () => { try { await navigator.share({ files: [file()] }); say('Datei geschickt.') } catch (e) { if (e.name !== 'AbortError') say('Das hat nicht geklappt. Bitte die Datei sichern und selbst schicken.') } })
  $('#down').onclick = () => { const f = file(), a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); say('Datei gesichert.') }
  $('#open').onclick = () => $('#pick').click()
  $('#pick').onchange = async e => { const f = e.target.files[0]; if (!f) return
    try { const got = { ...empty(), ...JSON.parse((await f.text()).split(LINE)[1]) }; for (const k of Object.keys(empty())) Object.assign(me[k], got[k]); save(); send(); $('details').open = true; $('#msg').textContent = 'Datei geöffnet.' } catch { say('In dieser Datei sind keine Texte.') } }
}

function route() {
  if (stop) return
  if (!location.hash.startsWith('#' + code)) history.replaceState(null, '', `#${code}${location.hash.slice(1) || '/'}`) // the address always holds the whole link
  const [, tab = '', id = ''] = decodeURIComponent(location.hash).split('/'), here = ['tage', 'vestibu', 'marke', 'aenderungen'].includes(tab) ? tab : 'bildschirme'
  $$('.tabs a').forEach(a => { const on = a.dataset.tab === here; a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current') })
  const i = byId.get(id)
  if (i) detail(i); else if (here === 'marke') brand(); else if (here === 'aenderungen') send(); else list(here)
  if (!i && back[tab] !== undefined) scrollTo(0, back[tab]); else scrollTo(0, 0)
}
const back = {}; let last = ''
addEventListener('scroll', () => { if (last === location.hash && !last.split('/')[2]) back[last.split('/')[1] ?? ''] = scrollY }, { passive: true }) // the lists open where they were left
addEventListener('hashchange', () => { last = ''; route(); last = location.hash })
if (!code) closed()
else {
  keep('texte.code', code); route(); last = location.hash; count(); navigator.storage?.persist?.(); sync()
  addEventListener('online', sync); addEventListener('focus', sync)
  addEventListener('pagehide', () => { const set = open().slice(0, 100); if (set.length && JSON.stringify(set).length < 60000) fetch('/api/texte', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code, set, since: Date.now() }) }).catch(() => {}) }) // leaving right after typing
  setInterval(() => { if (document.visibilityState === 'visible' && !stop) sync() }, 30000) // so Tung sees new texts come in
}
