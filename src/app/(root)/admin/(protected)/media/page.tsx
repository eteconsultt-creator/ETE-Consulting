import Image from 'next/image';
import { db } from '@/lib/db';
import { redirect } from 'next/navigation';
import { canEdit } from '@/lib/permissions';
import { requireUser } from '@/lib/admin';
import { uploadImage } from '@/lib/admin-actions';
import { Notice } from '@/components/notice';
export default async function Media({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  if (!canEdit((await requireUser()).roleName)) redirect('/admin?notice=forbidden');
  const { notice } = await searchParams;
  const assets = await db.mediaAsset.findMany({ select: { id: true, name: true, createdAt: true }, orderBy: { createdAt: 'desc' } });
  return <><h1>Images</h1><Notice code={notice}/>
    <p>Upload an image, then select it in the page editor and enter alternative text for each translation.</p>
    <form action={uploadImage} className="selector"><label>Image (JPEG, PNG or WebP, up to 5 MB)
      <input type="file" name="image" required accept="image/jpeg,image/png,image/webp"/>
    </label><button className="button">Upload image</button></form>
    <div className="dashboard-grid">
      {assets.map(asset => <figure key={asset.id}>
        <Image src={'/api/media/' + asset.id} width={280} height={180} alt="" className="editor-image" unoptimized/>
        <figcaption>{asset.name} · {asset.createdAt.toISOString().slice(0, 10)}</figcaption>
      </figure>)}
    </div>
  </>;
}
