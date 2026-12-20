import { Router } from "express";
import { requireCustomer } from "../../middleware/auth";
import * as customersController from "./customers.controller";

export const customersRouter = Router();

customersRouter.get("/me/card", requireCustomer, customersController.getMyCard);
