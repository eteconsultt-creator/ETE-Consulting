'use server';

import { headers } from 'next/headers';
import { db } from './db';
import { allow, clientIdentity } from './limits';
import { candidateInput, employerInput } from './input';
import { isLocale, type Locale } from './locales';
import { visibleVacancies } from './vacancies';
import { getContent } from './content';
import { approvedConsents, noticeVersion } from './privacy-state';
import { validCvFile, validPdf } from './cv';
import { scanCv } from './scan-cv';

export type InquiryState = {
  status?: 'invalid' | 'success' | 'limited' | 'failed' | 'unavailable';
  fields?: string[];
  revision?: string;
  values?: Record<string, string>;
};

export async function sendInquiry(kind: 'employers' | 'job-seekers', locale: Locale, expectedNotice: string | null, expectedConsents: Record<string, string>, vacancyId: string | null, _state: InquiryState, form: FormData): Promise<InquiryState> {
  if (!isLocale(locale) || !['employers', 'job-seekers'].includes(kind)) return { status: 'invalid' };
  const employer = kind === 'employers';
  const schema = employer ? employerInput : candidateInput;
  const values: Record<string, string> = {};
  for (const key of Object.keys(schema.shape)) {
    const value = form.get(key);
    if (typeof value === 'string') values[key] = value.slice(0, 4100);
  }
  const retry = (status: 'unavailable' | 'limited' | 'failed'): InquiryState =>
    ({ status, values, revision: crypto.randomUUID() });
  try {
    const approvedNotice = await noticeVersion(kind, locale);
    if (expectedNotice !== approvedNotice || (process.env.COMMERCIAL_MODE === '1' && !approvedNotice)) return retry('unavailable');
    if (!await allow('inquiry-address', clientIdentity(await headers()), 30, 30)) return retry('limited');
    const result = schema.safeParse(values);
    if (!result.success) return { status: 'invalid', fields: result.error.issues.map(issue => String(issue.path[0])), values, revision: crypto.randomUUID() };
    const { email, name, phone, details } = result.data;
    if (!await allow('inquiry-email', email, 5, 60)) return retry('limited');
    const files = form.getAll('cv');
    const file = files[0];
    const invalidCv = (): InquiryState => ({ status: 'invalid', fields: ['cv'], values, revision: crypto.randomUUID() });
    if (files.length > 1 || typeof file === 'string' || (employer && files.length)) return invalidCv();
    let cv: { create: { data: Uint8Array<ArrayBuffer> } } | undefined;
    if (file && (file.name || file.size)) {
      if (!validCvFile(file)) return invalidCv();
      const bytes = Buffer.from(await file.arrayBuffer());
      if (!validPdf(bytes)) return invalidCv();
      const result = await scanCv(bytes);
      if (result === 'unavailable') return retry('failed');
      if (result !== 'clean') return invalidCv();
      cv = { create: { data: bytes } };
    }
    const common = { email, name, phone, details, locale, noticeVersion: approvedNotice };
    const chosen = ['FUTURE_RECRUITMENT', 'MARKETING'].filter(option => form.get(option) === 'on');
    const consents = chosen.length ? await approvedConsents(kind, locale) : [];
    if (chosen.some(option => !consents.some(item => item.kind === option && item.version === expectedConsents[option]))) return retry('unavailable');
    if (vacancyId && (employer || !/^[a-f0-9-]{36}$/.test(vacancyId) || !(await getContent('site', locale)).company?.kraz)) return retry('unavailable');
    const intake = result.data;
    const saved = await db.$transaction(async tx => {
      if (vacancyId && !await tx.vacancy.findFirst({ where: { id: vacancyId, ...visibleVacancies(locale) }, select: { id: true } })) return false;
      const row = 'company' in intake
        ? await tx.employerInquiry.create({ data: { ...common, company: intake.company, employees: intake.employees } })
        : await tx.candidateInquiry.create({ data: { ...common, employment: intake.employment, vacancyId, cv } });
      for (const option of consents) if (option.version && chosen.includes(option.kind)) {
        await tx.consentRecord.create({ data: { audience: kind, inquiryId: row.id, kind: option.kind, statementVersion: option.version } });
      }
      return true;
    });
    return saved ? { status: 'success', revision: crypto.randomUUID() } : retry('unavailable');
  } catch {
    return retry('failed');
  }
}
