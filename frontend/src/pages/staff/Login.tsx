import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authApi } from "../../api/endpoints";
import { ApiError } from "../../api/client";
import { useStaffAuth } from "../../auth/StaffAuthContext";
import { ErrorBanner } from "../../components/ErrorBanner";

const STORE_ID = import.meta.env.VITE_STORE_ID;

export function StaffLoginPage() {
  const { login } = useStaffAuth();
  const navigate = useNavigate();
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const result = await authApi.staffLogin(STORE_ID, pin);
      login({ token: result.token, ...result.staff });
      navigate("/staff/register");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app-shell">
      <h1>Staff login</h1>
      <p className="subtitle">Enter your PIN to open the register.</p>
      <ErrorBanner message={error} />
      <form onSubmit={handleSubmit}>
        <label htmlFor="pin">PIN</label>
        <input
          id="pin"
          type="password"
          inputMode="numeric"
          required
          value={pin}
          onChange={(e) => setPin(e.target.value)}
          autoFocus
        />
        <button type="submit" disabled={loading}>
          {loading ? "Logging in…" : "Log in"}
        </button>
      </form>
      <p className="link-row">
        <Link to="/login">← Customer login</Link>
      </p>
    </div>
  );
}
