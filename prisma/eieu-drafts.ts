import { Prisma, PrismaClient } from '@prisma/client';
import { locales } from '../src/lib/locales.ts';
import { eieuRefresh } from './eieu-refresh.ts';
import { polishContent } from './polish-content.ts';

const apply = process.argv[2] === '--apply';
const authorId = process.argv[3];
if (process.argv.length > 2 && (!apply || !authorId || process.argv.length !== 4)) {
  throw new Error('Usage: db:content-refresh [--apply <admin-id>]');
}

const db = new PrismaClient();
try {
  const report = await db.$transaction(async tx => {
    if (apply && !await tx.user.findFirst({ where: { id: authorId, roleName: 'ADMIN', active: true } })) {
      throw new Error('An active administrator ID is required.');
    }
    const report = [];
    for (const [pageSlug, sections] of Object.entries(eieuRefresh)) {
      if (!await tx.page.findUnique({ where: { slug: pageSlug }, select: { slug: true } })) {
        throw new Error('Missing CMS page: ' + pageSlug);
      }
      for (const [key, fields] of Object.entries(sections)) {
        const section = await tx.contentSection.findUnique({
          where: { pageSlug_key: { pageSlug, key } }, include: { translations: true },
        });
        const sectionId = section?.id ?? (apply ? (await tx.contentSection.create({
          data: { pageSlug, key, label: key },
        })).id : null);

        for (const [index, locale] of locales.entries()) {
          const row = section?.translations.find(translation => translation.locale === locale);
          const polish = polishContent[pageSlug + '.' + key];
          const patch = Object.fromEntries(Object.entries(fields).map(([field, values]) => [
            field, locale === 'pl' ? polish?.[field] ?? (values.every(value => value === values[0]) ? values[0] : '') : values[index],
          ]));
          if (key === 'hero' && 'title' in patch) patch.seoTitle = patch.title;
          if (key === 'hero' && 'text' in patch) patch.seoDescription = patch.text;
          const published = row?.published as Record<string, string> | undefined ?? {};
          const draft = row?.draft as Record<string, string> | undefined ?? {};
          const changes = Object.entries(patch).filter(([field, value]) => draft[field] !== value);
          if (!changes.length) continue;
          const conflict = Object.keys({ ...draft, ...published }).some(field => draft[field] !== published[field]);
          report.push({
            pageSlug, key, locale, status: conflict ? 'skipped: existing draft' : apply ? 'draft created' : 'proposed',
            changes: Object.fromEntries(changes),
          });
          if (conflict || !sectionId || !apply) continue;
          const snapshot = { ...draft, ...patch };
          if (row) {
            const updated = await tx.contentTranslation.updateMany({
              where: { id: row.id, version: row.version },
              data: { draft: snapshot, version: { increment: 1 } },
            });
            if (!updated.count) throw new Error('A draft changed during import. All updates reverted.');
          }
          const translationId = row?.id ?? (await tx.contentTranslation.create({
            data: { sectionId, locale, draft: snapshot, published: {}, version: 1 },
          })).id;
          await tx.contentRevision.create({ data: { translationId, authorId, kind: 'DRAFT', snapshot } });
          await tx.auditEvent.create({ data: { actorId: authorId, action: 'CONTENT_DRAFT_SAVED', resourceId: translationId } });
        }
      }
    }
    return report;
  }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable, timeout: 30_000 });
  console.log(JSON.stringify(report, null, 2));
} finally {
  await db.$disconnect();
}
