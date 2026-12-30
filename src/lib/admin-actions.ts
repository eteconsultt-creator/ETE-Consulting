'use server';
import { AuthError } from 'next-auth';
import { redirect } from 'next/navigation';
import { Prisma, Status } from '@prisma/client';
import sharp from 'sharp';
import { z } from 'zod';
import { signIn, signOut } from '@/auth';
import { requireUser } from './admin';
import { fieldsSchema, safeImage, secureLink } from './content';
import { db } from './db';
import { emailInput, passwordInput } from './input';
import { hashPassword } from './password';
import { roles, canEdit, canReadInquiry, isInquiryKind } from './permissions';
import { isLegal, validLegalFields } from './legal';
import { audit } from './audit';

export async function login(form: FormData) {
  try {
    await signIn('credentials', { email: form.get('email'), password: form.get('password'), code: form.get('code'), redirectTo: '/admin' });
  } catch (error) {
    if (error instanceof AuthError) redirect('/admin/login?notice=invalid');
    throw error;
  }
}
export async function logout() { await signOut({ redirectTo: '/admin/login' }); }

const contentHref = (page: string, section: string, lang: string) => '/admin/content?' + new URLSearchParams({ page, section, lang });
export async function saveContent(id: string, form: FormData) {
  const author = await requireUser();
  if (!canEdit(author.roleName)) redirect('/admin?notice=forbidden');
  if (!z.uuid().safeParse(id).success) redirect('/admin/content?notice=invalid');
  const row = await db.contentTranslation.findUnique({ where: { id }, include: { section: true } });
  if (!row) redirect('/admin/content?notice=invalid');
  const href = contentHref(row.section.pageSlug, row.section.key, row.locale);
  const old = fieldsSchema.parse(row.draft);
  const fields: Record<string, string> = {};
  const supportsEntries = !isLegal(row.section.pageSlug) && Object.keys(old).some(key => /^item\d+$/.test(key));
  const keys = new Set([...Object.keys(old), ...(supportsEntries ? Array.from({ length: 10 }, (_, i) => ['item' + (i + 1), 'detail' + (i + 1)]).flat() : [])]);
  for (const key of keys) {
    const value = form.get(key);
    if (value === null && !(key in old)) continue;
    if (typeof value !== 'string' || value.length > 5000) redirect(href + '&notice=invalid');
    const text = value.trim();
    if (['image', 'logo'].includes(key) && text && !safeImage(text)) redirect(href + '&notice=invalid');
    if ((['socialUrl', 'philippinesUrl', 'registryUrl'].includes(key) || /^url\d+$/.test(key)) && text && !secureLink(text)) redirect(href + '&notice=invalid');
    if (key === 'email' && text && !emailInput.safeParse(text).success) redirect(href + '&notice=invalid');
    if (key === 'phone' && text && !/^[+\d ().-]{7,30}$/.test(text)) redirect(href + '&notice=invalid');
    if (text || key in old) fields[key] = text;
  }
  const required = ['title', 'brand', 'seoTitle', 'seoDescription', 'cta', 'submit', 'home', 'employers', 'candidates', 'about', 'services', 'contact', 'privacy', 'cookies', 'employer', 'candidate'];
  for (const key of required) {
    if (key in old && !fields[key]) redirect(href + '&notice=invalid');
  }
  if ((fields.image && !fields.imageAlt) || (fields.logo && !fields.logoAlt)) redirect(href + '&notice=invalid');
  for (const value of [fields.image, fields.logo]) {
    if (value?.startsWith('/api/media/') && !await db.mediaAsset.findUnique({ where: { id: value.slice('/api/media/'.length) }, select: { id: true } })) {
      redirect(href + '&notice=invalid');
    }
  }
  const version = form.get('version');
  if (version !== String(row.version)) redirect(href + '&notice=conflict');
  const mode = form.get('mode');
  if (mode !== 'publish' && mode !== 'draft') redirect(href + '&notice=invalid');
  const publish = mode === 'publish';
  const legal = isLegal(row.section.pageSlug);
  if (publish && (legal || row.section.key === 'company') && author.roleName !== 'ADMIN') redirect(href + '&notice=forbidden');
  if (publish && legal && (form.get('approved') !== 'on' || !validLegalFields(fields)
      || fields.effectiveDate > new Date().toISOString().slice(0, 10)
      || fields.documentVersion === fieldsSchema.parse(row.published).documentVersion)) redirect(href + '&notice=legal');
  const saved = await db.$transaction(async tx => {
    if (publish && legal && await tx.contentRevision.findFirst({
      where: { translationId: id, kind: 'PUBLISHED', snapshot: { path: ['documentVersion'], equals: fields.documentVersion } },
      select: { id: true },
    })) return false;
    const result = await tx.contentTranslation.updateMany({
      where: { id, version: row.version },
      data: { draft: fields, version: { increment: 1 }, ...(publish ? { published: fields, publishedAt: new Date(), ...(legal ? { approvedAt: new Date() } : {}) } : {}) },
    });
    if (!result.count) return false;
    await tx.contentRevision.create({ data: {
      translationId: id, authorId: author.id, kind: publish ? 'PUBLISHED' : 'DRAFT', snapshot: fields,
    } });
    await audit(publish ? (legal ? 'LEGAL_PUBLISHED' : 'CONTENT_PUBLISHED') : 'CONTENT_DRAFT_SAVED', author.id, id, tx);
    return true;
  });
  redirect(href + '&notice=' + (saved ? (publish ? 'published' : 'saved') : 'conflict'));
}

export async function restoreDraft(id: string, revisionId: string, form: FormData) {
  const author = await requireUser();
  if (!canEdit(author.roleName)) redirect('/admin?notice=forbidden');
  if (!z.uuid().safeParse(id).success || !z.uuid().safeParse(revisionId).success) redirect('/admin/content?notice=invalid');
  const revision = await db.contentRevision.findFirst({
    where: { id: revisionId, translationId: id }, include: { translation: { include: { section: true } } },
  });
  if (!revision) redirect('/admin/content?notice=invalid');
  const translation = revision.translation;
  const href = contentHref(translation.section.pageSlug, translation.section.key, translation.locale);
  if (form.get('version') !== String(translation.version)) redirect(href + '&notice=conflict');
  const snapshot = fieldsSchema.parse(revision.snapshot);
  const restored = await db.$transaction(async tx => {
    const result = await tx.contentTranslation.updateMany({
      where: { id, version: translation.version }, data: { draft: snapshot, version: { increment: 1 } },
    });
    if (!result.count) return false;
    await tx.contentRevision.create({ data: { translationId: id, authorId: author.id, kind: 'DRAFT', snapshot } });
    return true;
  });
  redirect(href + '&notice=' + (restored ? 'restored' : 'conflict'));
}

export async function uploadImage(form: FormData) {
  const actor = await requireUser();
  if (!canEdit(actor.roleName)) redirect('/admin?notice=forbidden');
  const file = form.get('image');
  if (!(file instanceof File) || file.size < 1 || file.size > 5 * 1024 * 1024) redirect('/admin/media?notice=image');
  let bytes: Buffer;
  try {
    const image = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 24_000_000, failOn: 'warning' });
    const metadata = await image.metadata();
    if (!['jpeg', 'png', 'webp'].includes(metadata.format ?? '') || (metadata.pages ?? 1) > 1) throw new Error('Unsupported image');
    bytes = await image.rotate().resize({ width: 1800, height: 1800, fit: 'inside', withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
  } catch {
    redirect('/admin/media?notice=image');
  }
  await db.mediaAsset.create({ data: { name: file.name.slice(0, 120), bytes: new Uint8Array(bytes) } });
  redirect('/admin/media?notice=uploaded');
}

export async function updateInquiry(kind: string, id: string, form: FormData) {
  const actor = await requireUser();
  if (!isInquiryKind(kind) || !canReadInquiry(actor.roleName, kind)) redirect('/admin?notice=forbidden');
  const href = '/admin/inquiries/' + kind;
  const status = z.enum(Status).safeParse(form.get('status'));
  if (!status.success || !z.uuid().safeParse(id).success) redirect(href + '?notice=invalid');
  const data = { status: status.data };
  const result = await db.$transaction(async tx => {
    const changed = kind === 'employers'
      ? await tx.employerInquiry.updateMany({ where: { id, restricted: false }, data })
      : await tx.candidateInquiry.updateMany({ where: { id, restricted: false }, data });
    if (changed.count) await audit('INQUIRY_STATUS_CHANGED', actor.id, id, tx);
    return changed;
  });
  redirect(href + '?notice=' + (result.count ? 'saved' : 'invalid'));
}

export async function createUser(form: FormData) {
  const actor = await requireUser(true);
  const parsed = z.object({ email: emailInput, password: passwordInput, roleName: z.enum(roles) }).safeParse(Object.fromEntries(form));
  if (!parsed.success) redirect('/admin/users?notice=invalid');
  const { email, password, roleName } = parsed.data;
  try {
    const passwordHash = await hashPassword(password);
    await db.$transaction(async tx => {
      const account = await tx.user.create({ data: { email, passwordHash, roleName } });
      await audit('ACCOUNT_CREATED', actor.id, account.id, tx);
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') redirect('/admin/users?notice=existing');
    throw error;
  }
  redirect('/admin/users?notice=created');
}
export async function updateUser(id: string, form: FormData) {
  const actor = await requireUser(true);
  const parsed = z.object({ roleName: z.enum(roles), active: z.enum(['yes', 'no']), password: z.union([z.literal(''), passwordInput]) }).safeParse(Object.fromEntries(form));
  if (!parsed.success || id === actor.id || !z.uuid().safeParse(id).success) redirect('/admin/users?notice=invalid');
  const { roleName, active, password } = parsed.data;
  const passwordHash = password ? await hashPassword(password) : null;
  const result = await db.$transaction(async tx => {
    const updated = await tx.user.updateMany({
      where: { id }, data: { roleName, active: active === 'yes', authVersion: { increment: 1 }, ...(passwordHash ? { passwordHash } : {}) },
    });
    if (updated.count) {
      await tx.passwordReset.deleteMany({ where: { userId: id } });
      await audit('ACCOUNT_ACCESS_UPDATED', actor.id, id, tx);
    }
    return updated;
  });
  redirect('/admin/users?notice=' + (result.count ? 'saved' : 'invalid'));
}
