import { prisma } from "../../lib/prisma";
import { getDefaultProgram } from "../stores/stores.service";
import { getOrCreatePunchCard } from "../customers/customers.service";
import { ConflictError } from "../../utils/errors";
import { env } from "../../config/env";

async function assertUnderDailyLimit(customerId: string, storeId: string) {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const count = await prisma.stamp.count({
    where: { customerId, storeId, createdAt: { gte: since } },
  });
  if (count >= env.maxStampsPerCustomerPerDay) {
    throw new ConflictError("Daily stamp limit reached for this customer");
  }
}

export async function addStamp(params: {
  customerId: string;
  storeId: string;
  staffId: string;
  idempotencyKey: string;
}) {
  const { customerId, storeId, staffId, idempotencyKey } = params;

  // A retried/double-tapped request replays the same idempotency key — hand
  // back the existing result instead of granting a second stamp.
  const existing = await prisma.stamp.findUnique({ where: { idempotencyKey } });
  if (existing) {
    return getCardSnapshot(customerId, existing.punchCardId);
  }

  const program = await getDefaultProgram(storeId);
  await assertUnderDailyLimit(customerId, storeId);
  const punchCard = await getOrCreatePunchCard(customerId, program.id);

  await prisma.$transaction([
    prisma.stamp.create({
      data: { customerId, storeId, staffId, punchCardId: punchCard.id, idempotencyKey },
    }),
    prisma.punchCard.update({
      where: { id: punchCard.id },
      data: { currentStamps: { increment: 1 } },
    }),
  ]);

  return getCardSnapshot(customerId, punchCard.id);
}

async function getCardSnapshot(customerId: string, punchCardId: string) {
  const punchCard = await prisma.punchCard.findUniqueOrThrow({
    where: { id: punchCardId },
    include: { program: true },
  });
  return {
    customerId,
    currentStamps: punchCard.currentStamps,
    stampsRequired: punchCard.program.stampsRequired,
    rewardAvailable: punchCard.currentStamps >= punchCard.program.stampsRequired,
    cycleNumber: punchCard.cycleNumber,
  };
}
