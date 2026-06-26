import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "../utils/api";
import { useAuth } from "../utils/AuthContext";

export default function LoginPage() {
  const navigate     = useNavigate();
  const { saveAuth } = useAuth();

  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [error,    setError]    = useState("");
  const [loading,  setLoading]  = useState(false);

  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    if (!email || !password) { setError("Please enter email and password."); return; }
    setLoading(true);
    try {
      const data = await login(email, password);
      saveAuth(data.token, data.role, data.full_name);
      navigate(data.role === "credit_officer" ? "/officer" : "/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-wrapper">
      <div className="login-card">

        <div className="login-logo">
          <h1>🏦 BankLite</h1>
          <p>Smart Loan Origination System</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              className="form-input"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              className="form-input"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />
          </div>

          <button className="btn btn-primary" type="submit" disabled={loading} style={{ width: "100%", justifyContent: "center", padding: "0.75rem" }}>
            {loading ? "Signing in..." : "Sign In →"}
          </button>
        </form>

        <div style={{ marginTop: "1.5rem", padding: "1rem", background: "#f8fafc", borderRadius: "8px", fontSize: "0.8rem", color: "#64748b" }}>
          <strong>Test Credentials:</strong><br />
          Customer: customer@banklite.com / customer123<br />
          Officer: officer@banklite.com / officer123
        </div>

      </div>
    </div>
  );
}
