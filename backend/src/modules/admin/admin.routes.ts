import { Router } from "express";
import { requireOwner, requireStaff } from "../../middleware/auth";
import * as adminController from "./admin.controller";

export const adminRouter = Router();

adminRouter.use(requireStaff, requireOwner);
adminRouter.get("/stats", adminController.getStats);
adminRouter.get("/customers", adminController.listCustomers);
adminRouter.post("/programs", adminController.updateProgram);
