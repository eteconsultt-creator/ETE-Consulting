import { db } from '@/lib/db';
import { requireUser } from '@/lib/admin';
export default async function AuditPage() {
  await requireUser(true);
  const events = await db.auditEvent.findMany({ take: 100, orderBy: [{ createdAt: 'desc' }, { id: 'asc' }] });
  return <><h1>Audit log</h1>{events.map(event => <article key={event.id} className="record">
    <strong>{event.action}</strong>
    <p>{event.createdAt.toISOString()} · {event.actorId ?? 'Unidentified or operator'}{event.resourceId && ' · ' + event.resourceId}</p>
  </article>)}</>;
}
