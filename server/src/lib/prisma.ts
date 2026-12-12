import { PrismaClient } from '@prisma/client';

/** Shared Prisma database client used across all routes and middleware. */
export const prisma = new PrismaClient();
