export function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs' || process.env.COMMERCIAL_MODE !== '1') return;
  for (const name of ['AUTH_URL', 'SITE_URL', 'DATABASE_URL', 'AUTH_SECRET', 'MFA_ENCRYPTION_KEY']) {
    if (!process.env[name]) throw new Error('Missing production configuration: ' + name);
  }
  const site = new URL(process.env.SITE_URL!);
  const auth = new URL(process.env.AUTH_URL!);
  if (site.protocol !== 'https:' || auth.origin !== site.origin || site.username || site.password) {
    throw new Error('Commercial mode requires a consistent HTTPS SITE_URL and AUTH_URL.');
  }
  if (process.env.AUTH_SECRET!.length < 32 || !/^[a-f0-9]{64}$/i.test(process.env.MFA_ENCRYPTION_KEY!)) {
    throw new Error('Commercial mode requires a strong AUTH_SECRET and a 32-byte hexadecimal MFA_ENCRYPTION_KEY.');
  }
}
