import 'server-only';
import { getContent } from './content';
import { db } from './db';
import type { Locale } from './locales';
import type { InquiryKind } from './permissions';

export const consentOptions = [
  { kind: 'FUTURE_RECRUITMENT', slug: 'future-consent' },
  { kind: 'MARKETING', slug: 'marketing-consent' },
] as const;
export async function approvedConsents(kind: InquiryKind, locale: Locale) {
  return (await Promise.all(consentOptions.filter(option => kind === 'job-seekers' || option.kind !== 'FUTURE_RECRUITMENT')
    .map(async option => ({ ...option, version: await approvedVersion(option.slug, locale) })))).filter(option => option.version !== null);
}
export const noticeSlug = (kind: InquiryKind) => kind === 'employers' ? 'employer-privacy' : 'candidate-privacy';
export async function noticeVersion(kind: InquiryKind, locale: Locale) {
  const version = await approvedVersion(noticeSlug(kind), locale);
  if (!version || process.env.COMMERCIAL_MODE !== '1') return version;
  const [policy, site] = await Promise.all([approvedVersion('privacy', locale), getContent('site', locale)]);
  return policy && site.company?.legalName && site.company.email ? version : null;
}
export async function approvedVersion(slug: string, locale: Locale) {
  const row = await db.contentTranslation.findFirst({
    where: { locale, approvedAt: { not: null }, section: { pageSlug: slug, key: 'hero' } },
    select: { published: true },
  });
  const doc = row?.published;
  if (!doc || typeof doc !== 'object' || Array.isArray(doc)) return null;
  const effective = doc.effectiveDate;
  return typeof doc.documentVersion === 'string' && typeof effective === 'string' && effective <= new Date().toISOString().slice(0, 10)
    ? doc.documentVersion : null;
}
