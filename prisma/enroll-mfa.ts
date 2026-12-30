import 'dotenv/config';
import { randomBytes } from 'node:crypto';
import { PrismaClient } from '@prisma/client';
import { emailInput } from '../src/lib/input.ts';
import { base32, encryptMfa, recoveryDigest } from '../src/lib/mfa.ts';

const db = new PrismaClient();
async function main() {
  if (!process.stdout.isTTY) throw new Error('Use an interactive, private terminal.');
  const email = emailInput.parse(process.env.MAINTENANCE_ACCOUNT_EMAIL);
  const user = await db.user.findUniqueOrThrow({ where: { email } });
  if (!user.active) throw new Error('Inactive account');
  const secret = randomBytes(20);
  const codes = Array.from({ length: 10 }, () => randomBytes(12).toString('hex'));
  await db.$transaction(async tx => {
    await tx.user.update({ where: { id: user.id }, data: {
      mfaSecret: encryptMfa(secret, user.id), recoveryCodes: codes.map(recoveryDigest),
      mfaLastStep: -1n, authVersion: { increment: 1 },
    } });
    await tx.auditEvent.create({ data: { action: 'MFA_ENROLLED_OPERATOR', resourceId: user.id } });
  });
  console.log('Authenticator setup key (TOTP, SHA1, six digits, 30 seconds): ' + base32(secret));
  console.log('Store these one-time recovery codes privately:\n' + codes.join('\n'));
}
main().catch(() => { console.error('MFA enrollment failed. Check the interactive terminal, account and encryption key.'); process.exitCode = 1; }).finally(() => db.$disconnect());
