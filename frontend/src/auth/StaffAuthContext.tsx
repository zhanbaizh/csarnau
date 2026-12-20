import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { StaffRole } from "../api/types";

type StaffSession = { token: string; id: string; name: string; role: StaffRole; storeId: string };

type StaffAuthContextValue = {
  session: StaffSession | null;
  login: (session: StaffSession) => void;
  logout: () => void;
};

const STORAGE_KEY = "coffee-loyalty:staff-session";

const StaffAuthContext = createContext<StaffAuthContextValue | null>(null);

export function StaffAuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<StaffSession | null>(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as StaffSession) : null;
  });

  useEffect(() => {
    if (session) localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    else localStorage.removeItem(STORAGE_KEY);
  }, [session]);

  const value: StaffAuthContextValue = {
    session,
    login: setSession,
    logout: () => setSession(null),
  };

  return <StaffAuthContext.Provider value={value}>{children}</StaffAuthContext.Provider>;
}

export function useStaffAuth(): StaffAuthContextValue {
  const ctx = useContext(StaffAuthContext);
  if (!ctx) throw new Error("useStaffAuth must be used within StaffAuthProvider");
  return ctx;
}
