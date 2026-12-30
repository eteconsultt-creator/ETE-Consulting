import Link from 'next/link';
import Image from 'next/image';
import type { ReactNode } from 'react';
import { requireUser } from '@/lib/admin';
import { canEdit, canReadInquiry } from '@/lib/permissions';
import { logout } from '@/lib/admin-actions';
export const dynamic = 'force-dynamic';
export default async function Layout({ children }: { children: ReactNode }) {
  const user = await requireUser();
  const admin = user.roleName === 'ADMIN';
  return <div className="admin-shell">
    <aside className="admin-sidebar">
      <Link prefetch={false} className="brand public-wordmark" href="/admin">
        <Image src="/images/ete-logo.webp" className="ete-mark" width={40} height={40} alt="" unoptimized/>
        <strong>ETE Consulting</strong>
      </Link>
      <nav aria-label="Administration">
        <Link prefetch={false} href="/admin">Dashboard</Link>
        {canEdit(user.roleName) && <><Link prefetch={false} href="/admin/content">Content</Link><Link prefetch={false} href="/admin/media">Images</Link></>}
        {canReadInquiry(user.roleName, 'employers') && <Link prefetch={false} href="/admin/inquiries/employers">Employer inquiries</Link>}
        {canReadInquiry(user.roleName, 'job-seekers') && <><Link prefetch={false} href="/admin/inquiries/job-seekers">Job seeker inquiries</Link><Link prefetch={false} href="/admin/vacancies">Vacancies</Link></>}
        {admin && <><Link prefetch={false} href="/admin/users">Users</Link><Link prefetch={false} href="/admin/privacy">Data protection</Link><Link prefetch={false} href="/admin/audit">Audit log</Link></>}
        <Link prefetch={false} href="/uk">Public website</Link>
      </nav>
      <p className="account">{user.email}</p><form action={logout}><button className="button">Sign out</button></form>
    </aside>
    <main className="admin-main">{children}</main>
  </div>;
}
