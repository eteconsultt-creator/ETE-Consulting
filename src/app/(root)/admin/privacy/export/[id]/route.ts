import { z } from 'zod';
import { currentUser } from '@/lib/admin';
import { db } from '@/lib/db';
import { audit } from '@/lib/audit';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const headers = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex' };
  const actor = await currentUser();
  if (actor?.roleName !== 'ADMIN') return new Response(null, { status: 403, headers });
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) return new Response(null, { status: 404, headers });
  const data = await db.$transaction(async tx => {
    const request = await tx.privacyRequest.findFirst({ where: { id, kind: { in: ['ACCESS', 'EXPORT'] }, verifiedAt: { not: null }, resolvedAt: null } });
    if (!request) return null;
    const where = { id: request.inquiryId };
    const select = { name: true, email: true, phone: true, details: true, locale: true, createdAt: true, updatedAt: true, noticeVersion: true };
    const inquiry = request.audience === 'employers'
      ? await tx.employerInquiry.findUnique({ where, select: { ...select, company: true, employees: true } })
      : await tx.candidateInquiry.findUnique({ where, select: { ...select, employment: true, cv: { select: { data: true } } } });
    if (!inquiry) return null;
    const consents = await tx.consentRecord.findMany({ where: { inquiryId: request.inquiryId, audience: request.audience },
      select: { kind: true, statementVersion: true, grantedAt: true, withdrawnAt: true } });
    await audit('PERSONAL_DATA_EXPORTED', actor.id, request.id, tx);
    return { ...inquiry, consents, cv: 'cv' in inquiry && inquiry.cv
      ? { mimeType: 'application/pdf', base64: Buffer.from(inquiry.cv.data).toString('base64') } : undefined };
  });
  return data ? Response.json(data, { headers: { ...headers, 'Content-Disposition': 'attachment; filename="inquiry.json"' } })
    : new Response(null, { status: 404, headers });
}
