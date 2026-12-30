import { z } from 'zod';
import { currentUser } from '@/lib/admin';
import { audit } from '@/lib/audit';
import { db } from '@/lib/db';
import { canReadInquiry } from '@/lib/permissions';

export async function GET(_request: Request, { params }: { params: Promise<{id: string}> }) {
  const headers = { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex' };
  const actor = await currentUser();
  if (!actor || !canReadInquiry(actor.roleName, 'job-seekers')) return new Response(null, { status: 403, headers });
  const { id } = await params;
  const cv = z.uuid().safeParse(id).success && await db.$transaction(async tx => {
    const file = await tx.candidateCv.findFirst({
      where: { inquiryId: id, inquiry: { restricted: false } }, select: { data: true },
    });
    if (file) await audit('CANDIDATE_CV_DOWNLOADED', actor.id, id, tx);
    return file;
  });
  if (!cv) return new Response(null, { status: 404, headers });
  return new Response(new Uint8Array(cv.data), {
    headers: { ...headers, 'Content-Type': 'application/pdf', 'Content-Disposition': 'attachment; filename="CV.pdf"' },
  });
}
