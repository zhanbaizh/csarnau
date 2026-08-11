import { prisma } from "../../lib/prisma";

export async function getStats(storeId: string) {
  const [customersWithCards, totalStamps, totalRedemptions, activeCards] = await Promise.all([
    prisma.punchCard.groupBy({ by: ["customerId"], where: { program: { storeId } } }),
    prisma.stamp.count({ where: { storeId } }),
    prisma.redemption.count({ where: { storeId } }),
    prisma.punchCard.count({ where: { program: { storeId }, currentStamps: { gt: 0 } } }),
  ]);

  return {
    totalCustomers: customersWithCards.length,
    totalStamps,
    totalRedemptions,
    activeCards,
  };
}

export async function listCustomers(storeId: string) {
  const punchCards = await prisma.punchCard.findMany({
    where: { program: { storeId } },
    include: { customer: true, program: true },
    orderBy: { updatedAt: "desc" },
  });

  return punchCards.map((card) => ({
    customerId: card.customerId,
    name: card.customer.name,
    email: card.customer.email,
    currentStamps: card.currentStamps,
    stampsRequired: card.program.stampsRequired,
    cycleNumber: card.cycleNumber,
  }));
}

export async function updateProgram(
  storeId: string,
  data: { stampsRequired?: number; rewardDescription?: string; active?: boolean },
) {
  const program = await prisma.loyaltyProgram.findFirst({ where: { storeId, active: true } });

  if (!program) {
    return prisma.loyaltyProgram.create({
      data: {
        storeId,
        stampsRequired: data.stampsRequired ?? 9,
        rewardDescription: data.rewardDescription ?? "Free coffee",
        active: data.active ?? true,
      },
    });
  }

  return prisma.loyaltyProgram.update({ where: { id: program.id }, data });
}
