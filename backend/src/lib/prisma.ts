import { PrismaClient } from "@prisma/client";

// Single shared Prisma client for the whole process — Prisma pools
// connections internally, so this should not be re-instantiated per request.
export const prisma = new PrismaClient();
