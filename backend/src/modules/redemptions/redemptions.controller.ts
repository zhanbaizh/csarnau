import { RequestHandler } from "express";
import { z } from "zod";
import * as redemptionsService from "./redemptions.service";
import { resolveCustomerFromQrToken } from "../../services/qrResolution";
import { BadRequestError } from "../../utils/errors";

const redeemSchema = z.object({ qrToken: z.string().min(10) });

export const redeem: RequestHandler = async (req, res, next) => {
  try {
    if (!req.staff) throw new BadRequestError("Missing staff context");
    const body = redeemSchema.parse(req.body);

    const customerId = await resolveCustomerFromQrToken(body.qrToken, req.staff.storeId);
    const result = await redemptionsService.redeem({
      customerId,
      storeId: req.staff.storeId,
      staffId: req.staff.id,
    });

    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
};
