import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getContent, siteOrigin } from '@/lib/content';
import { isLocale, isSlug, locales, publicPath } from '@/lib/locales';
import { isLegal } from '@/lib/legal';
import { canEdit } from '@/lib/permissions';
import { requireUser } from '@/lib/admin';
import { db } from '@/lib/db';
import { visibleVacancies } from '@/lib/vacancies';
import { PublicPage } from '@/components/public-page';

export const dynamic = 'force-dynamic';
type Props = { params: Promise<{ locale: string; segments?: string[] }>; searchParams: Promise<{ preview?: string; vacancy?: string }> };
async function route(params: Props['params']) {
  const { locale, segments = [] } = await params;
  const slug = segments[0] ?? 'home';
  if (!isLocale(locale) || !isSlug(slug) || segments.length > (slug === 'vacancies' ? 2 : 1) || (slug === 'home' && segments.length)) notFound();
  const id = segments[1];
  if (id && !/^[a-f0-9-]{36}$/.test(id)) notFound();
  return { locale, slug, id };
}
export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { locale, slug, id } = await route(params);
  if (id) {
    const row = await db.vacancy.findFirst({ where: { id, ...visibleVacancies(locale) } });
    if (!row || !(await getContent('site', locale)).company?.kraz) notFound();
    const canonical = siteOrigin() + publicPath(locale, 'vacancies') + '/' + id;
    const description = row.description.slice(0, 155);
    return {
      title: row.title, description, alternates: { canonical, languages: { [locale]: canonical } },
      openGraph: { title: row.title, description, url: canonical, type: 'website', locale },
      robots: (await searchParams).preview === '1' ? { index: false, follow: false } : undefined,
    };
  }
  const { hero } = await getContent(slug, locale);
  const url = (language: typeof locale) => siteOrigin() + publicPath(language, slug);
  return {
    title: hero?.seoTitle,
    description: hero?.seoDescription,
    alternates: { canonical: url(locale), languages: { ...Object.fromEntries(locales.map(language => [language, url(language)])), 'x-default': url('uk') } },
    robots: (await searchParams).preview === '1' || (isLegal(slug) && !hero?.documentVersion) ? { index: false, follow: false } : undefined,
    openGraph: { title: hero?.seoTitle, description: hero?.seoDescription, url: url(locale), type: 'website', locale },
  };
}
export default async function Page({ params, searchParams }: Props) {
  const { locale, slug, id } = await route(params);
  const query = await searchParams;
  const preview = query.preview === '1';
  if (preview && !canEdit((await requireUser()).roleName)) notFound();
  const vacancy = id ? await db.vacancy.findFirst({ where: { id, ...visibleVacancies(locale) } }) : null;
  if (id && (!vacancy || !(await getContent('site', locale)).company?.kraz)) notFound();
  const vacancyId = typeof query.vacancy === 'string' && /^[a-f0-9-]{36}$/.test(query.vacancy) ? query.vacancy : null;
  const application = slug === 'job-seekers' && vacancyId && (await getContent('site', locale)).company?.kraz
    ? await db.vacancy.findFirst({ where: { id: vacancyId, ...visibleVacancies(locale) }, select: { id: true, title: true } }) : null;
  return <PublicPage locale={locale} slug={slug} preview={preview} vacancy={vacancy} application={application}
    unavailableVacancy={slug === 'job-seekers' && query.vacancy !== undefined && !application} />;
}
