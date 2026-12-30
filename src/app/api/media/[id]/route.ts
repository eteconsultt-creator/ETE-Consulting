import { db } from '@/lib/db';
import { canEdit } from '@/lib/permissions';
import { currentUser } from '@/lib/admin';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[a-f0-9-]{36}$/.test(id)) return new Response(null, { status: 404 });
  const url = '/api/media/' + id;
  const referenced = await db.contentTranslation.findFirst({
    where: { OR: [
      { published: { path: ['image'], equals: url } },
      { published: { path: ['logo'], equals: url } },
    ] }, select: { id: true },
  });
  if (!referenced) {
    const actor = await currentUser();
    if (!actor || !canEdit(actor.roleName)) return new Response(null, { status: 404, headers: { 'Cache-Control': 'private, no-store' } });
  }
  const asset = await db.mediaAsset.findUnique({ where: { id }, select: { bytes: true } });
  if (!asset) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(asset.bytes), {
    headers: { 'Content-Type': 'image/webp', 'Cache-Control': referenced ? 'public, max-age=300' : 'private, no-store', 'X-Content-Type-Options': 'nosniff' },
  });
}
