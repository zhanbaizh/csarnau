import cors from "cors";
import express from "express";
import helmet from "helmet";
import { authRouter } from "./modules/auth/auth.routes";
import { customersRouter } from "./modules/customers/customers.routes";
import { stampsRouter } from "./modules/stamps/stamps.routes";
import { redemptionsRouter } from "./modules/redemptions/redemptions.routes";
import { storesRouter } from "./modules/stores/stores.routes";
import { adminRouter } from "./modules/admin/admin.routes";
import { errorHandler } from "./middleware/errorHandler";

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(cors());
  app.use(express.json());

  app.get("/health", (_req, res) => res.json({ status: "ok" }));

  app.use("/auth", authRouter);
  app.use("/customers", customersRouter);
  app.use("/stamps", stampsRouter);
  app.use("/redemptions", redemptionsRouter);
  app.use("/stores", storesRouter);
  app.use("/admin", adminRouter);

  app.use(errorHandler);

  return app;
}
