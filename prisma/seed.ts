import 'dotenv/config';
import { PrismaClient, type Prisma } from '@prisma/client';
import { content } from './content.ts';
import { legalDocuments } from './legal-content.ts';
import { legalDraft } from '../src/lib/legal-drafts.ts';
import { locales } from '../src/lib/locales.ts';
import { eteContent } from './ete-content.ts';
import { eieuRefresh } from './eieu-refresh.ts';
import { polishContent } from './polish-content.ts';
import { aboutSections } from './about-content.ts';

const client = new PrismaClient();
async function seed(db: Prisma.TransactionClient) {
  for (const [slug, sections] of [...Object.entries(eteContent), ...Object.entries(eieuRefresh)]) {
    content[slug] ??= {};
    for (const [key, fields] of Object.entries(sections)) {
      content[slug][key] = { ...content[slug][key], ...fields };
    }
  }
  await db.role.createMany({ data: [{ name: 'ADMIN' }, { name: 'EDITOR' }, { name: 'RECRUITER' }, { name: 'B2B_MANAGER' }], skipDuplicates: true });
  for (const [slug, document] of Object.entries(legalDocuments)) {
    const sections = Object.fromEntries(document.sections.flatMap((title, i) => [
      ['item' + (i + 1), [title, title, title]], ['detail' + (i + 1), ['', '', '']],
    ]));
    content[slug] = { hero: { title: document.title, text: ['', '', ''], documentVersion: ['', '', ''], effectiveDate: ['', '', ''], ...sections } };
  }
  content.vacancies ??= {};
  content.vacancies.hero = {
    title: ['Вакансії','Вакансии','Vacancies'],
    text: ['Актуальні пропозиції роботи.','Актуальные предложения работы.','Current job opportunities.'],
  };
  content.services.prices = { title: ['Вартість для роботодавців','Стоимость для работодателей','Pricing for employers'], text: ['', '', ''] };
  content.site.company = {
    title: ['Реквізити агенції','Реквизиты агентства','Agency details'],
    legalName: ['', '', ''], tradingName: ['', '', ''], address: ['', '', ''], nip: ['', '', ''],
    regon: ['', '', ''], krs: ['', '', ''], kraz: ['', '', ''], email: ['', '', ''], phone: ['', '', ''],
    hours: ['', '', ''], registryUrl: ['', '', ''],
  };
  for (const [key, fields] of Object.entries(aboutSections.en)) {
    content.about[key] = Object.fromEntries(Object.keys(fields).map(field => [
      field, [aboutSections.uk[key][field], aboutSections.ru[key][field], fields[field]] as const,
    ]));
    polishContent['about.' + key] = aboutSections.pl[key];
  }
  for (const [slug, sections] of Object.entries(content)) {
    await db.page.upsert({ where: { slug }, update: {}, create: { slug, label: slug === 'site' ? 'Site-wide content' : slug.replaceAll('-', ' ') } });
    for (const [key, fields] of Object.entries(sections)) {
      const section = await db.contentSection.upsert({
        where: { pageSlug_key: { pageSlug: slug, key } }, update: {},
        create: { pageSlug: slug, key, label: key === 'candidateServices' ? 'Job seeker services' : key },
      });
      for (const [i, locale] of locales.entries()) {
        const polish = polishContent[slug + '.' + key];
        const data = Object.fromEntries(Object.entries(fields).map(([field, values]) => [
          field, locale === 'pl' ? polish?.[field] ?? (values.every(value => value === values[0]) ? values[0] : '') : values[i],
        ]));
        if (key === 'hero') {
          data.seoTitle = data.title;
          data.seoDescription = data.text;
        }
        const translation = await db.contentTranslation.upsert({
          where: { sectionId_locale: { sectionId: section.id, locale } }, update: {},
          create: { sectionId: section.id, locale, draft: data, published: data, publishedAt: new Date() },
          select: { id: true },
        });
        if (slug in legalDocuments) {
          const draft = legalDraft(slug, locale);
          if (draft) {
            await db.$executeRaw`
              UPDATE "ContentTranslation"
              SET "draft" = "draft" || ${JSON.stringify(draft)}::jsonb,
                  "version" = "version" + 1, "updatedAt" = CURRENT_TIMESTAMP
              WHERE "id" = ${translation.id} AND "approvedAt" IS NULL
                AND "draft" = "published" AND "draft"->>'documentVersion' = ''
                AND "draft"->>'effectiveDate' = ''
                AND NOT EXISTS (SELECT 1 FROM jsonb_each_text("draft")
                                WHERE key ~ '^detail[0-9]+$' AND value <> '')
            `;
          }
          const additions = JSON.stringify(data);
          await db.$executeRaw`
            UPDATE "ContentTranslation"
            SET "draft" = ${additions}::jsonb || "draft", "version" = "version" + 1, "updatedAt" = CURRENT_TIMESTAMP
            WHERE "id" = ${translation.id} AND NOT ("draft" ? 'documentVersion')
          `;
        }
        if (slug === 'site' && key === 'navigation') {
          const additions = JSON.stringify({ about: data.about, services: data.services });
          await db.$executeRaw`
            UPDATE "ContentTranslation"
            SET "draft" = ${additions}::jsonb || "draft",
                "published" = ${additions}::jsonb || "published",
                "version" = "version" + 1,
                "updatedAt" = CURRENT_TIMESTAMP
            WHERE "id" = ${translation.id}
              AND (NOT ("draft" ?& ARRAY['about', 'services'])
                OR NOT ("published" ?& ARRAY['about', 'services']))
          `;
        }
      }
    }
  }
  await db.siteSetting.upsert({ where: { key: 'defaultLocale' }, update: {}, create: { key: 'defaultLocale', value: 'uk' } });
}
client.$transaction(seed, { timeout: 30_000 }).catch(error => { console.error(error); process.exitCode = 1; }).finally(() => client.$disconnect());
