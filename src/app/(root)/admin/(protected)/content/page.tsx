import { db } from '@/lib/db';
import { redirect } from 'next/navigation';
import { canEdit } from '@/lib/permissions';
import { isLegal } from '@/lib/legal';
import { requireUser } from '@/lib/admin';
import { fieldsSchema, safeImage, stockImages } from '@/lib/content';
import { restoreDraft, saveContent } from '@/lib/admin-actions';
import { isLocale, isSlug, localeNames, locales, publicPath } from '@/lib/locales';
import { Notice } from '@/components/notice';
import Image from 'next/image';

const labels: Record<string, string> = {
  logoAlt: 'Logo alternative text', imageAlt: 'Image alternative text', seoTitle: 'Search result title',
  seoDescription: 'Search result description', employerText: 'Employer supporting text', candidateText: 'Job seeker supporting text',
  socialUrl: 'Social media link (HTTPS)', socialLabel: 'Social media link label', cta: 'Button label', submit: 'Send button label',
};
function fieldLabel(key: string) {
  if (/^item\d+$/.test(key)) return 'Entry ' + key.slice(4) + ' title';
  if (/^detail\d+$/.test(key)) return 'Entry ' + key.slice(6) + ' text';
  return labels[key] ?? key[0].toUpperCase() + key.slice(1);
}
export default async function ContentEditor({ searchParams }: { searchParams: Promise<{ page?: string; section?: string; lang?: string; notice?: string }> }) {
  const actor = await requireUser();
  if (!canEdit(actor.roleName)) redirect('/admin?notice=forbidden');
  const query = await searchParams;
  const pages = await db.page.findMany({ include: { sections: { orderBy: { key: 'asc' } } }, orderBy: { slug: 'asc' } });
  const selected = pages.find(item => item.slug === query.page) ?? pages.find(item => item.slug === 'home') ?? pages[0];
  const lang = query.lang && isLocale(query.lang) ? query.lang : 'uk';
  const section = selected?.sections.find(item => item.key === query.section) ?? selected?.sections.find(item => item.key === 'hero') ?? selected?.sections[0];
  const translation = section && await db.contentTranslation.findUnique({
    where: { sectionId_locale: { sectionId: section.id, locale: lang } },
    include: { revisions: { orderBy: { createdAt: 'desc' }, take: 12, include: { author: { select: { email: true } } } } },
  });
  if (!selected || !section || !translation) return <><h1>Content</h1><p>Run the database seed to load the initial content.</p></>;
  const legal = isLegal(selected.slug);
  const languageDrafts = await db.contentTranslation.findMany({
    where: { sectionId: section.id }, select: { locale: true, draft: true },
  });
  const incomplete = new Set(locales.filter(locale => {
    const row = languageDrafts.find(item => item.locale === locale);
    if (!row) return true;
    const draft = fieldsSchema.parse(row.draft);
    return Object.entries(draft).some(([key, value]) => (['title', 'seoTitle', 'seoDescription'].includes(key)
      || (legal && (key === 'text' || /^detail\d+$/.test(key)))) && !value.trim());
  }));
  const canPublish = actor.roleName === 'ADMIN' || (!legal && section.key !== 'company');
  const fields = fieldsSchema.parse(translation.draft);
  const published = fieldsSchema.parse(translation.published);
  const hasDraft = Object.entries(fields).some(([key, value]) => published[key] !== value) || Object.keys(published).some(key => !(key in fields));
  const usesImages = 'image' in fields || 'logo' in fields;
  const assets = usesImages ? await db.mediaAsset.findMany({ select: { id: true, name: true }, orderBy: { createdAt: 'desc' } }) : [];
  const previewSlug = isSlug(selected.slug) ? selected.slug : 'home';
  const href = (key: string, locale: string) => '/admin/content?' + new URLSearchParams({ page: selected.slug, section: key, lang: locale });
  const assetUrl = safeImage(fields.image || fields.logo || '');
  const entryKeys = Object.keys(fields).filter(key => /^(item|detail)\d+$/.test(key));
  const extra = legal ? entryKeys.length / 2 : entryKeys.length ? Math.min(10, Math.max(...entryKeys.map(key => Number(key.match(/\d+$/)?.[0]))) + 1) : 0;
  const first = ['title', 'documentVersion', 'effectiveDate', 'text', 'cta', 'image', 'imageAlt', 'seoTitle', 'seoDescription'].filter(key => key in fields);
  const keys = [
    ...first, ...Object.keys(fields).filter(key => !first.includes(key) && !entryKeys.includes(key)),
    ...Array.from({ length: extra }, (_, i) => ['item' + (i + 1), 'detail' + (i + 1)]).flat(),
  ];
  return <><h1>Content editor</h1><Notice code={query.notice}/>
    <form className="selector" method="get">
      <input type="hidden" name="lang" value={lang}/>
      <label>Page<select name="page" defaultValue={selected.slug}>{pages.map(page => <option key={page.slug} value={page.slug}>{page.label}</option>)}</select></label>
      <button className="button secondary">Open page</button>
    </form>
    <nav className="admin-tabs" aria-label="Sections">{selected.sections.map(item =>
      <a key={item.id} href={href(item.key, lang)} aria-current={section.id === item.id ? 'page' : undefined}>{item.label}</a>)}</nav>
    <nav className="admin-tabs" aria-label="Translation language">{locales.map(locale =>
      <a key={locale} href={href(section.key, locale)} aria-current={locale === lang ? 'page' : undefined}>{localeNames[locale]}{incomplete.has(locale) && ' · Incomplete'}</a>)}</nav>
    <div className="editor-status"><strong>{legal && !translation.approvedAt ? 'Awaiting legal approval' : hasDraft ? 'Unpublished draft' : 'Published'}</strong>
      <span>Last modified {translation.updatedAt.toISOString().slice(0, 16).replace('T', ' ')} UTC</span>
      <a href={publicPath(lang, previewSlug) + '?preview=1'} target="_blank" rel="noopener">Preview saved draft ↗</a>
    </div>
    <form className="editor-form stack" action={saveContent.bind(null, translation.id)} key={translation.id + ':' + translation.version}>
      <input type="hidden" name="version" value={translation.version}/>
      {assetUrl && <Image src={assetUrl} width={280} height={180} alt={fields.imageAlt || fields.logoAlt || ''} className="editor-image" unoptimized/>}
      {keys.map(key => <label key={key}>{fieldLabel(key)}
        {key === 'image' || key === 'logo' ? <select name={key} defaultValue={fields[key] ?? ''}>
          <option value="">No image</option>
          {Object.entries(stockImages).map(([url, label]) => <option key={url} value={url}>{label}</option>)}
          {assets.map(asset => <option key={asset.id} value={'/api/media/' + asset.id}>{asset.name}</option>)}
        </select> : /text|description|footer|^detail/i.test(key) ?
          <textarea name={key} defaultValue={fields[key] ?? ''} maxLength={5000} rows={3}/> :
          <input name={key} defaultValue={fields[key] ?? ''} maxLength={5000}/>}
      </label>)}
      {legal && canPublish && <label className="check"><input type="checkbox" name="approved"/>The owner or legal reviewer approved this version for publication.</label>}
      <div className="actions"><button className="button secondary" name="mode" value="draft">Save draft</button>
        {canPublish && <button className="button" name="mode" value="publish">Publish</button>}</div>
    </form>
    <section className="admin-section"><h2>Revision history</h2>
      {!translation.revisions.length && <p>No changes recorded yet.</p>}
      {translation.revisions.map(revision => <form key={revision.id} className="revision" action={restoreDraft.bind(null, translation.id, revision.id)}>
        <input type="hidden" name="version" value={translation.version}/>
        <span>{revision.kind === 'DRAFT' ? 'Saved draft' : 'Published'} · {revision.createdAt.toISOString().slice(0, 16).replace('T', ' ')} UTC · {revision.author.email}</span>
        <button className="button secondary">Restore as draft</button>
      </form>)}
    </section>
  </>;
}
