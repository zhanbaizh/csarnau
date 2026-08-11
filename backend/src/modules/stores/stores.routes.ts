import { Router } from "express";
import * as storesController from "./stores.controller";

export const storesRouter = Router();

// Public: the app needs this before a customer necessarily has an account.
storesRouter.get("/:id/programs", storesController.getPrograms);
