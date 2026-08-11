import { getDefaultProgram } from "../modules/stores/stores.service";
import { QrTokenPayload, verifyToken } from "../utils/tokens";
import { BadRequestError } from "../utils/errors";

/**
 * Turns the QR token a customer shows at the register into a trusted
 * customer id. Shared by the stamps and redemptions flows since both need
 * exactly this check.
 */
export async function resolveCustomerFromQrToken(qrToken: string, storeId: string): Promise<string> {
  let payload: QrTokenPayload;
  try {
    payload = verifyToken<QrTokenPayload>(qrToken);
  } catch {
    throw new BadRequestError("QR code expired or invalid — ask the customer to refresh it");
  }
  if (payload.type !== "qr") {
    throw new BadRequestError("Invalid QR code");
  }

  const program = await getDefaultProgram(storeId);
  if (payload.programId !== program.id) {
    throw new BadRequestError("QR code is for a different store/program");
  }

  return payload.sub;
}
