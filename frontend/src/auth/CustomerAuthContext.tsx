import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { PublicCustomer } from "../api/types";

type CustomerSession = { token: string; customer: PublicCustomer };

type CustomerAuthContextValue = {
  session: CustomerSession | null;
  login: (session: CustomerSession) => void;
  logout: () => void;
};

const STORAGE_KEY = "coffee-loyalty:customer-session";

const CustomerAuthContext = createContext<CustomerAuthContextValue | null>(null);

export function CustomerAuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<CustomerSession | null>(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as CustomerSession) : null;
  });

  useEffect(() => {
    if (session) localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    else localStorage.removeItem(STORAGE_KEY);
  }, [session]);

  const value: CustomerAuthContextValue = {
    session,
    login: setSession,
    logout: () => setSession(null),
  };

  return <CustomerAuthContext.Provider value={value}>{children}</CustomerAuthContext.Provider>;
}

export function useCustomerAuth(): CustomerAuthContextValue {
  const ctx = useContext(CustomerAuthContext);
  if (!ctx) throw new Error("useCustomerAuth must be used within CustomerAuthProvider");
  return ctx;
}
