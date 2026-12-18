import { body, hashPassword, route, sql } from '../_lib.js'

// Every member with progress counts, for the admin console.
export default route(
  {
    // Partial update: only the fields sent change. validUntil = 'YYYY-MM-DD' sets the access end, null = no end,
    // 'now' locks the account at once. Each kind of change gets its own log line.
    async PATCH(req, res, session) {
      const input = body<{ id?: string; name?: string; username?: string; password?: string; validUntil?: string | null }>(req)
      if (!/^[0-9a-f-]{36}$/i.test(input.id ?? '')) return res.status(400).json({ error: 'Invalid member' })
      const id = input.id!
      const [current] = await sql`select id, name, username from users where id=${id}::uuid`
      if (!current) return res.status(404).json({ error: 'User not found' })
      const name = input.name === undefined ? current.name : String(input.name).trim()
      const username = input.username === undefined ? current.username : String(input.username).trim().toLowerCase()
      if (!name || name.length > 120) return res.status(400).json({ error: 'Name: 1–120 characters' })
      if (!username || username.length > 64) return res.status(400).json({ error: 'Username: 1–64 characters' })
      if (input.password !== undefined && (typeof input.password !== 'string' || input.password.length < 6 || input.password.length > 128)) return res.status(400).json({ error: 'Password: 6–128 characters' })
      if (username !== current.username) {
        const [taken] = await sql`select id from users where lower(username)=${username} and id<>${id}::uuid`
        if (taken) return res.status(409).json({ error: 'Username already exists' })
      }
      if (name !== current.name || username !== current.username) {
        await sql`update users set name=${name}, username=${username} where id=${id}::uuid`
        await sql`insert into audit_events(actor_id,action,entity_type,entity_id) values(${session?.sub},'user.updated','user',${id})`
      }
      if (input.password) {
        await sql`update users set password_hash=${hashPassword(input.password)} where id=${id}::uuid`
        await sql`insert into audit_events(actor_id,action,entity_type,entity_id) values(${session?.sub},'user.password_reset','user',${id})`
      }
      if (input.validUntil !== undefined) {
        const v = input.validUntil
        if (v !== null && v !== 'now' && !/^\d{4}-\d{2}-\d{2}$/.test(v)) return res.status(400).json({ error: 'Invalid date' })
        const [ent] = v === 'now'
          ? await sql`update entitlements set valid_until=now() where user_id=${id}::uuid returning organization_id`
          : v === null
            ? await sql`update entitlements set valid_until=null where user_id=${id}::uuid returning organization_id`
            : await sql`update entitlements set valid_until=${v + 'T23:59:59Z'}::timestamptz where user_id=${id}::uuid returning organization_id`
        if (!ent) return res.status(400).json({ error: 'This member has no access to change' })
        await sql`insert into audit_events(actor_id,organization_id,action,entity_type,entity_id,metadata) values(${session?.sub},${ent.organization_id},${v === 'now' ? 'user.locked' : 'user.access'},'user',${id},${JSON.stringify({ validUntil: v })}::jsonb)`
      }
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
        select u.id, coalesce(u.username, u.email) as email, u.username, u.name, u.data->>'goal' as goal,
          (select o.name from entitlements e join organizations o on o.id = e.organization_id where e.user_id = u.id limit 1) as organization,
          (select to_char(e.valid_until, 'YYYY-MM-DD') from entitlements e where e.user_id = u.id limit 1) as valid_until,
          (select count(*)::int from entitlements e where e.user_id = u.id) > 0 as has_access, to_char(u.created_at, 'YYYY-MM-DD') as joined,
          (select count(*)::int from completions c where c.user_id = u.id) as completed,
          coalesce(jsonb_array_length(case when jsonb_typeof(u.data->'lessonCompletions') = 'array' then u.data->'lessonCompletions' end), 0) as sessions,
          coalesce((select array_agg(to_char(a.date, 'YYYY-MM-DD') order by a.date) from activity_days a where a.user_id = u.id), '{}') as dates
        from users u order by u.created_at desc`
    },
  },
  { auth: 'admin' },
)
