import { RequestHandler } from "express";
import { CustomerTokenPayload, StaffTokenPayload, verifyToken } from "../utils/tokens";
import { ForbiddenError, UnauthorizedError } from "../utils/errors";

function extractBearerToken(header?: string): string {
  if (!header?.startsWith("Bearer ")) {
    throw new UnauthorizedError("Missing bearer token");
  }
  return header.slice("Bearer ".length);
}

/** Customer-facing routes: identifies who's asking (e.g. GET /customers/me/card). */
export const requireCustomer: RequestHandler = (req, _res, next) => {
  try {
    const payload = verifyToken<CustomerTokenPayload>(extractBearerToken(req.headers.authorization));
    if (payload.type !== "customer") throw new UnauthorizedError();
    req.customerId = payload.sub;
    next();
  } catch {
    next(new UnauthorizedError("Invalid or expired token"));
  }
};

/**
 * Register-facing routes: identifies which staff member/store is acting.
 * Never trust a customer-supplied id here — stamps and redemptions are only
 * ever granted by an authenticated staff member (see docs/ARCHITECTURE.md
 * section 8).
 */
export const requireStaff: RequestHandler = (req, _res, next) => {
  try {
    const payload = verifyToken<StaffTokenPayload>(extractBearerToken(req.headers.authorization));
    if (payload.type !== "staff") throw new UnauthorizedError();
    req.staff = { id: payload.sub, storeId: payload.storeId, role: payload.role };
    next();
  } catch {
    next(new UnauthorizedError("Invalid or expired token"));
  }
};

/** Chain after requireStaff to lock a route to the shop owner/admin. */
export const requireOwner: RequestHandler = (req, _res, next) => {
  if (req.staff?.role !== "OWNER") {
    return next(new ForbiddenError("Owner access required"));
  }
  next();
};
