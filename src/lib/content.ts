import 'server-only';
import { cache } from 'react';
import { z } from 'zod';
import { db } from './db';
import type { Locale } from './locales';
import { isLegal } from './legal';

export const fieldsSchema = z.record(z.string(), z.string());
export type Fields = z.infer<typeof fieldsSchema>;
export const getContent = cache(async function (slug: string, locale: Locale, preview = false) {
  const rows = await db.contentTranslation.findMany({
    where: { locale, section: { pageSlug: slug } },
    include: { section: { select: { key: true } } },
  });
  return Object.fromEntries(rows.map(row => {
    const fields = fieldsSchema.parse(preview ? row.draft : row.published);
    if (!preview && isLegal(slug) && (!row.approvedAt || !fields.effectiveDate || fields.effectiveDate > new Date().toISOString().slice(0, 10))) {
      return [row.section.key, { title: fields.title, seoTitle: fields.title }];
    }
    return [row.section.key, fields];
  }));
});
export const stockImages = {
  '/images/consultation-warsaw.webp': 'Warsaw consultation illustration',
  '/images/recruitment.webp': 'Recruitment photograph',
  '/images/job-seeker.webp': 'Job seeker portrait',
} as const;
export function safeImage(value: string) {
  return /^\/api\/media\/[a-f0-9-]{36}$/.test(value) || Object.hasOwn(stockImages, value) ? value : null;
}
export function secureLink(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}
export function siteOrigin() {
  return new URL(process.env.SITE_URL || 'http://localhost:3000').origin;
}
