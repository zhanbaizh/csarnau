import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authApi } from "../../api/endpoints";
import { ApiError } from "../../api/client";
import { useCustomerAuth } from "../../auth/CustomerAuthContext";
import { ErrorBanner } from "../../components/ErrorBanner";

export function CustomerLoginPage() {
  const { login } = useCustomerAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const result = await authApi.login(email, password);
      login(result);
      navigate("/card");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app-shell">
      <h1>Welcome back</h1>
      <p className="subtitle">Log in to see your stamp card.</p>
      <ErrorBanner message={error} />
      <form onSubmit={handleSubmit}>
        <label htmlFor="email">Email</label>
        <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button type="submit" disabled={loading}>
          {loading ? "Logging in…" : "Log in"}
        </button>
      </form>
      <p className="link-row">
        New here? <Link to="/signup">Create an account</Link>
      </p>
      <p className="link-row">
        <Link to="/staff/login">Staff login →</Link>
      </p>
    </div>
  );
}
