import { useCallback, useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { customersApi } from "../../api/endpoints";
import { ApiError } from "../../api/client";
import { LoyaltyCard } from "../../api/types";
import { useCustomerAuth } from "../../auth/CustomerAuthContext";
import { ErrorBanner } from "../../components/ErrorBanner";

const STORE_ID = import.meta.env.VITE_STORE_ID;
// Backend's QR token expires in 60s by default (QR_TOKEN_TTL_SECONDS) —
// refresh a little before that so the code on screen never goes stale.
const REFRESH_INTERVAL_MS = 45_000;

export function CustomerCardPage() {
  const { session, logout } = useCustomerAuth();
  const [card, setCard] = useState<LoyaltyCard | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchCard = useCallback(async () => {
    if (!session) return;
    try {
      const result = await customersApi.getMyCard(STORE_ID, session.token);
      setCard(result);
      setError(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't load your card.");
    }
  }, [session]);

  useEffect(() => {
    fetchCard();
    const interval = setInterval(fetchCard, REFRESH_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [fetchCard]);

  if (!session) return null;

  return (
    <div className="app-shell">
      <nav className="top-nav">
        <span>Hi, {session.customer.name}</span>
        <button className="secondary" onClick={logout}>
          Log out
        </button>
      </nav>

      <ErrorBanner message={error} />

      {card?.rewardAvailable && (
        <div className="reward-banner">☕ Your next coffee is free! Show this to staff.</div>
      )}

      <div className="card-panel">
        {card ? (
          <>
            <p className="subtitle">
              {card.currentStamps} / {card.stampsRequired} stamps
            </p>
            <div className="stamp-grid">
              {Array.from({ length: card.stampsRequired }, (_, i) => (
                <div key={i} className={`stamp-dot ${i < card.currentStamps ? "filled" : ""}`}>
                  {i < card.currentStamps ? "☕" : ""}
                </div>
              ))}
            </div>
            <div className="qr-wrap">
              <QRCodeSVG value={card.qrToken} size={220} />
            </div>
            <p className="subtitle" style={{ marginTop: 12 }}>
              Show this code at the register. It refreshes automatically.
            </p>
          </>
        ) : (
          !error && <p>Loading your card…</p>
        )}
      </div>
    </div>
  );
}
