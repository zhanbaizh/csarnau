import { api } from "./client";
import {
  AdminCustomerRow,
  AdminStats,
  CardSnapshot,
  CustomerAuthResponse,
  LoyaltyCard,
  LoyaltyProgram,
  RedemptionResult,
  StaffAuthResponse,
} from "./types";

// Mirrors backend/src/modules/**/*.routes.ts — see backend/README.md for the
// full list. Grouped the same way so the two are easy to cross-reference.

export const authApi = {
  signup: (name: string, email: string, password: string) =>
    api.post<CustomerAuthResponse>("/auth/signup", { name, email, password }),
  login: (email: string, password: string) =>
    api.post<CustomerAuthResponse>("/auth/login", { email, password }),
  staffLogin: (storeId: string, pin: string) =>
    api.post<StaffAuthResponse>("/auth/staff/login", { storeId, pin }),
};

export const customersApi = {
  getMyCard: (storeId: string, token: string) =>
    api.get<LoyaltyCard>(`/customers/me/card?storeId=${storeId}`, token),
};

export const storesApi = {
  getPrograms: (storeId: string) => api.get<LoyaltyProgram[]>(`/stores/${storeId}/programs`),
};

export const stampsApi = {
  addStamp: (qrToken: string, idempotencyKey: string, token: string) =>
    api.post<CardSnapshot>("/stamps", { qrToken, idempotencyKey }, token),
};

export const redemptionsApi = {
  redeem: (qrToken: string, token: string) =>
    api.post<RedemptionResult>("/redemptions", { qrToken }, token),
};

export const adminApi = {
  getStats: (token: string) => api.get<AdminStats>("/admin/stats", token),
  listCustomers: (token: string) => api.get<AdminCustomerRow[]>("/admin/customers", token),
  updateProgram: (
    token: string,
    data: { stampsRequired?: number; rewardDescription?: string; active?: boolean },
  ) => api.post<LoyaltyProgram>("/admin/programs", data, token),
};
