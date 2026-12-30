'use server';
import { PrivacyKind, Prisma } from '@prisma/client';
import { z } from 'zod';
import { redirect } from 'next/navigation';
import { requireUser } from './admin';
import { audit } from './audit';
import { db } from './db';
import { emailInput } from './input';

const href = '/admin/privacy';
const finish = (notice: string): never => redirect(href + '?notice=' + notice);
export async function saveRetention(form: FormData) {
  const actor = await requireUser(true);
  const values = z.object({
    candidate: z.string().regex(/^(?:[1-9]\d{0,3})?$/),
    employer: z.string().regex(/^(?:[1-9]\d{0,3})?$/),
    approved: z.literal('on'),
  }).safeParse(Object.fromEntries(form));
  if (!values.success) finish('invalid');
  await db.$transaction(async tx => {
    for (const [key, value] of [['CANDIDATE_RETENTION_DAYS', values.data!.candidate], ['EMPLOYER_RETENTION_DAYS', values.data!.employer]] as const) {
      await tx.siteSetting.upsert({ where: { key }, create: { key, value }, update: { value } });
      await audit('RETENTION_SETTING_CHANGED', actor.id, key, tx);
    }
  });
  finish('saved');
}
export async function registerPrivacyRequest(form: FormData) {
  const actor = await requireUser(true);
  const input = z.object({ audience: z.enum(['employers','job-seekers']), inquiryId: z.uuid(), kind: z.enum(PrivacyKind) }).safeParse(Object.fromEntries(form));
  if (!input.success) finish('invalid');
  const data = input.data!;
  const result = await db.$transaction(async tx => {
    const where = { id: data.inquiryId };
    const exists = data.audience === 'employers' ? await tx.employerInquiry.count({ where }) : await tx.candidateInquiry.count({ where });
    if (!exists) return false;
    const request = await tx.privacyRequest.create({ data });
    await audit('PRIVACY_REQUEST_OPENED', actor.id, request.id, tx);
    return true;
  }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  finish(result ? 'saved' : 'invalid');
}

export async function processPrivacyRequest(id: string, operation: string, form: FormData) {
  const actor = await requireUser(true);
  if (!z.uuid().safeParse(id).success) finish('invalid');
  if (!['verify','resolve','hold','release-hold','release-restriction'].includes(operation)) finish('invalid');
  const result = await db.$transaction(async tx => {
    const request = await tx.privacyRequest.findUnique({ where: { id } });
    if (!request || request.resolvedAt) return false;
    const employer = request.audience === 'employers';
    const where = { id: request.inquiryId };
    if (operation === 'verify' && form.get('verified') === 'on' && !request.verifiedAt) {
      await tx.privacyRequest.update({ where: { id }, data: { verifiedAt: new Date() } });
      await audit('PRIVACY_IDENTITY_VERIFIED', actor.id, id, tx);
      return true;
    }
    if (!request.verifiedAt) return false;
    const update = async (data: { legalHold?: boolean; restricted?: boolean; name?: string; email?: string }) => employer
      ? tx.employerInquiry.updateMany({ where, data }) : tx.candidateInquiry.updateMany({ where, data });
    if ((operation === 'hold' || operation === 'release-hold' || operation === 'release-restriction') && form.get('confirmed') === 'on') {
      const result = await update(operation === 'release-restriction' ? { restricted: false } : { legalHold: operation === 'hold' });
      if (!result.count) return false;
      await audit(operation === 'hold' ? 'PRIVACY_HOLD_SET' : operation === 'release-hold' ? 'PRIVACY_HOLD_RELEASED' : 'PRIVACY_RESTRICTION_RELEASED', actor.id, id, tx);
      return true;
    }
    if (operation !== 'resolve' || form.get('confirmed') !== 'on') return false;
    if (request.kind === 'DELETE') {
      const eligible = { ...where, legalHold: false };
      const deleted = employer ? await tx.employerInquiry.deleteMany({ where: eligible }) : await tx.candidateInquiry.deleteMany({ where: eligible });
      if (!deleted.count) return false;
      await tx.consentRecord.deleteMany({ where: { inquiryId: request.inquiryId, audience: request.audience } });
      await audit('INQUIRY_DELETED', actor.id, request.inquiryId, tx);
    } else if (request.kind === 'WITHDRAW') {
      const kind = z.enum(['FUTURE_RECRUITMENT', 'MARKETING']).safeParse(form.get('consentKind'));
      if (!kind.success) return false;
      const withdrawal = await tx.consentRecord.updateMany({
        where: { inquiryId: request.inquiryId, audience: request.audience, kind: kind.data, withdrawnAt: null },
        data: { withdrawnAt: new Date() },
      });
      if (!withdrawal.count) return false;
      await audit('CONSENT_WITHDRAWN', actor.id, id, tx);
    } else if (request.kind === 'CORRECTION') {
      const values = z.object({ name: z.string().trim().min(2).max(120), email: emailInput }).safeParse(Object.fromEntries(form));
      if (!values.success || !(await update(values.data)).count) return false;
    } else if (request.kind === 'RESTRICT' || request.kind === 'OBJECT') {
      if (!(await update({ restricted: true })).count) return false;
    }
    await tx.privacyRequest.update({ where: { id }, data: { resolvedAt: new Date() } });
    await audit('PRIVACY_REQUEST_RESOLVED', actor.id, id, tx);
    return true;
  }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  finish(result ? 'saved' : 'invalid');
}
