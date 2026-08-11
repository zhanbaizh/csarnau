import { RequestHandler } from "express";
import { z } from "zod";
import * as customersService from "./customers.service";
import { BadRequestError } from "../../utils/errors";

// Single-store MVP: the customer app is configured with its one storeId.
// Once multi-store lands, this becomes a store picker instead of a fixed value.
const cardQuerySchema = z.object({ storeId: z.string().uuid() });

export const getMyCard: RequestHandler = async (req, res, next) => {
  try {
    if (!req.customerId) throw new BadRequestError("Missing customer context");
    const { storeId } = cardQuerySchema.parse(req.query);
    const card = await customersService.getMyCard(req.customerId, storeId);
    res.json(card);
  } catch (err) {
    next(err);
  }
};
