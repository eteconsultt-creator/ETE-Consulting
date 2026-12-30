import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { emailInput, passwordInput } from '../src/lib/input.ts';
import { hashPassword } from '../src/lib/password.ts';
const db = new PrismaClient();
async function main() {
  const email = emailInput.safeParse(process.env.INITIAL_ADMIN_EMAIL);
  const password = passwordInput.safeParse(process.env.INITIAL_ADMIN_PASSWORD);
  if (!email.success || !password.success) {
    console.error('Set INITIAL_ADMIN_EMAIL to a valid email and INITIAL_ADMIN_PASSWORD to 14–128 characters.');
    process.exitCode = 1;
    return;
  }
  const passwordHash = await hashPassword(password.data);
  await db.$transaction(async tx => {
    const account = await tx.user.create({ data: { email: email.data, passwordHash, roleName: 'ADMIN' } });
    await tx.auditEvent.create({ data: { action: 'ACCOUNT_BOOTSTRAPPED_OPERATOR', resourceId: account.id } });
  });
  console.log('Initial administrator created.');
}
main().catch(() => { console.error('Administrator creation failed. Check the environment, seeded roles, and whether the account already exists.'); process.exitCode = 1; }).finally(() => db.$disconnect());
