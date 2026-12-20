import { FormEvent, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { adminApi } from "../../api/endpoints";
import { ApiError } from "../../api/client";
import { AdminCustomerRow, AdminStats } from "../../api/types";
import { useStaffAuth } from "../../auth/StaffAuthContext";
import { ErrorBanner } from "../../components/ErrorBanner";

export function AdminDashboardPage() {
  const { session, logout } = useStaffAuth();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [customers, setCustomers] = useState<AdminCustomerRow[]>([]);
  const [stampsRequired, setStampsRequired] = useState("");
  const [rewardDescription, setRewardDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!session) return;
    Promise.all([adminApi.getStats(session.token), adminApi.listCustomers(session.token)])
      .then(([statsResult, customersResult]) => {
        setStats(statsResult);
        setCustomers(customersResult);
      })
      .catch((err) => setError(err instanceof ApiError ? err.message : "Couldn't load dashboard."));
  }, [session]);

  async function handleSaveProgram(e: FormEvent) {
    e.preventDefault();
    if (!session) return;
    setError(null);
    setSaveMessage(null);
    try {
      const updated = await adminApi.updateProgram(session.token, {
        stampsRequired: stampsRequired ? Number(stampsRequired) : undefined,
        rewardDescription: rewardDescription || undefined,
      });
      setSaveMessage(`Saved — now ${updated.stampsRequired} stamps for "${updated.rewardDescription}".`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't save changes.");
    }
  }

  if (!session) return null;

  return (
    <div className="app-shell" style={{ maxWidth: 640 }}>
      <nav className="top-nav">
        <Link to="/staff/register">← Register</Link>
        <button className="secondary" onClick={logout}>
          Log out
        </button>
      </nav>

      <h1>Owner dashboard</h1>
      <ErrorBanner message={error} />

      {stats && (
        <div className="stat-grid">
          <div className="stat-tile">
            <div className="value">{stats.totalCustomers}</div>
            <div className="label">Customers</div>
          </div>
          <div className="stat-tile">
            <div className="value">{stats.totalStamps}</div>
            <div className="label">Stamps given</div>
          </div>
          <div className="stat-tile">
            <div className="value">{stats.totalRedemptions}</div>
            <div className="label">Redeemed</div>
          </div>
          <div className="stat-tile">
            <div className="value">{stats.activeCards}</div>
            <div className="label">Active cards</div>
          </div>
        </div>
      )}

      <h2 style={{ fontSize: "1.1rem" }}>Reward rule</h2>
      {saveMessage && <div className="success-banner">{saveMessage}</div>}
      <form onSubmit={handleSaveProgram} style={{ marginBottom: 24 }}>
        <label htmlFor="stampsRequired">Stamps needed for a free coffee</label>
        <input
          id="stampsRequired"
          type="number"
          min={1}
          placeholder="9"
          value={stampsRequired}
          onChange={(e) => setStampsRequired(e.target.value)}
        />
        <label htmlFor="rewardDescription">Reward description</label>
        <input
          id="rewardDescription"
          placeholder="Free coffee"
          value={rewardDescription}
          onChange={(e) => setRewardDescription(e.target.value)}
        />
        <button type="submit">Save</button>
      </form>

      <h2 style={{ fontSize: "1.1rem" }}>Customers</h2>
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Stamps</th>
            <th>Cycle</th>
          </tr>
        </thead>
        <tbody>
          {customers.map((c) => (
            <tr key={c.customerId}>
              <td>{c.name}</td>
              <td>
                {c.currentStamps} / {c.stampsRequired}
              </td>
              <td>{c.cycleNumber}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
