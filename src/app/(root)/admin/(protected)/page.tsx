import Link from 'next/link';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/admin';
import { canEdit, canReadInquiry } from '@/lib/permissions';
import { Notice } from '@/components/notice';
export default async function Dashboard({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const { roleName } = await requireUser();
  const { notice } = await searchParams;
  const [employers, candidates, vacancies, requests, events] = await Promise.all([
    canReadInquiry(roleName, 'employers') ? db.employerInquiry.count({ where: { status: 'NEW', restricted: false } }) : null,
    canReadInquiry(roleName, 'job-seekers') ? db.candidateInquiry.count({ where: { status: 'NEW', restricted: false } }) : null,
    canReadInquiry(roleName, 'job-seekers') ? db.vacancy.count({ where: { publishedAt: { not: null }, expiresAt: { gt: new Date() } } }) : null,
    roleName === 'ADMIN' ? db.privacyRequest.count({ where: { resolvedAt: null } }) : null,
    roleName === 'ADMIN' ? db.auditEvent.findMany({ take: 5, orderBy: { createdAt: 'desc' } }) : [],
  ]);
  return <><h1>Dashboard</h1><Notice code={notice}/>
    <div className="dashboard-grid">
      {canEdit(roleName) && <><Link prefetch={false} href="/admin/content"><h2>Website content</h2></Link><Link prefetch={false} href="/admin/media"><h2>Images</h2></Link></>}
      {employers !== null && <Link prefetch={false} href="/admin/inquiries/employers"><h2>Employer inquiries</h2><p>{employers} new</p></Link>}
      {candidates !== null && <Link prefetch={false} href="/admin/inquiries/job-seekers"><h2>Job seeker inquiries</h2><p>{candidates} new</p></Link>}
      {vacancies !== null && <Link prefetch={false} href="/admin/vacancies"><h2>Vacancies</h2><p>{vacancies} active</p></Link>}
      {requests !== null && <Link prefetch={false} href="/admin/privacy"><h2>Data protection</h2><p>{requests} pending</p></Link>}
    </div>
    {events.length > 0 && <section className="admin-section"><h2>Recent administrative activity</h2>
      <ul>{events.map(event => <li key={event.id}>{event.action} · {event.createdAt.toISOString()}</li>)}</ul>
    </section>}
  </>;
}
