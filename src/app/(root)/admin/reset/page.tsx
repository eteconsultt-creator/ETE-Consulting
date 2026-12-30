import { resetPassword } from '@/lib/reset-password';
export const dynamic = 'force-dynamic';
export default async function ResetPage({ searchParams }: { searchParams: Promise<{ invalid?: string }> }) {
  return <main className="login-panel">
    <h1>Reset password</h1>
    <p>Enter the one-time code issued by your administrator.</p>
    {(await searchParams).invalid && <p role="alert" className="field-error">The reset could not be completed. Check the code or contact your administrator.</p>}
    <form className="stack" action={resetPassword}>
      <label>One-time reset code<input name="code" autoComplete="one-time-code" required maxLength={43}/></label>
      <label>New password<input type="password" name="password" autoComplete="new-password" required minLength={14} maxLength={128}/></label>
      <button className="button">Reset password</button>
    </form>
  </main>;
}
