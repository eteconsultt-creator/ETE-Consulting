import type { Vacancy } from '@prisma/client';
import { redirect } from 'next/navigation';
import { requireUser } from '@/lib/admin';
import { canReadInquiry } from '@/lib/permissions';
import { locales, localeNames } from '@/lib/locales';
import { saveVacancy } from '@/lib/vacancy-actions';
import { db } from '@/lib/db';
import { Notice } from '@/components/notice';

function Editor({ vacancy }: { vacancy?: Vacancy }) {
  return <form className="stack admin-section" action={saveVacancy.bind(null, vacancy?.id ?? null)}>
    <input type="hidden" name="updatedAt" value={vacancy?.updatedAt.toISOString() ?? ''}/>
    <label>Language<select name="locale" defaultValue={vacancy?.locale}>{locales.map(locale => <option value={locale} key={locale}>{localeNames[locale]}</option>)}</select></label>
    <label>Job title<input name="title" defaultValue={vacancy?.title} required maxLength={160}/></label>
    <label>Hiring organization<input name="employer" defaultValue={vacancy?.employer} required maxLength={160}/></label>
    <label>City in Poland<input name="city" defaultValue={vacancy?.city} required maxLength={120}/></label>
    <label>Description<textarea name="description" rows={6} defaultValue={vacancy?.description} required maxLength={5000}/></label>
    <label>Last application date<input type="date" name="expiry" defaultValue={vacancy?.expiresAt.toISOString().slice(0, 10)} required/></label>
    <label className="check"><input type="checkbox" name="temporary" defaultChecked={vacancy?.temporary}/>Temporary employment offer</label>
    <label className="check"><input type="checkbox" name="verified"/>The vacancy is genuine, its details are approved, and we are authorized to advertise it.</label>
    <div className="actions"><button className="button secondary" name="mode" value="draft">Save draft and hide listing</button>
    <button className="button" name="mode" value="publish">Publish</button>
    {vacancy?.publishedAt && <button className="button secondary" name="mode" value="close">Close listing</button>}</div>
  </form>;
}
export default async function VacanciesPage({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  if (!canReadInquiry((await requireUser()).roleName, 'job-seekers')) redirect('/admin?notice=forbidden');
  const vacancies = await db.vacancy.findMany({ take: 100, orderBy: { updatedAt: 'desc' } });
  return <><h1>Vacancies</h1><Notice code={(await searchParams).notice}/>
    <details className="record"><summary>Create a vacancy</summary><Editor/></details>
    {vacancies.map(vacancy => <details className="record" key={vacancy.id}>
      <summary>{vacancy.title} · {vacancy.locale.toUpperCase()} · {vacancy.publishedAt && vacancy.expiresAt > new Date() ? 'Published' : 'Hidden'}</summary>
      <Editor vacancy={vacancy}/>
    </details>)}
  </>;
}
