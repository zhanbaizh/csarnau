import { prisma } from "../../lib/prisma";
import { signQrToken } from "../../utils/tokens";
import { getDefaultProgram } from "../stores/stores.service";

export async function getOrCreatePunchCard(customerId: string, programId: string) {
  return prisma.punchCard.upsert({
    where: { customerId_programId: { customerId, programId } },
    update: {},
    create: { customerId, programId },
  });
}

export async function getMyCard(customerId: string, storeId: string) {
  const program = await getDefaultProgram(storeId);
  const punchCard = await getOrCreatePunchCard(customerId, program.id);

  return {
    storeId,
    programId: program.id,
    currentStamps: punchCard.currentStamps,
    stampsRequired: program.stampsRequired,
    rewardAvailable: punchCard.currentStamps >= program.stampsRequired,
    cycleNumber: punchCard.cycleNumber,
    // Client renders this as a QR code; it expires in QR_TOKEN_TTL_SECONDS.
    qrToken: signQrToken(customerId, program.id),
  };
}
