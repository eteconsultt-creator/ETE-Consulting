import 'server-only';
import { createHmac } from 'node:crypto';
import { db } from './db';
export function clientIdentity(headers: Headers) {
  const header = process.env.TRUSTED_CLIENT_IP_HEADER;
  return (header && headers.get(header)?.slice(0, 100)) || 'shared';
}
export async function allow(scope: string, identity: string, limit: number, minutes: number) {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error('AUTH_SECRET is required');
  const key = createHmac('sha256', secret).update(scope + ':' + identity).digest('hex');
  const rows = await db.$queryRaw<{ count: number }[]>`
    INSERT INTO "RateLimit" ("key", "count", "resetAt")
    VALUES (${key}, 1, now() + ${minutes} * INTERVAL '1 minute')
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "RateLimit"."resetAt" <= now() THEN 1 ELSE LEAST("RateLimit"."count", ${limit}) + 1 END,
      "resetAt" = CASE WHEN "RateLimit"."resetAt" <= now() THEN EXCLUDED."resetAt" ELSE "RateLimit"."resetAt" END
    RETURNING "count"`;
  return rows[0].count <= limit;
}
