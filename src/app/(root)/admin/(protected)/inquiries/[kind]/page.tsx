import { Status } from '@prisma/client';
import { notFound, redirect } from 'next/navigation';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/admin';
import { updateInquiry } from '@/lib/admin-actions';
import { canReadInquiry } from '@/lib/permissions';
import { audit } from '@/lib/audit';
import { Notice } from '@/components/notice';

const states = { NEW: 'New', IN_PROGRESS: 'In progress', COMPLETED: 'Completed', ARCHIVED: 'Archived' };
export default async function Inquiries({ params, searchParams }: {
  params: Promise<{ kind: string }>; searchParams: Promise<{ notice?: string; p?: string }>;
}) {
  const actor = await requireUser();
  const { kind } = await params;
  if (kind !== 'employers' && kind !== 'job-seekers') notFound();
  if (!canReadInquiry(actor.roleName, kind)) redirect('/admin?notice=forbidden');
  const { notice, p } = await searchParams;
  const number = p && /^\d{1,5}$/.test(p) ? Math.max(1, Number(p)) : 1;
  const employer = kind === 'employers';
  const options = { where: { restricted: false }, orderBy: [{ createdAt: 'desc' as const }, { id: 'asc' as const }], take: 26, skip: (number - 1) * 25 };
  const inquiries = employer ? await db.employerInquiry.findMany(options) : await db.candidateInquiry.findMany({
    ...options, include: { cv: { select: { inquiryId: true } } },
  });
  if (inquiries.length) await db.$transaction(inquiries.slice(0, 25).map(item =>
    audit(employer ? 'EMPLOYER_INQUIRY_VIEWED' : 'CANDIDATE_INQUIRY_VIEWED', actor.id, item.id)));
  const href = '/admin/inquiries/' + kind + '?p=';
  return <><h1>{employer ? 'Employer inquiries' : 'Job seeker inquiries'}</h1>
    <Notice code={notice}/>
    {!inquiries.length && <p>No inquiries on this page.</p>}
    <div className="stack admin-section">
      {inquiries.slice(0, 25).map(item => <article className="record" key={item.id}>
        <h2>{'company' in item ? item.company : item.name}</h2>
        <dl>
          {'company' in item && <><dt>Contact person</dt><dd>{item.name}</dd><dt>Employees needed</dt><dd>{item.employees}</dd></>}
          {'employment' in item && <><dt>Employment</dt><dd>{item.employment}</dd>{item.vacancyId && <><dt>Vacancy reference</dt><dd>{item.vacancyId}</dd></>}</>}
          <dt>Email</dt><dd>{item.email}</dd><dt>Phone</dt><dd>{item.phone}</dd>
          <dt>Language</dt><dd>{item.locale.toUpperCase()}</dd>
          {'cv' in item && item.cv && <><dt>CV</dt><dd><a className="button secondary" download
            href={'/admin/inquiries/job-seekers/cv/' + item.id}>Download CV (PDF)</a></dd></>}
          <dt>Inquiry reference</dt><dd>{item.id}</dd>
          <dt>Received</dt><dd>{item.createdAt.toISOString()}</dd>
          {item.consentAt && <><dt>Previous consent record</dt><dd>{item.consentAt.toISOString()}</dd></>}
          {item.noticeVersion && <><dt>Privacy notice version</dt><dd>{item.noticeVersion}</dd></>}
          <dt>Additional information</dt><dd className="prewrap">{item.details || '—'}</dd>
        </dl>
        <form action={updateInquiry.bind(null, kind, item.id)} className="selector">
          <label>Status<select name="status" defaultValue={item.status}>
            {Object.values(Status).map(value => <option key={value} value={value}>{states[value]}</option>)}
          </select></label><button className="button secondary">Save status</button>
        </form>
      </article>)}
    </div>
    <nav className="actions" aria-label="Pagination">
      {number > 1 && <a className="button secondary" href={href + (number - 1)}>Previous</a>}
      {inquiries.length > 25 && <a className="button secondary" href={href + (number + 1)}>Next</a>}
    </nav>
  </>;
}
