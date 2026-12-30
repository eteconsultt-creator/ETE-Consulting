'use server';
import { z } from 'zod';
import { redirect } from 'next/navigation';
import { db } from './db';
import { requireUser } from './admin';
import { canReadInquiry } from './permissions';
import { locales } from './locales';
import { getContent } from './content';
import { audit } from './audit';

export async function saveVacancy(id: string | null, form: FormData) {
  const actor = await requireUser();
  if (!canReadInquiry(actor.roleName, 'job-seekers')) redirect('/admin?notice=forbidden');
  const mode = z.enum(['draft','publish','close']).safeParse(form.get('mode'));
  if (!mode.success || (id && !z.uuid().safeParse(id).success)) redirect('/admin/vacancies?notice=invalid');
  const parsed = z.object({
    locale: z.enum(locales), title: z.string().trim().min(2).max(160), description: z.string().trim().min(20).max(5000),
    employer: z.string().trim().min(2).max(160), city: z.string().trim().min(2).max(120), expiry: z.iso.date(),
  }).safeParse(Object.fromEntries(form));
  if (!parsed.success) redirect('/admin/vacancies?notice=invalid');
  const { expiry, ...fields } = parsed.data;
  const expiresAt = new Date(expiry + 'T23:59:59Z');
  const publish = mode.data === 'publish';
  if (publish) {
    const { company } = await getContent('site', fields.locale);
    if (!company?.kraz || expiresAt <= new Date() || form.get('verified') !== 'on') redirect('/admin/vacancies?notice=vacancy');
  }
  await db.$transaction(async tx => {
    const previous = id ? await tx.vacancy.findUnique({ where: { id } }) : null;
    if (id && !previous) return;
    if (previous && form.get('updatedAt') !== previous.updatedAt.toISOString()) redirect('/admin/vacancies?notice=conflict');
    const data = { ...fields, expiresAt, temporary: form.get('temporary') === 'on', publishedAt: publish ? previous?.publishedAt ?? new Date() : null };
    if (previous) {
      const updated = await tx.vacancy.updateMany({ where: { id: previous.id, updatedAt: previous.updatedAt }, data });
      if (!updated.count) redirect('/admin/vacancies?notice=conflict');
      await audit('VACANCY_' + mode.data.toUpperCase(), actor.id, previous.id, tx);
    } else {
      const vacancy = await tx.vacancy.create({ data });
      await audit('VACANCY_' + mode.data.toUpperCase(), actor.id, vacancy.id, tx);
    }
  });
  redirect('/admin/vacancies?notice=saved');
}
