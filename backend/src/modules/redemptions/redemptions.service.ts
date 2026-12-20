import { prisma } from "../../lib/prisma";
import { getDefaultProgram } from "../stores/stores.service";
import { ConflictError } from "../../utils/errors";

export async function redeem(params: { customerId: string; storeId: string; staffId: string }) {
  const { customerId, storeId, staffId } = params;
  const program = await getDefaultProgram(storeId);

  const punchCard = await prisma.punchCard.findUnique({
    where: { customerId_programId: { customerId, programId: program.id } },
  });

  // Eligibility is recomputed from the database here — never trust a client
  // claim that a reward is ready (docs/ARCHITECTURE.md section 3.2).
  if (!punchCard || punchCard.currentStamps < program.stampsRequired) {
    throw new ConflictError("No reward available to redeem yet");
  }

  const [redemption] = await prisma.$transaction([
    prisma.redemption.create({
      data: { customerId, storeId, staffId, stampsUsed: program.stampsRequired },
    }),
    prisma.punchCard.update({
      where: { id: punchCard.id },
      data: { currentStamps: 0, cycleNumber: { increment: 1 } },
    }),
  ]);

  return {
    redemption,
    cycleNumber: punchCard.cycleNumber + 1,
    currentStamps: 0,
    stampsRequired: program.stampsRequired,
  };
}
