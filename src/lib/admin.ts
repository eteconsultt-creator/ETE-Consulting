import 'server-only';
import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import { db } from './db';

export async function currentUser() {
  const session = await auth();
  if (!session?.user?.id || Date.now() - session.user.signedInAt > 8 * 60 * 60 * 1000) return null;
  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, email: true, active: true, roleName: true, authVersion: true, mfaSecret: true },
  });
  if (!user?.active || user.authVersion !== session.user.authVersion || (process.env.COMMERCIAL_MODE === '1' && !user.mfaSecret)) return null;
  return { id: user.id, email: user.email, roleName: user.roleName };
}
export async function requireUser(admin = false) {
  const user = await currentUser();
  if (!user) redirect('/admin/login');
  if (admin && user.roleName !== 'ADMIN') redirect('/admin?notice=forbidden');
  return user;
}
