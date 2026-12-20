import { Router } from "express";
import { requireStaff } from "../../middleware/auth";
import * as redemptionsController from "./redemptions.controller";

export const redemptionsRouter = Router();

redemptionsRouter.post("/", requireStaff, redemptionsController.redeem);
