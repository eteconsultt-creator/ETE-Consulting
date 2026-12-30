import 'dotenv/config';
import { createHash, randomBytes } from 'node:crypto';
import { PrismaClient } from '@prisma/client';
import { emailInput } from '../src/lib/input.ts';
const db = new PrismaClient();
async function main() {
  if (!process.stdout.isTTY) throw new Error('Use an interactive terminal');
  const email = emailInput.parse(process.env.MAINTENANCE_ACCOUNT_EMAIL);
  const user = await db.user.findUniqueOrThrow({ where: { email } });
  if (!user.active) throw new Error('Inactive account');
  const code = randomBytes(32).toString('base64url');
  await db.$transaction(async tx => {
    await tx.user.update({ where: { id: user.id }, data: { authVersion: { increment: 1 } } });
    await tx.passwordReset.deleteMany({ where: { userId: user.id } });
    await tx.passwordReset.create({ data: {
      userId: user.id, digest: createHash('sha256').update(code).digest('hex'),
      expiresAt: new Date(Date.now() + 15 * 60_000),
    } });
    await tx.auditEvent.create({ data: { action: 'RESET_ISSUED_OPERATOR', resourceId: user.id } });
  });
  console.log('One-time reset code (expires in 15 minutes). Deliver through a verified private channel:\n' + code);
}
main().catch(() => { console.error('Reset issuance failed. Check the interactive terminal and account configuration.'); process.exitCode = 1; }).finally(() => db.$disconnect());
