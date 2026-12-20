import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { redemptionsApi, stampsApi } from "../../api/endpoints";
import { ApiError } from "../../api/client";
import { CardSnapshot, RedemptionResult } from "../../api/types";
import { useStaffAuth } from "../../auth/StaffAuthContext";
import { ErrorBanner } from "../../components/ErrorBanner";
import { QrScanner } from "../../components/QrScanner";

type Result =
  | { kind: "stamp"; data: CardSnapshot }
  | { kind: "redeem"; data: RedemptionResult }
  | null;

export function StaffRegisterPage() {
  const { session, logout } = useStaffAuth();
  const [token, setToken] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result>(null);

  const handleScan = useCallback((scanned: string) => {
    setToken(scanned);
    setResult(null);
    setError(null);
  }, []);

  async function addStamp() {
    if (!session || !token) return;
    setBusy(true);
    setError(null);
    try {
      // A fresh key per tap — if this request gets retried by the network,
      // the same key keeps the backend from granting a second stamp.
      const idempotencyKey = crypto.randomUUID();
      const data = await stampsApi.addStamp(token, idempotencyKey, session.token);
      setResult({ kind: "stamp", data });
      setToken(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't add a stamp.");
    } finally {
      setBusy(false);
    }
  }

  async function redeem() {
    if (!session || !token) return;
    setBusy(true);
    setError(null);
    try {
      const data = await redemptionsApi.redeem(token, session.token);
      setResult({ kind: "redeem", data });
      setToken(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't redeem.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="app-shell">
      <nav className="top-nav">
        <span>{session?.name}</span>
        <span style={{ display: "flex", gap: 12 }}>
          {session?.role === "OWNER" && <Link to="/admin">Dashboard</Link>}
          <button className="secondary" onClick={logout}>
            Log out
          </button>
        </span>
      </nav>

      <h1>Register</h1>
      <p className="subtitle">Scan the customer's code, then add a stamp or redeem.</p>

      <ErrorBanner message={error} />

      {result?.kind === "stamp" && (
        <div className={result.data.rewardAvailable ? "reward-banner" : "success-banner"}>
          {result.data.rewardAvailable
            ? "☕ Reward unlocked — this customer's next coffee is free!"
            : `Stamp added: ${result.data.currentStamps} / ${result.data.stampsRequired}`}
        </div>
      )}
      {result?.kind === "redeem" && (
        <div className="success-banner">Redeemed! Card reset — enjoy the free coffee. ☕</div>
      )}

      <div className="card-panel">
        <QrScanner onScan={handleScan} />

        {token && (
          <div style={{ marginTop: 16, display: "flex", gap: 10 }}>
            <button onClick={addStamp} disabled={busy}>
              {busy ? "Working…" : "Add stamp"}
            </button>
            <button className="secondary" onClick={redeem} disabled={busy}>
              {busy ? "Working…" : "Redeem"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
