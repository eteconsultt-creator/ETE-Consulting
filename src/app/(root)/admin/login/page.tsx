import Link from 'next/link';
import Image from 'next/image';
import { redirect } from 'next/navigation';
import { login } from '@/lib/admin-actions';
import { currentUser } from '@/lib/admin';
export const dynamic = 'force-dynamic';
export default async function Login({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  if (await currentUser()) redirect('/admin');
  const { notice } = await searchParams;
  return <main className="login-panel">
    <Link prefetch={false} className="brand public-wordmark" href="/">
      <Image src="/images/ete-logo.webp" className="ete-mark" width={40} height={40} alt="" unoptimized/>
      <strong>ETE Consulting</strong>
    </Link>
    <h1>Administration</h1>
    <form action={login} className="stack">
      <label>Email<input name="email" type="email" required autoComplete="username" maxLength={254}/></label>
      <label>Password<input name="password" type="password" required autoComplete="current-password" maxLength={128}/></label>
      <label>Authenticator or recovery code<input name="code" autoComplete="one-time-code" maxLength={24}/></label>
      {notice === 'reset' ? <p className="success" role="status">Password changed. Sign in with your new password.</p>
        : notice && <p className="field-error" role="alert">Sign-in failed. Check your credentials or try again later.</p>}
      <button className="button">Sign in</button>
      <Link prefetch={false} href="/admin/reset">Use a password reset code</Link>
    </form>
  </main>;
}
