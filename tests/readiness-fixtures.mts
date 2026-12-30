import { appendFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/lib/password.ts';
import { encryptMfa, recoveryDigest } from '../src/lib/mfa.ts';
const database = new URL(process.env.DATABASE_URL ?? '');
if (!['localhost', '127.0.0.1'].includes(database.hostname) || database.port !== '55433') throw new Error('Use isolated QA database');
const db = new PrismaClient();
try {
  const adminEmail = 'readiness-admin@example.test';
  const editorEmail = 'readiness-editor@example.test';
  const recruiterEmail = 'readiness-recruiter@example.test';
  const password = randomBytes(24).toString('hex');
  const adminCode = randomBytes(12).toString('hex');
  const passwordHash = await hashPassword(password);
  const admin = await db.user.upsert({ where: { email: adminEmail }, update: { passwordHash }, create: { email: adminEmail, passwordHash, roleName: 'ADMIN' } });
  await db.user.update({ where: { id: admin.id }, data: { mfaSecret: encryptMfa(randomBytes(20), admin.id), recoveryCodes: [recoveryDigest(adminCode)], authVersion: { increment: 1 } } });
  for (const [email, roleName] of [[editorEmail, 'EDITOR'], [recruiterEmail, 'RECRUITER']] as const) {
    await db.user.upsert({ where: { email }, update: { passwordHash, authVersion: { increment: 1 } }, create: { email, passwordHash, roleName } });
  }
  appendFileSync('.local/readiness.env', '\nQA_PASSWORD=' + password + '\nQA_MFA=' + adminCode + '\n');
} finally { await db.$disconnect(); }
