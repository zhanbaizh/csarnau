import "express";

declare global {
  namespace Express {
    interface Request {
      customerId?: string;
      staff?: { id: string; storeId: string; role: "BARISTA" | "OWNER" };
    }
  }
}

export {};
