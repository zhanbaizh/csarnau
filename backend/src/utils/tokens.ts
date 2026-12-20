import jwt from "jsonwebtoken";
import { env } from "../config/env";

export type CustomerTokenPayload = { sub: string; type: "customer" };
export type StaffTokenPayload = {
  sub: string;
  type: "staff";
  storeId: string;
  role: "BARISTA" | "OWNER";
};
// Short-lived token the customer app displays as a QR code. Rotates every
// `QR_TOKEN_TTL_SECONDS` so a screenshot can't be reused after the window
// closes — see docs/ARCHITECTURE.md section 8 (fraud/edge cases).
export type QrTokenPayload = { sub: string; type: "qr"; programId: string };

export function signCustomerToken(customerId: string): string {
  const payload: CustomerTokenPayload = { sub: customerId, type: "customer" };
  return jwt.sign(payload, env.jwtSecret, { expiresIn: `${env.customerTokenTtlHours}h` });
}

export function signStaffToken(staffId: string, storeId: string, role: "BARISTA" | "OWNER"): string {
  const payload: StaffTokenPayload = { sub: staffId, type: "staff", storeId, role };
  return jwt.sign(payload, env.jwtSecret, { expiresIn: `${env.staffTokenTtlHours}h` });
}

export function signQrToken(customerId: string, programId: string): string {
  const payload: QrTokenPayload = { sub: customerId, type: "qr", programId };
  return jwt.sign(payload, env.jwtSecret, { expiresIn: env.qrTokenTtlSeconds });
}

export function verifyToken<T>(token: string): T {
  return jwt.verify(token, env.jwtSecret) as T;
}
