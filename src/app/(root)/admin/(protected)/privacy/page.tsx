import { PrivacyKind } from '@prisma/client';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/admin';
import { registerPrivacyRequest, processPrivacyRequest, saveRetention } from '@/lib/privacy-actions';
import { Notice } from '@/components/notice';

export default async function PrivacyPage({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  await requireUser(true);
  const requests = await db.privacyRequest.findMany({ orderBy: [{ resolvedAt: { sort: 'asc', nulls: 'first' } }, { createdAt: 'desc' }], take: 100 });
  const settings = await db.siteSetting.findMany({ where: { key: { in: ['CANDIDATE_RETENTION_DAYS', 'EMPLOYER_RETENTION_DAYS'] } } });
  const days = (key: string) => {
    const value = settings.find(item => item.key === key)?.value;
    return typeof value === 'string' ? value : '';
  };
  return <><h1>Data protection requests</h1><Notice code={(await searchParams).notice}/>
    <p>Verify identity through an approved channel before releasing or changing personal information. Do not copy identity documents here.</p>
    <form className="selector" action={registerPrivacyRequest}>
      <label>Inquiry reference<input name="inquiryId" required maxLength={36}/></label>
      <label>Inquiry type<select name="audience"><option value="job-seekers">Candidate</option><option value="employers">Employer</option></select></label>
      <label>Request type<select name="kind">{Object.values(PrivacyKind).map(kind => <option key={kind}>{kind}</option>)}</select></label>
      <button className="button">Record request</button>
    </form>
    <details className="record"><summary>Retention settings</summary>
      <p>Set approved days for archived inquiries. Leave a field blank to disable deletion of that category. A deployment environment override takes precedence.</p>
      <form className="selector" action={saveRetention}>
        <label>Candidate retention days<input name="candidate" type="number" min={1} max={9999} defaultValue={days('CANDIDATE_RETENTION_DAYS')}/></label>
        <label>Employer retention days<input name="employer" type="number" min={1} max={9999} defaultValue={days('EMPLOYER_RETENTION_DAYS')}/></label>
        <label className="check"><input type="checkbox" name="approved" required/>The company approved these retention settings.</label>
        <button className="button">Save retention settings</button>
      </form>
    </details>
    {requests.map(request => <article className="record" key={request.id}>
      <h2>{request.kind}</h2><p>{request.audience} · {request.inquiryId}</p>
      <p>{request.createdAt.toISOString()} · {request.resolvedAt ? 'Resolved' : request.verifiedAt ? 'Identity verified' : 'Awaiting identity check'}</p>
      {!request.resolvedAt && (request.verifiedAt ? <div className="stack admin-section">
        {['ACCESS', 'EXPORT'].includes(request.kind) && <a className="button secondary" href={'/admin/privacy/export/' + request.id}>Download verified request data</a>}
        <form className="stack" action={processPrivacyRequest.bind(null, request.id, 'resolve')}>
        {request.kind === 'WITHDRAW' && <label>Consent to withdraw<select name="consentKind"><option value="FUTURE_RECRUITMENT">Future recruitment</option><option value="MARKETING">Marketing</option></select></label>}
        {request.kind === 'CORRECTION' && <><label>Correct name<input name="name" maxLength={120}/></label><label>Correct email<input name="email" type="email" maxLength={254}/></label></>}
        <label className="check"><input type="checkbox" name="confirmed" required/>I verified the request, reviewed its legal basis and approve this action.</label>
        <button className="button">{request.kind === 'DELETE' ? 'Delete inquiry and resolve' : 'Resolve request'}</button>
        </form>
        <div className="actions">
          {([['hold', 'Apply legal hold'], ['release-hold', 'Release legal hold'], ['release-restriction', 'Release restriction']] as const).map(([operation, label]) =>
            <form key={operation} className="stack" action={processPrivacyRequest.bind(null, request.id, operation)}>
              <label className="check"><input type="checkbox" name="confirmed" required/>Confirm {label.toLowerCase()}</label>
              <button className="button secondary">{label}</button>
            </form>)}
        </div>
      </div> : <form className="selector" action={processPrivacyRequest.bind(null, request.id, 'verify')}>
        <label className="check"><input type="checkbox" name="verified" required/>I checked identity using the approved verification procedure.</label>
        <button className="button">Record identity verification</button>
      </form>)}
    </article>)}
  </>;
}
