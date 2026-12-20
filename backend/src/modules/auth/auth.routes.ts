import { Router } from "express";
import * as authController from "./auth.controller";

export const authRouter = Router();

authRouter.post("/signup", authController.signup);
authRouter.post("/login", authController.login);
authRouter.post("/staff/login", authController.staffLogin);
