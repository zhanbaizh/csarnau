import { Router } from "express";
import { requireStaff } from "../../middleware/auth";
import * as stampsController from "./stamps.controller";

export const stampsRouter = Router();

stampsRouter.post("/", requireStaff, stampsController.addStamp);
