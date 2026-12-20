import { accessFor, FREE_DAYS } from './_access.js'
import { body, route, sql } from './_lib.js'

// The signed-in user's profile and progress.
export default route(
  {
    async GET(_req, res, s) {
      const [user] = await sql`select username, email, name, role, data from users where id = ${s!.sub}`
      if (!user) return res.status(404).json({ error: 'Account not found' })
      const completed = await sql`select day from completions where user_id = ${s!.sub} order by day`
      const dates = await sql`select to_char(date, 'YYYY-MM-DD') as date from activity_days where user_id = ${s!.sub}`
      return { user: {...user, access: await accessFor(s!.sub)}, completed: completed.map(r => r.day), dates: dates.map(r => r.date) }
    },
    // `days` and `dates` come once, when a guest's progress moves into this account.
    async PUT(req, _res, s) {
      const { name, data, days, dates } = body<{ name: string; data: object; days?: { day: number; date: string }[]; dates?: string[] }>(req)
      await sql`update users set name = ${name ?? ''}, data = ${JSON.stringify(data ?? {})}::jsonb, updated_at = now() where id = ${s!.sub}`
      if (!Array.isArray(days) || !Array.isArray(dates)) return
      const isDate = (d: unknown) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)
      const last = (await accessFor(s!.sub)).active ? 90 : FREE_DAYS
      const done = days.filter(d => Number.isInteger(d?.day) && d.day >= 1 && d.day <= last && isDate(d.date)).slice(0, 90)
      await sql`insert into completions (user_id, day, completed_at) select ${s!.sub}::uuid, d.day, d.date from jsonb_to_recordset(${JSON.stringify(done)}::jsonb) as d(day int, date date) on conflict do nothing`
      await sql`insert into activity_days (user_id, date) select ${s!.sub}::uuid, d::date from jsonb_array_elements_text(${JSON.stringify(dates.filter(isDate).slice(0, 400))}::jsonb) as d on conflict do nothing`
    },
    // Permanent account deletion (App Store guideline 5.1.1(v)); progress rows cascade.
    async DELETE(_req, _res, s) {
      await sql`delete from users where id = ${s!.sub}`
    },
  },
  { auth: 'user' },
)
