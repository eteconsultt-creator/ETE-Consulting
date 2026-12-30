import 'server-only';
import { PrismaClient } from '@prisma/client';
const cached = globalThis as typeof globalThis & { prisma?: PrismaClient };
export const db = cached.prisma ?? new PrismaClient();
if (process.env.NODE_ENV !== 'production') cached.prisma = db;
