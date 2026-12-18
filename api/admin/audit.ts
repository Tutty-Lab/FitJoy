import { route, sql } from '../_lib.js'
export default route({
 async GET(req) {
  const limit=Math.min(100,Math.max(1,Number(req.query.limit??50)))
  return sql`select a.id,a.action,a.entity_type,a.entity_id,a.metadata,a.created_at,u.username,u.email,u.name as actor_name,u.role as actor_role,o.name as organization,
    t.name as target_name,coalesce(t.username,t.email) as target_login
    from audit_events a left join users u on u.id=a.actor_id left join organizations o on o.id=a.organization_id
    left join users t on a.entity_type='user' and t.id::text=a.entity_id::text
    order by a.created_at desc limit ${limit}`
 }
},{auth:'admin'})
