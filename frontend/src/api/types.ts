export type PublicCustomer = { id: string; name: string; email: string };

export type CustomerAuthResponse = { token: string; customer: PublicCustomer };

export type StaffRole = "BARISTA" | "OWNER";

export type StaffAuthResponse = {
  token: string;
  staff: { id: string; name: string; role: StaffRole; storeId: string };
};

export type LoyaltyCard = {
  storeId: string;
  programId: string;
  currentStamps: number;
  stampsRequired: number;
  rewardAvailable: boolean;
  cycleNumber: number;
  qrToken: string;
};

export type CardSnapshot = {
  customerId: string;
  currentStamps: number;
  stampsRequired: number;
  rewardAvailable: boolean;
  cycleNumber: number;
};

export type RedemptionResult = {
  redemption: { id: string; redeemedAt: string; stampsUsed: number };
  cycleNumber: number;
  currentStamps: number;
  stampsRequired: number;
};

export type AdminStats = {
  totalCustomers: number;
  totalStamps: number;
  totalRedemptions: number;
  activeCards: number;
};

export type AdminCustomerRow = {
  customerId: string;
  name: string;
  email: string;
  currentStamps: number;
  stampsRequired: number;
  cycleNumber: number;
};

export type LoyaltyProgram = {
  id: string;
  storeId: string;
  stampsRequired: number;
  rewardDescription: string;
  active: boolean;
};
