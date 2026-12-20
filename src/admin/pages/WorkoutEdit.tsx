import { useEffect, useState, type ReactNode } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { baseSteps, baseStepsOriginal, baseExercise, baseVideo, bonusExercises, bonusFor, bonusPlanExercise, bonusPlanKind, dayContent, excelDay, PROGRAM_DAYS, type ProgramDay } from '../../data/program'
import { getDayOverride, saveDay } from '../../services/catalog'
import { api } from '../../lib/api'
import { L, uiLang } from '../../lib/i18n'
import { baseDayTitle } from '../../data/story'
import { baseHomeInvite } from '../../data/homeInvite'
import { baseDayStory } from '../../data/storyDays'
import { dayArt } from '../../data/dayArt'
import { baseDaySpot } from '../../data/mapPlaces'
import type { DayTexts, TextKey, TextLang } from '../../data/dayTexts'
import { BookOpen, ChevronLeft, ChevronRight, Home, Dumbbell, MapPin, Plus, RotateCcw, Trash2 } from 'lucide-react'

const field = 'w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#f5b82e]'
type Form = Pick<ProgramDay, 'begruessung' | 'affirmation' | 'bonusImpuls'> & { bonusUebung: string }

function Label({ text, hint, children }: { text: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-xs font-bold tracking-[0.48px] text-[#6f7472] uppercase">{text}</span>
      {children}
      {hint && <span className="text-xs text-slate-500">{hint}</span>}
    </label>
  )
}

const LANGS: { code: TextLang; name: string }[] = [{ code: 'de', name: 'Deutsch' }, { code: 'vi', name: 'Tiếng Việt' }, { code: 'en', name: 'English' }]
type Tx = Record<TextKey, Record<TextLang, string>>
type Screen = 'home' | 'journal' | 'map'
const KEYS: TextKey[] = ['title', 'invite', 'story', 'spot']
function baseText(day: number, k: TextKey, lang: TextLang) {
  const c = k === 'title' ? baseDayTitle(day) : k === 'invite' ? baseHomeInvite(day) : k === 'spot' ? baseDaySpot(day) : baseDayStory(day)
  return (c as Record<string, string | undefined>)[lang] ?? ''
}
function loadTx(day: number): Tx {
  const o = (getDayOverride(day).texts ?? {}) as DayTexts
  const one = (k: TextKey) => Object.fromEntries(LANGS.map(l => [l.code, o[k]?.[l.code] ?? baseText(day, k, l.code)])) as Record<TextLang, string>
  return { title: one('title'), invite: one('invite'), story: one('story'), spot: one('spot') }
}

// One text the user sees: label, where it shows, the text box and a way back to the original.
function TextField({ label, where, value, original, rows = 2, onChange, onFocus }: { label: string; where: string; value: string; original: string; rows?: number; onChange: (v: string) => void; onFocus: () => void }) {
  const edited = value !== original
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-sm font-bold text-[#3c3c3c]">{label}{edited && <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-700">{L('Geändert', 'Đã sửa')}</span>}</span>
        {edited && <button type="button" onClick={() => onChange(original)} className="flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-[#3c3c3c]"><RotateCcw className="size-3.5" aria-hidden="true" />{L('Original', 'Bản gốc')}</button>}
      </div>
      <span className="-mt-1 text-xs text-slate-500">{where}</span>
      <textarea rows={rows} className={field} value={value} placeholder={original || L('Leer', 'Trống')} onFocus={onFocus} onChange={e => onChange(e.target.value)} />
    </div>
  )
}

// Phone-sized copy of the Home screen and the journal page, so the admin sees where each text lands.
function Preview({ day, tx, lang, screen, setScreen }: { day: number; tx: Tx; lang: TextLang; screen: Screen; setScreen: (s: Screen) => void }) {
  const t = (k: TextKey) => tx[k][lang] || tx[k].de
  const word = { de: ['Tag', 'Weiter', 'Tagebuch', 'Üben'], vi: ['Ngày', 'Tiếp tục', 'Nhật ký', 'Tập'], en: ['Day', 'Continue', 'Journal', 'Practice'] }[lang]
  return (
    <div className="flex flex-col items-center gap-3">
      <div role="tablist" className="flex rounded-lg border border-slate-200 bg-white p-0.5">
        {(['home', 'journal', 'map'] as const).map(s => <button key={s} role="tab" type="button" aria-selected={screen === s} onClick={() => setScreen(s)} className={`rounded-md px-3 py-1.5 text-sm font-semibold ${screen === s ? 'bg-[#58cc02] text-white' : 'text-slate-600'}`}>{s === 'home' ? L('Startseite', 'Màn Home') : s === 'map' ? L('Karte', 'Bản đồ') : L('Tagebuch', 'Nhật ký')}</button>)}
      </div>
      <div className="relative h-[560px] w-[290px] overflow-hidden rounded-[36px] border-[8px] border-[#1f2937] bg-[#fbf8f1] shadow-xl">
        {screen === 'home' ? (
          <div className="flex h-full flex-col bg-cover bg-center px-4 pt-6 pb-5" style={{ backgroundImage: `url('${dayArt(day)}')` }}>
            <div className="flex items-start justify-between gap-2">
              <div className="rounded-xl bg-white/90 px-2 py-1 text-center leading-none shadow"><span className="block text-[9px] font-bold uppercase text-slate-500">{word[0]}</span><b className="text-lg">{String(day).padStart(2, '0')}</b></div>
              <h3 className="flex-1 text-center text-[17px] leading-tight font-black text-[#3c3c3c] [text-shadow:0_1px_0_#fff]">{t('title')}</h3>
              <div className="w-9" />
            </div>
            <p className="mx-auto mt-3 rounded-2xl bg-white/90 px-3 py-2 text-center text-[13px] font-semibold text-[#3c3c3c] shadow">{t('invite')}</p>
            <div className="flex-1" />
            <div className="rounded-[14px] bg-[#58cc02] py-3 text-center text-[15px] font-black text-white uppercase shadow-[0_4px_0_#58a700]">{word[1]}</div>
          </div>
        ) : screen === 'map' ? (
          <div className="relative h-full bg-[#8fd3e8]">
            <img src={import.meta.env.BASE_URL + 'map/island.webp'} alt="" className="absolute inset-0 h-full w-full object-cover opacity-90" />
            <div className="absolute inset-x-3 bottom-4 rounded-2xl bg-white p-3 shadow-[0_4px_0_#e5e5e5]">
              <div className="flex gap-3">
                <img src={dayArt(day)} alt="" className="size-16 rounded-xl object-cover" />
                <div className="min-w-0">
                  <p className="text-[11px] font-bold text-slate-500">{word[0]} {day}</p>
                  <h3 className="text-[15px] leading-tight font-black text-[#3c3c3c]">{t('title')}</h3>
                  <p className="mt-0.5 flex items-center gap-1 text-[12px] font-semibold text-[#1cb0f6]"><MapPin className="size-3.5" aria-hidden="true" />{t('spot')}</p>
                </div>
              </div>
              <div className="mt-3 rounded-[12px] bg-[#58cc02] py-2 text-center text-[13px] font-black text-white uppercase shadow-[0_3px_0_#58a700]">{word[3]}</div>
            </div>
          </div>
        ) : (
          <div className="h-full overflow-y-auto">
            <img src={dayArt(day)} alt="" className="aspect-[4/5] max-h-[300px] w-full object-cover object-[50%_58%]" />
            <div className="p-4">
              <p className="text-[11px] font-bold text-slate-500 uppercase">{word[2]} · {word[0]} {day}</p>
              <p className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#1cb0f6] px-2.5 py-1 text-[11px] font-bold text-white"><MapPin className="size-3" aria-hidden="true" />{t('spot')}</p>
              <h3 className="mt-1 text-lg leading-tight font-black text-[#3c3c3c]">{t('title')}</h3>
              <p className="mt-2 text-[13px] leading-6 whitespace-pre-line text-[#3c3c3c]">{t('story')}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// /admin/workouts/0 = base exercise video (all days); /admin/workouts/1–90 = day texts and bonus.
export default function WorkoutEdit() {
  const day = Number(useParams().day)
  const isBase = day === 0
  const load = (): Form => { const c = dayContent(day || 1); return { begruessung: c.begruessung, affirmation: c.affirmation, bonusImpuls: c.bonusImpuls, bonusUebung: c.bonusUebung ?? '' } }
  const [f, setF] = useState<Form>(load)
  const [video, setVideo] = useState(baseVideo())
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const [uploading, setUploading] = useState(false)
  const [tx, setTx] = useState<Tx>(() => loadTx(day || 1))
  const [lang, setLang] = useState<TextLang>(uiLang === 'vi' ? 'vi' : uiLang === 'en' ? 'en' : 'de')
  const [screen, setScreen] = useState<Screen>('home')
  const [steps, setSteps] = useState(() => ({ de: baseSteps('de'), vi: baseSteps('vi'), en: baseSteps('en') }))
  useEffect(() => { setF(load()); setTx(loadTx(day || 1)); setVideo(baseVideo()); setSaved(false); setError('') }, [day]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!Number.isInteger(day) || day < 0 || day > PROGRAM_DAYS) return <Navigate to="/admin/workouts" replace />

  const xl = excelDay(day || 1)
  const set = (k: keyof Form, v: string) => { setF({ ...f, [k]: v }); setSaved(false) }
  const setT = (k: TextKey, v: string) => { setTx({ ...tx, [k]: { ...tx[k], [lang]: v } }); setSaved(false) }
  const planKind = bonusPlanKind(day || 1)
  const planBonus = bonusPlanExercise(day || 1)
  const effectiveBonus = bonusFor(day || 1)

  async function save() {
    setSaving(true)
    try {
      if (isBase) {
        const changedSteps = Object.fromEntries(LANGS.map(l => [l.code, steps[l.code].map(x => x.trim()).filter(Boolean)]).filter(([c, v]) => JSON.stringify(v) !== JSON.stringify(baseStepsOriginal[c as TextLang])))
        await saveDay(0, { ...getDayOverride(0), video: video === baseExercise.video ? undefined : video, steps: Object.keys(changedSteps).length ? changedSteps : undefined })
      }
      else await saveDay(day, {
        begruessung: f.begruessung !== xl.begruessung ? f.begruessung : undefined,
        affirmation: f.affirmation !== xl.affirmation ? f.affirmation : undefined,
        bonusImpuls: f.bonusImpuls !== xl.bonusImpuls ? f.bonusImpuls : undefined,
        bonusUebung: f.bonusUebung !== (xl.bonusUebung ?? '') ? f.bonusUebung : undefined,
        texts: (() => {
          const out: DayTexts = {}
          for (const k of KEYS) for (const { code } of LANGS) {
            const v = tx[k][code].trim()
            if (v && v !== baseText(day, k, code)) out[k] = { ...out[k], [code]: v }
          }
          return Object.keys(out).length ? out : undefined
        })(),
      })
      setSaved(true); setError('')
    } catch (e) { setError(e instanceof Error ? e.message : L('Speichern fehlgeschlagen', 'Lưu thất bại')) } finally { setSaving(false) }
  }

  async function uploadVideo(file: File) {
    if (file.size > 100 * 1024 * 1024) return setError(L('Das Video muss kleiner als 100 MB sein', 'Video phải nhỏ hơn 100 MB'))
    setUploading(true); setError('')
    try {
      const data = await new Promise<string>((resolve, reject) => { const r = new FileReader(); r.onload = () => resolve(String(r.result)); r.onerror = () => reject(new Error('Could not read video')); r.readAsDataURL(file) })
      const result = await api<{ url: string }>('admin/video-upload', { method: 'POST', body: { day: 0, filename: file.name, contentType: file.type, data } })
      setVideo(result.url); setSaved(false)
    } catch (e) { setError(e instanceof Error ? e.message : L('Upload fehlgeschlagen', 'Tải lên thất bại')) } finally { setUploading(false) }
  }

  const changed = (k: keyof Form) => f[k] !== ((xl[k as keyof ProgramDay] as string | null) ?? '')

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link to="/admin/workouts" aria-label={L('Zurück zum Programm', 'Về Chương trình')} className="grid size-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"><ChevronLeft className="size-5" aria-hidden="true" /></Link>
          <h1 className="text-xl font-semibold tracking-tight">{isBase ? L('Basisübung · alle Tage', 'Bài nền · mọi ngày') : L(`Tag ${day}`, `Ngày ${day}`)}</h1>
        </div>
        <div className="flex items-center gap-2">
          {!isBase && <div className="flex h-10 items-center rounded-xl border border-slate-200 bg-white">
            <Link aria-label={L('Vorheriger Tag', 'Ngày trước')} aria-disabled={day <= 1} to={`/admin/workouts/${Math.max(1, day - 1)}`} className={`grid h-full w-10 place-items-center rounded-l-xl hover:bg-slate-50 ${day <= 1 ? 'pointer-events-none opacity-30' : ''}`}><ChevronLeft className="size-5" aria-hidden="true" /></Link>
            <span className="min-w-14 border-x border-slate-200 px-2 text-center text-sm font-semibold tabular-nums text-slate-600">{day} / {PROGRAM_DAYS}</span>
            <Link aria-label={L('Nächster Tag', 'Ngày sau')} aria-disabled={day >= PROGRAM_DAYS} to={`/admin/workouts/${Math.min(PROGRAM_DAYS, day + 1)}`} className={`grid h-full w-10 place-items-center rounded-r-xl hover:bg-slate-50 ${day >= PROGRAM_DAYS ? 'pointer-events-none opacity-30' : ''}`}><ChevronRight className="size-5" aria-hidden="true" /></Link>
          </div>}
          <button type="button" disabled={saving || uploading} onClick={save} className="h-10 rounded-xl bg-[#58cc02] px-5 text-sm font-bold text-white shadow-[0_3px_0_#58a700] active:translate-y-[2px] active:shadow-[0_1px_0_#58a700] disabled:opacity-60">{saving ? L('Speichern…', 'Đang lưu…') : saved ? L('Gespeichert', 'Đã lưu') : L('Speichern', 'Lưu')}</button>
        </div>
      </div>
      {error && <p role="alert" className="text-sm text-[#ba1a1a]">{error}</p>}

      {isBase ? (
        <section className="grid items-start gap-5 rounded-xl border border-slate-200 bg-white p-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <div className="flex flex-col gap-3 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-bold tracking-[0.48px] text-[#6f7472] uppercase">{L('Anleitung', 'Hướng dẫn')}</p>
              <div role="tablist" className="flex rounded-lg border border-slate-200 bg-white p-0.5">
                {LANGS.map(l => <button key={l.code} role="tab" type="button" aria-selected={lang === l.code} onClick={() => setLang(l.code)} className={`rounded-md px-2.5 py-1 text-xs font-semibold ${lang === l.code ? 'bg-[#ffd23f] text-[#3c3c3c]' : 'text-slate-600'}`}>{l.name}</button>)}
              </div>
            </div>
            <ol className="flex flex-col gap-2">
              {steps[lang].map((st, i) => <li key={i} className="flex items-start gap-2">
                <span className="mt-2 grid size-6 shrink-0 place-items-center rounded-full bg-[#58cc02] text-xs font-bold text-white">{i + 1}</span>
                <textarea rows={2} className={field} value={st} onChange={e => { const next = [...steps[lang]]; next[i] = e.target.value; setSteps({ ...steps, [lang]: next }); setSaved(false) }} />
                <button type="button" aria-label={L('Schritt löschen', 'Xoá bước')} onClick={() => { setSteps({ ...steps, [lang]: steps[lang].filter((_, k) => k !== i) }); setSaved(false) }} className="mt-2 rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-[#ba1a1a]"><Trash2 className="size-4" aria-hidden="true" /></button>
              </li>)}
            </ol>
            <div className="flex items-center gap-3">
              <button type="button" onClick={() => { setSteps({ ...steps, [lang]: [...steps[lang], ''] }); setSaved(false) }} className="flex items-center gap-1.5 rounded-lg border border-dashed border-slate-300 px-3 py-2 text-sm font-semibold text-[#c98a00] hover:bg-slate-50"><Plus className="size-4" aria-hidden="true" />{L('Schritt hinzufügen', 'Thêm bước')}</button>
              {JSON.stringify(steps[lang]) !== JSON.stringify(baseStepsOriginal[lang]) && <button type="button" onClick={() => { setSteps({ ...steps, [lang]: baseStepsOriginal[lang] }); setSaved(false) }} className="flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-[#3c3c3c]"><RotateCcw className="size-3.5" aria-hidden="true" />{L('Original', 'Bản gốc')}</button>}
            </div>
          </div>
          <div className="flex min-w-0 flex-col gap-1">
            <span className="text-xs font-bold tracking-[0.48px] text-[#6f7472] uppercase">{L('Video', 'Video')}</span>
            <label className="relative flex h-10 cursor-pointer items-center justify-center rounded-xl border border-dashed border-slate-300 px-3 text-sm font-semibold text-[#c98a00] hover:bg-mint focus-within:ring-2 focus-within:ring-[#f5b82e]">
              {uploading ? L('Wird hochgeladen…', 'Đang tải lên…') : L('Video ersetzen', 'Thay video')}
              <input aria-label={L('Video hochladen', 'Tải video lên')} type="file" accept="video/mp4,video/webm,video/quicktime" disabled={uploading} onChange={e => { const file = e.target.files?.[0]; if (file) void uploadVideo(file); e.currentTarget.value = '' }} className="absolute inset-0 cursor-pointer opacity-0" />
            </label>
            <video src={video} controls playsInline preload="metadata" className="mt-3 aspect-video w-full max-w-sm rounded-xl bg-black" />
          </div>
        </section>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="flex min-w-0 flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold text-slate-500">{L('Sprache der Texte', 'Ngôn ngữ đang sửa')}</span>
              <div role="tablist" className="flex rounded-lg border border-slate-200 bg-white p-0.5">
                {LANGS.map(l => <button key={l.code} role="tab" type="button" aria-selected={lang === l.code} onClick={() => setLang(l.code)} className={`rounded-md px-3 py-1.5 text-sm font-semibold ${lang === l.code ? 'bg-[#ffd23f] text-[#3c3c3c]' : 'text-slate-600'}`}>{l.name}{KEYS.some(k => tx[k][l.code] !== baseText(day, k, l.code)) && <span className="ml-1.5 inline-block size-1.5 rounded-full bg-amber-500 align-middle" />}</button>)}
              </div>
            </div>

            <section className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col gap-4">
              <h2 className="flex items-center gap-2 text-base font-bold"><Home className="size-[18px] text-[#58cc02]" aria-hidden="true" />{L('Startseite', 'Màn Home')}</h2>
              <TextField label={L('Titel des Tages', 'Tiêu đề ngày')} where={L('Große Überschrift oben auf dem Bild.', 'Chữ to ở đầu màn, nằm trên tranh.')} value={tx.title[lang]} original={baseText(day, 'title', lang)} rows={1} onFocus={() => setScreen('home')} onChange={v => setT('title', v)} />
              <TextField label={L('Frage von Vestibu', 'Câu hỏi của Vestibu')} where={L('Kurze Zeile unter dem Titel, lädt zum Üben ein.', 'Dòng ngắn dưới tiêu đề, mời người dùng tập.')} value={tx.invite[lang]} original={baseText(day, 'invite', lang)} rows={2} onFocus={() => setScreen('home')} onChange={v => setT('invite', v)} />
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col gap-4">
              <h2 className="flex items-center gap-2 text-base font-bold"><BookOpen className="size-[18px] text-[#1cb0f6]" aria-hidden="true" />{L('Tagebuch', 'Nhật ký')}</h2>
              <TextField label={L('Geschichte des Tages', 'Truyện của ngày')} where={L('Erscheint unter dem Bild, nachdem alle Minuten geschafft sind. Titel wie oben.', 'Hiện dưới tranh sau khi tập xong cả ngày. Tiêu đề lấy như ở trên.')} value={tx.story[lang]} original={baseText(day, 'story', lang)} rows={8} onFocus={() => setScreen('journal')} onChange={v => setT('story', v)} />
              {lang === 'en' && !baseText(day, 'story', 'en') && <p className="-mt-2 text-xs text-slate-500">{L('Ohne englischen Text zeigt die App die deutsche Geschichte.', 'Chưa có bản tiếng Anh thì app hiện bản tiếng Đức.')}</p>}
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col gap-4">
              <h2 className="flex items-center gap-2 text-base font-bold"><MapPin className="size-[18px] text-[#1cb0f6]" aria-hidden="true" />{L('Karte', 'Bản đồ')}</h2>
              <TextField label={L('Ort des Tages', 'Địa điểm của ngày')} where={L('Steht auf der Karte unter dem Titel und als Knopf im Tagebuch.', 'Hiện trên thẻ ngày ở bản đồ và nút xanh trong nhật ký.')} value={tx.spot[lang]} original={baseText(day, 'spot', lang)} rows={1} onFocus={() => setScreen('map')} onChange={v => setT('spot', v)} />
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col gap-4">
              <h2 className="flex items-center gap-2 text-base font-bold"><Dumbbell className="size-[18px] text-[#ff9600]" aria-hidden="true" />{L('Bonusübung', 'Bài bonus')}</h2>
              <Label text={L(`Tag ${day}`, `Ngày ${day}`)} hint={planKind === 'lieblings' ? L('Laut Plan: Lieblingsübung der letzten sechs Tage.', 'Theo kế hoạch: chọn bài yêu thích của 6 ngày trước.') : planKind === 'spiel' ? L('Laut Plan: Glücksrad oder Spiel.', 'Theo kế hoạch: vòng quay hoặc trò chơi.') : L('Laut Plan dieses Tages.', 'Theo kế hoạch của ngày này.')}>
                <select className={field} value={f.bonusUebung} onChange={e => set('bonusUebung', e.target.value)}>
                  <option value="">{planKind === 'uebung' ? L(`Plan: ${planBonus?.titel ?? ''}`, `Theo kế hoạch: ${planBonus?.titel ?? ''}`) : planKind === 'lieblings' ? L('Plan: Lieblingsübung', 'Theo kế hoạch: bài yêu thích') : L('Plan: Glücksrad', 'Theo kế hoạch: vòng quay')}</option>
                  {(['Gleichgewicht', 'Wahrnehmung', 'Entspannung', 'Bewegung'] as const).map(k => (
                    <optgroup key={k} label={k}>{bonusExercises.filter(b => b.kategorie === k).map(b => <option key={b.id} value={b.id}>{b.titel}</option>)}</optgroup>
                  ))}
                </select>
              </Label>
              {(() => { const b = bonusExercises.find(x => x.id === f.bonusUebung) ?? effectiveBonus; return b && (
                <div className="rounded-xl bg-slate-50 p-4 text-sm">
                  <p className="font-semibold">{b.titel} <span className="ml-1 rounded-full bg-mint px-2 py-0.5 text-xs text-[#c98a00]">{b.kategorie}</span></p>
                  <p className="mt-2 text-slate-600">{b.anleitung}</p>
                </div>) })()}
              <details className="text-sm">
                <summary className="cursor-pointer font-semibold text-slate-500">{L('Weitere Texte (Tagesrückblick)', 'Văn bản khác (xem lại ngày)')}</summary>
                <div className="mt-3 flex flex-col gap-4">
                  <Label text={L('Begrüßung von Vestibu', 'Lời chào của Vestibu')} hint={changed('begruessung') && L('Geändert', 'Đã sửa')}><textarea rows={3} className={field} value={f.begruessung} onChange={e => set('begruessung', e.target.value)} /></Label>
                  <Label text={L('Impuls für Bonus-Minuten', 'Gợi ý phút bonus')} hint={changed('bonusImpuls') && L('Geändert', 'Đã sửa')}><input className={field} value={f.bonusImpuls} onChange={e => set('bonusImpuls', e.target.value)} /></Label>
                </div>
              </details>
            </section>
          </div>
          <div className="lg:sticky lg:top-6"><Preview day={day} tx={tx} lang={lang} screen={screen} setScreen={setScreen} /></div>
        </div>
      )}
    </div>
  )
}
