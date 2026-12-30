import 'dotenv/config';
import { Prisma, PrismaClient } from '@prisma/client';
const db = new PrismaClient();
const apply = process.argv.includes('--apply');
async function main() {
  for (const [table, audience, name] of [
    [Prisma.sql`"CandidateInquiry"`, 'job-seekers', 'CANDIDATE_RETENTION_DAYS'],
    [Prisma.sql`"EmployerInquiry"`, 'employers', 'EMPLOYER_RETENTION_DAYS'],
  ] as const) {
    const configured = await db.siteSetting.findUnique({ where: { key: name } });
    const raw = process.env[name] || (typeof configured?.value === 'string' ? configured.value : '');
    if (!raw) { console.log(name + ' not approved; skipped.'); continue; }
    if (!/^[1-9]\d{0,3}$/.test(raw)) throw new Error('Invalid retention configuration: ' + name);
    const cutoff = new Date(Date.now() - Number(raw) * 86_400_000);
    const eligible = Prisma.sql`"status" = 'ARCHIVED' AND NOT "legalHold" AND NOT "restricted" AND "updatedAt" < ${cutoff}
      AND NOT EXISTS (SELECT 1 FROM "PrivacyRequest" r WHERE r."audience" = ${audience}
        AND r."inquiryId" = inquiry."id" AND r."resolvedAt" IS NULL)`;
    await db.$transaction(async tx => {
      if (!apply) {
        const rows = await tx.$queryRaw<{ count: bigint }[]>`SELECT COUNT(*) AS count FROM ${table} AS inquiry WHERE ${eligible}`;
        console.log(audience + ' eligible: ' + rows[0].count);
        return;
      }
      const rows = await tx.$queryRaw<{ id: string }[]>`DELETE FROM ${table} AS inquiry WHERE ${eligible} RETURNING "id"`;
      if (rows.length) {
        await tx.consentRecord.deleteMany({ where: { audience, inquiryId: { in: rows.map(row => row.id) } } });
        await tx.auditEvent.createMany({ data: rows.map(row => ({ action: 'RETENTION_DELETED', resourceId: row.id })) });
      }
      console.log(audience + ' deleted: ' + rows.length);
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  }
}
main().catch(() => { console.error('Retention job failed. Review configuration and database availability.'); process.exitCode = 1; }).finally(() => db.$disconnect());
