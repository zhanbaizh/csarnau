import { prisma } from "../../lib/prisma";
import { NotFoundError } from "../../utils/errors";

export async function getActivePrograms(storeId: string) {
  const store = await prisma.store.findUnique({ where: { id: storeId } });
  if (!store) throw new NotFoundError("Store not found");

  return prisma.loyaltyProgram.findMany({ where: { storeId, active: true } });
}

/**
 * MVP assumption: one active loyalty program per store. Multi-program support
 * (e.g. tea vs. coffee) would replace this lookup with an explicit
 * programId param — the schema already supports it (docs/ARCHITECTURE.md
 * section 5), this is just the simplest thing that works for a single shop.
 */
export async function getDefaultProgram(storeId: string) {
  const program = await prisma.loyaltyProgram.findFirst({ where: { storeId, active: true } });
  if (!program) throw new NotFoundError("No active loyalty program for this store");
  return program;
}
