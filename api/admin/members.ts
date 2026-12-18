import { body, hashPassword, route, sql } from '../_lib.js'

// Every member with progress counts, for the admin console.
export default route(
  {
    async PATCH(req, res, session) {
      const input = body<{ id: string; name: string; username: string; password?: string }>(req)
      if (!/^[0-9a-f-]{36}$/i.test(input.id ?? '') || typeof input.name !== 'string' || !input.name.trim() || input.name.length > 120 || typeof input.username !== 'string' || !input.username.trim() || input.username.length > 64 || (input.password !== undefined && (typeof input.password !== 'string' || input.password.length < 8 || input.password.length > 128))) return res.status(400).json({ error: 'Enter a name, username and a password of 8–128 characters when resetting.' })
      const username = input.username.trim().toLowerCase()
      const [existing] = await sql`select id from users where lower(username)=${username} and id<>${input.id}::uuid`
      if (existing) return res.status(409).json({ error: 'Username already exists' })
      const [user] = input.password
        ? await sql`update users set name=${input.name.trim()},username=${username},password_hash=${hashPassword(input.password)} where id=${input.id}::uuid returning id`
        : await sql`update users set name=${input.name.trim()},username=${username} where id=${input.id}::uuid returning id`
      if (!user) return res.status(404).json({ error: 'User not found' })
      await sql`insert into audit_events(actor_id,action,entity_type,entity_id) values(${session?.sub},${input.password ? 'user.password_reset' : 'user.updated'},'user',${input.id})`
      return { ok: true }
    },
    async GET(req, res) {
      // One member in full: what they did each day, how it felt, and their self-test results.
      const id = String(req.query.id ?? '')
      if (id) {
        if (!/^[0-9a-f-]{36}$/i.test(id)) return res.status(400).json({ error: 'Invalid id' })
        const [user] = await sql`select u.id, coalesce(u.username, u.email) as login, u.name, u.role, to_char(u.created_at, 'YYYY-MM-DD') as joined, u.data,
          o.name as organization, to_char(e.valid_until, 'YYYY-MM-DD') as valid_until
          from users u left join entitlements e on e.user_id = u.id left join organizations o on o.id = e.organization_id where u.id = ${id}::uuid`
        if (!user) return res.status(404).json({ error: 'User not found' })
        const days = await sql`select day, to_char(completed_at, 'YYYY-MM-DD') as date from completions where user_id = ${id}::uuid order by day`
        const active = await sql`select to_char(date, 'YYYY-MM-DD') as date from activity_days where user_id = ${id}::uuid order by date`
        const d = (user.data ?? {}) as Record<string, unknown>
        return { id: user.id, login: user.login, name: user.name, role: user.role, joined: user.joined, organization: user.organization, validUntil: user.valid_until,
          days, activeDates: active.map(r => r.date), reflections: d.reflections ?? {}, checks: d.checks ?? {},
          reminders: { times: d.reminderTimes ?? [], on: d.reminders ?? [] }, sessions: Array.isArray(d.lessonCompletions) ? d.lessonCompletions.length : 0 }
      }
      return sql`
        select u.id, coalesce(u.username, u.email) as email, u.name, u.data->>'goal' as goal, to_char(u.created_at, 'YYYY-MM-DD') as joined,
          (select count(*)::int from completions c where c.user_id = u.id) as completed,
          coalesce(jsonb_array_length(case when jsonb_typeof(u.data->'lessonCompletions') = 'array' then u.data->'lessonCompletions' end), 0) as sessions,
          coalesce((select array_agg(to_char(a.date, 'YYYY-MM-DD') order by a.date) from activity_days a where a.user_id = u.id), '{}') as dates
        from users u order by u.created_at desc`
    },
  },
  { auth: 'admin' },
)
