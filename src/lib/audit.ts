import type { Prisma } from '@prisma/client';
import { db } from './db';
export function audit(action: string, actorId?: string, resourceId?: string, client: Prisma.TransactionClient = db) {
  return client.auditEvent.create({ data: { action, actorId, resourceId } });
}
