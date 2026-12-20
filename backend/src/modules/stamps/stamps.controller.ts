import { RequestHandler } from "express";
import { z } from "zod";
import * as stampsService from "./stamps.service";
import { resolveCustomerFromQrToken } from "../../services/qrResolution";
import { BadRequestError } from "../../utils/errors";

const addStampSchema = z.object({
  qrToken: z.string().min(10),
  // Client generates this once per checkout (e.g. a UUID) and resends the
  // same value on retry — see docs/ARCHITECTURE.md section 8.
  idempotencyKey: z.string().min(6),
});

export const addStamp: RequestHandler = async (req, res, next) => {
  try {
    if (!req.staff) throw new BadRequestError("Missing staff context");
    const body = addStampSchema.parse(req.body);

    const customerId = await resolveCustomerFromQrToken(body.qrToken, req.staff.storeId);
    const result = await stampsService.addStamp({
      customerId,
      storeId: req.staff.storeId,
      staffId: req.staff.id,
      idempotencyKey: body.idempotencyKey,
    });

    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
};
