'use server';
import { createHash } from 'node:crypto';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { db } from './db';
import { allow, clientIdentity } from './limits';
import { passwordInput } from './input';
import { hashPassword } from './password';
import { audit } from './audit';

export async function resetPassword(form: FormData) {
  const fail = '/admin/reset?invalid=1';
  const code = form.get('code');
  const password = passwordInput.safeParse(form.get('password'));
  if (!await allow('password-reset', clientIdentity(await headers()), 12, 15)) redirect(fail);
  if (typeof code !== 'string' || !/^[a-zA-Z0-9_-]{43}$/.test(code) || !password.success) redirect(fail);
  const digest = createHash('sha256').update(code).digest('hex');
  const reset = await db.passwordReset.findUnique({ where: { digest }, include: { user: { select: { active: true, authVersion: true } } } });
  if (!reset?.user.active || reset.usedAt || reset.expiresAt <= new Date()) redirect(fail);
  const passwordHash = await hashPassword(password.data);
  const success = await db.$transaction(async tx => {
    const updatedUser = await tx.user.updateMany({
      where: { id: reset.userId, active: true, authVersion: reset.user.authVersion },
      data: { passwordHash, authVersion: { increment: 1 } },
    });
    if (!updatedUser.count) return false;
    const consumed = await tx.passwordReset.updateMany({
      where: { id: reset.id, usedAt: null, expiresAt: { gt: new Date() } },
      data: { usedAt: new Date() },
    });
    if (!consumed.count) throw new Error('Reset no longer valid');
    await audit('PASSWORD_RESET', reset.userId, reset.userId, tx);
    return true;
  }).catch(() => false);
  redirect(success ? '/admin/login?notice=reset' : fail);
}
