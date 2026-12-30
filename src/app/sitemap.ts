import type { MetadataRoute } from 'next';
import { getContent, siteOrigin } from '@/lib/content';
import { isLegal } from '@/lib/legal';
import { listVacancies } from '@/lib/vacancies';
import { locales, slugs, publicPath } from '@/lib/locales';
export const dynamic = 'force-dynamic';
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries = await Promise.all(slugs.map(async slug => {
    const visible = isLegal(slug) ? (await Promise.all(locales.map(async locale =>
      (await getContent(slug, locale)).hero?.documentVersion ? locale : null))).filter(locale => locale !== null) : locales;
    const url = (locale: typeof locales[number]) => siteOrigin() + publicPath(locale, slug);
    const languages = Object.fromEntries(visible.map(locale => [locale, url(locale)]));
    return visible.map(locale => ({ url: url(locale), alternates: { languages } }));
  }));
  const listings = await Promise.all(locales.map(async locale => {
    if (!(await getContent('site', locale)).company?.kraz) return [];
    return (await listVacancies(locale)).map(job => ({ url: siteOrigin() + publicPath(locale, 'vacancies') + '/' + job.id }));
  }));
  return [...entries.flat(), ...listings.flat()];
}
