import { RequestHandler } from "express";
import { z } from "zod";
import * as adminService from "./admin.service";
import { BadRequestError } from "../../utils/errors";

const updateProgramSchema = z.object({
  stampsRequired: z.number().int().min(1).optional(),
  rewardDescription: z.string().min(1).optional(),
  active: z.boolean().optional(),
});

export const getStats: RequestHandler = async (req, res, next) => {
  try {
    if (!req.staff) throw new BadRequestError("Missing staff context");
    res.json(await adminService.getStats(req.staff.storeId));
  } catch (err) {
    next(err);
  }
};

export const listCustomers: RequestHandler = async (req, res, next) => {
  try {
    if (!req.staff) throw new BadRequestError("Missing staff context");
    res.json(await adminService.listCustomers(req.staff.storeId));
  } catch (err) {
    next(err);
  }
};

export const updateProgram: RequestHandler = async (req, res, next) => {
  try {
    if (!req.staff) throw new BadRequestError("Missing staff context");
    const body = updateProgramSchema.parse(req.body);
    res.json(await adminService.updateProgram(req.staff.storeId, body));
  } catch (err) {
    next(err);
  }
};
