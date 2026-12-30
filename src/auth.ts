import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import { db } from '@/lib/db';
import { loginInput } from '@/lib/input';
import { allow, clientIdentity } from '@/lib/limits';
import { verifyPassword } from '@/lib/password';
import { audit } from '@/lib/audit';
import { matchingStep, recoveryDigest } from '@/lib/mfa';

export const { handlers, auth, signIn, signOut } = NextAuth({
  pages: { signIn: '/admin/login' },
  session: { strategy: 'jwt', maxAge: 8 * 60 * 60 },
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.userId = user.id;
        token.authVersion = user.authVersion;
        token.signedInAt = Date.now();
      }
      return token;
    },
    session({ session, token }) {
      session.user.id = typeof token.userId === 'string' ? token.userId : '';
      session.user.authVersion = typeof token.authVersion === 'number' ? token.authVersion : -1;
      session.user.signedInAt = typeof token.signedInAt === 'number' ? token.signedInAt : 0;
      return session;
    },
  },
  providers: [Credentials({
    credentials: { email: {}, password: {}, code: {} },
    async authorize(credentials, request) {
      if (!await allow('login-address', clientIdentity(request.headers), 40, 15)) return null;
      const parsed = loginInput.safeParse(credentials);
      if (!parsed.success) return null;
      const { email, password } = parsed.data;
      if (!await allow('login-account', email, 8, 15)) return null;
      const user = await db.user.findUnique({ where: { email } });
      if (!await verifyPassword(password, user?.passwordHash) || !user?.active) {
        await audit('LOGIN_FAILED', user?.id);
        return null;
      }
      const code = typeof credentials.code === 'string' ? credentials.code.trim() : '';
      const accepted = await db.$transaction(async tx => {
        if (user.mfaSecret) {
          const step = matchingStep(user.mfaSecret, user.id, code);
          const digest = /^[a-f0-9]{24}$/i.test(code) ? recoveryDigest(code) : '';
          let changed = 0;
          if (step !== null) {
            changed = (await tx.user.updateMany({
              where: { id: user.id, active: true, authVersion: user.authVersion, mfaLastStep: { lt: step } },
              data: { mfaLastStep: step },
            })).count;
          } else if (digest && user.recoveryCodes.includes(digest)) {
            const remaining = user.recoveryCodes.filter(value => value !== digest);
            changed = (await tx.user.updateMany({
              where: { id: user.id, active: true, authVersion: user.authVersion, recoveryCodes: { equals: user.recoveryCodes } },
              data: { recoveryCodes: remaining },
            })).count;
          }
          if (!changed) { await audit('LOGIN_FAILED', user.id, undefined, tx); return false; }
        } else if (process.env.COMMERCIAL_MODE === '1') {
          await audit('LOGIN_FAILED', user.id, undefined, tx);
          return false;
        }
        await audit('LOGIN_SUCCESS', user.id, undefined, tx);
        return true;
      });
      return accepted ? { id: user.id, email: user.email, authVersion: user.authVersion } : null;
    },
  })],
});
